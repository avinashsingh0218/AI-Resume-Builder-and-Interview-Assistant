from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional
from app.core.security import get_current_user
from app.models.user import User
from app.services.ai_service import generate_cover_letter

from app.database.db import get_db
from sqlalchemy.orm import Session
from app.models.resume import Resume

router = APIRouter(prefix="/cover-letter", tags=["Cover Letter"])

class CoverLetterRequest(BaseModel):
    resume_id: Optional[int] = None
    job_role: str
    job_description: Optional[str] = ""

@router.post("/generate")
def generate(
    data: CoverLetterRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate a cover letter based on user profile and job details."""
    
    # Base details from profile
    user_details = {
        "full_name": current_user.full_name,
        "phone": current_user.phone,
        "linkedin_url": current_user.linkedin_url,
        "portfolio_url": current_user.portfolio_url,
        "location": current_user.location,
        "summary": current_user.summary,
        "skills": "",
        "experience": ""
    }
    
    # If resume_id is provided, enhance details from that resume
    job_role = data.job_role
    if data.resume_id:
        resume = db.query(Resume).filter(Resume.id == data.resume_id, Resume.user_id == current_user.id).first()
        if resume:
            job_role = resume.job_role
            user_details["skills"] = resume.skills
            user_details["experience"] = resume.experience
    
    try:
        content = generate_cover_letter(
            job_role=job_role,
            user_details=user_details,
            job_description=data.job_description
        )
        return {"generated_content": content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate cover letter: {str(e)}")
