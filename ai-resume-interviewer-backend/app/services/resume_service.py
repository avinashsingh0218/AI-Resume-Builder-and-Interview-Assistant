"""
app/services/resume_service.py

Business logic layer for resume operations.
The API-level logic lives in app/api/resume.py.
This service module is used to extract complex
resume-related logic as the project scales.
"""

from sqlalchemy.orm import Session
from app.models.resume import Resume


def get_user_best_ats_score(user_id: int, db: Session) -> float:
    """Return the highest ATS score achieved by a user."""
    from sqlalchemy import func
    result = (
        db.query(func.max(Resume.ats_score))
        .filter(Resume.user_id == user_id)
        .scalar()
    )
    return round(float(result), 2) if result else 0.0


def get_user_resume_count(user_id: int, db: Session) -> int:
    """Return total number of resumes for a user."""
    return db.query(Resume).filter(Resume.user_id == user_id).count()
