import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status, Query, Body, BackgroundTasks
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserOut, Token
from app.core.security import hash_password, verify_password, create_access_token, get_current_user
from app.services.email_service import send_verification_email

router = APIRouter(prefix="/auth", tags=["Authentication"])


import random

class VerifyOTP(BaseModel):
    email: EmailStr
    otp: str

def _generate_otp() -> tuple[str, datetime]:
    """Generate a 6-digit OTP with 10-minute expiry."""
    otp = f"{random.randint(100000, 999999)}"
    # Use naive datetime for compatibility with existing DB columns
    expiry = datetime.utcnow() + timedelta(minutes=10)
    return otp, expiry


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Register a new user and send verification email."""
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    token, expiry = _generate_otp()

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        is_admin=user_data.is_admin or False,
        role=user_data.role or "candidate",
        is_verified=False,
        verification_token=token,
        verification_token_expiry=expiry,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Send verification OTP using FastAPI BackgroundTasks
    background_tasks.add_task(send_verification_email, new_user.email, token, new_user.full_name)

    return {
        "message": "Registration successful! Please check your email to verify your account.",
        "email": new_user.email,
    }


@router.post("/login", response_model=Token)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Login and receive a JWT access token. Requires verified email."""
    user = db.query(User).filter(User.email == credentials.email).first()

    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Block login if email is not verified
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email not verified. Please check your inbox or resend the verification email."
        )

    access_token = create_access_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/verify-otp")
def verify_otp(
    data: VerifyOTP, 
    db: Session = Depends(get_db)
):
    """Verify a user's email address using the 6-digit OTP."""
    user = db.query(User).filter(User.email == data.email).first()

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if user.is_verified:
        return {"message": "Email already verified. You can log in."}

    if user.verification_token != data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP code. Please try again."
        )

    # Use naive comparison
    if user.verification_token_expiry and user.verification_token_expiry < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP has expired. Please request a new one."
        )

    user.is_verified = True
    user.verification_token = None
    user.verification_token_expiry = None
    db.commit()

    return {"message": "Account verified successfully! You can now log in."}


@router.post("/resend-verification")
def resend_verification(background_tasks: BackgroundTasks, email: str = Body(..., embed=True), db: Session = Depends(get_db)):
    """Resend verification email for an unverified account."""
    user = db.query(User).filter(User.email == email).first()

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")


    if user.is_verified:
        return {"message": "Email is already verified."}

    token, expiry = _generate_otp()
    user.verification_token = token
    user.verification_token_expiry = expiry
    db.commit()

    background_tasks.add_task(send_verification_email, user.email, token, user.full_name)

    return {"message": "New OTP sent. Please check your inbox."}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """Get the currently authenticated user's profile."""
    return current_user
