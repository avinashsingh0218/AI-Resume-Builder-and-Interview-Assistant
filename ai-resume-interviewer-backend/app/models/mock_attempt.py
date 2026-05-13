from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class MockAttempt(Base):
    """
    Tracks mock interview attempts for the Mock 1 / Mock 2 leaderboard.
    Auto-created when an interview session completes.
    """
    __tablename__ = "mock_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"), nullable=True)
    mock_type = Column(String, nullable=False, default="Mock 1")  # "Mock 1" or "Mock 2"
    job_role = Column(String, nullable=True)
    score = Column(Float, default=0.0)
    time_taken = Column(Integer, nullable=True)        # in seconds
    feedback_summary = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User")
    session = relationship("InterviewSession")
