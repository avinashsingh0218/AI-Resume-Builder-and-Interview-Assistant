from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_role = Column(String, nullable=False)
    experience_level = Column(String, nullable=False)  # e.g. "junior", "mid", "senior"
    mock_type = Column(String, default="Mock 1")       # "Mock 1" or "Mock 2"
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    user = relationship("User", back_populates="interview_sessions")
    answers = relationship("InterviewAnswer", back_populates="session", cascade="all, delete")


class InterviewAnswer(Base):
    __tablename__ = "interview_answers"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"), nullable=False)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=True)
    score = Column(Float, nullable=True)       # 0-10 score from AI
    feedback = Column(Text, nullable=True)     # AI feedback text
    followup_question = Column(Text, nullable=True) # New field for cross questions
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationship
    session = relationship("InterviewSession", back_populates="answers")
