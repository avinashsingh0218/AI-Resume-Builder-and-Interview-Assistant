"""
Review & Rating API router — /reviews
Allows users to submit a rating (1–5) and a written review.
One review per user (upsert logic). Admin can delete.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from app.database.db import get_db
from app.models.user import User
from app.models.review import Review
from app.schemas.review import ReviewCreate, ReviewOut
from app.core.security import get_current_user, get_current_admin

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.post("/", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def submit_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Create or update a review for the current user.
    Each user can only have one review (upsert).
    """
    existing = db.query(Review).filter(Review.user_id == current_user.id).first()

    if existing:
        existing.rating = data.rating
        existing.comment = data.comment
        db.commit()
        db.refresh(existing)
        review = existing
    else:
        review = Review(
            user_id=current_user.id,
            rating=data.rating,
            comment=data.comment,
        )
        db.add(review)
        db.commit()
        db.refresh(review)

    return ReviewOut(
        id=review.id,
        user_id=review.user_id,
        full_name=current_user.full_name,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at,
        updated_at=review.updated_at,
    )


@router.get("/", response_model=List[ReviewOut])
def list_reviews(
    db: Session = Depends(get_db),
):
    """Return all reviews with user names, newest first."""
    results = (
        db.query(Review, User.full_name)
        .join(User, Review.user_id == User.id)
        .order_by(Review.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        ReviewOut(
            id=r.id,
            user_id=r.user_id,
            full_name=name,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at,
            updated_at=r.updated_at,
        )
        for r, name in results
    ]


@router.get("/mine", response_model=ReviewOut)
def get_my_review(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get the current user's own review, if any."""
    review = db.query(Review).filter(Review.user_id == current_user.id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No review found")
    return ReviewOut(
        id=review.id,
        user_id=review.user_id,
        full_name=current_user.full_name,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at,
        updated_at=review.updated_at,
    )


@router.get("/stats")
def get_review_stats(db: Session = Depends(get_db)):
    """Return aggregate review statistics."""
    total = db.query(func.count(Review.id)).scalar() or 0
    avg = db.query(func.avg(Review.rating)).scalar()
    avg_rating = round(float(avg), 1) if avg else 0.0

    # Distribution: count per rating value
    distribution = {}
    for star in range(1, 6):
        count = db.query(func.count(Review.id)).filter(Review.rating == star).scalar()
        distribution[star] = count or 0

    return {
        "average_rating": avg_rating,
        "total_reviews": total,
        "distribution": distribution,
    }


@router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Admin-only: Delete a review."""
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    db.delete(review)
    db.commit()
