from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database.base import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    job_role = Column(String, nullable=False)
    skills = Column(Text, nullable=False)          # comma-separated or JSON string
    experience = Column(Text, nullable=False)
    education = Column(Text, nullable=True)
    projects = Column(Text, nullable=True)        # New field
    job_description = Column(Text, nullable=True)  # New field
    missing_keywords = Column(Text, nullable=True) # New field
    generated_content = Column(Text, nullable=True)  # AI-generated resume text
    ats_score = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationship
    owner = relationship("User", back_populates="resumes")
