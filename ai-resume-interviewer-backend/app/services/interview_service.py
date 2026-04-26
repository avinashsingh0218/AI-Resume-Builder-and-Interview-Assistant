"""
app/services/interview_service.py

Business logic layer for interview operations.
The API-level logic lives in app/api/interview.py.
This service module can be used to extract complex
interview-related logic when the project scales.
"""

from sqlalchemy.orm import Session
from app.models.interview import InterviewSession, InterviewAnswer


def get_session_average_score(session_id: int, db: Session) -> float:
    """Calculate the average score for a given interview session."""
    answers = (
        db.query(InterviewAnswer)
        .filter(InterviewAnswer.session_id == session_id)
        .all()
    )
    if not answers:
        return 0.0
    scores = [a.score for a in answers if a.score is not None]
    return round(sum(scores) / len(scores), 2) if scores else 0.0


def get_user_session_count(user_id: int, db: Session) -> int:
    """Return total number of interview sessions for a user."""
    return (
        db.query(InterviewSession)
        .filter(InterviewSession.user_id == user_id)
        .count()
    )
