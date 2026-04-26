from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ResumeCreate(BaseModel):
    job_role: str
    skills: str           # e.g. "Python, FastAPI, SQL, Docker"
    experience: str       # e.g. "2 years as backend developer at XYZ"
    education: Optional[str] = None  # e.g. "B.Tech Computer Science"
    projects: Optional[str] = None   # Projects detail
    job_description: Optional[str] = None # Target job description


class ResumeOut(BaseModel):
    id: int
    job_role: str
    skills: str
    experience: str
    education: Optional[str]
    projects: Optional[str]
    job_description: Optional[str]
    missing_keywords: Optional[str]
    generated_content: Optional[str]
    ats_score: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True
