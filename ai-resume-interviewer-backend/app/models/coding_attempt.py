from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class CodingAttempt(Base):
    """
    Tracks user attempts on coding questions for leaderboard and progress tracking.
    """
    __tablename__ = "coding_attempts"

    id             = Column(Integer, primary_key=True, index=True)
    user_id        = Column(Integer, ForeignKey("users.id"), nullable=False)
    question_id    = Column(Integer, ForeignKey("coding_questions.id"), nullable=False)
    
    score          = Column(Float, default=0.0)
    status         = Column(String(20), default="Attempted")  # Solved, Attempted, Failed
    code_submitted = Column(Text, nullable=True)
    test_results   = Column(JSON, nullable=True)  # Detailed results per test case
    
    time_taken     = Column(Integer, nullable=True)  # in seconds
    created_at     = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user     = relationship("User")
    question = relationship("CodingQuestion")
