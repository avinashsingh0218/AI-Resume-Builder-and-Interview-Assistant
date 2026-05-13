from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from enum import Enum


class ExperienceLevel(str, Enum):
    junior = "junior"
    mid = "mid"
    senior = "senior"


class StartInterview(BaseModel):
    job_role: str
    experience_level: ExperienceLevel
    num_questions: int = 5
    mock_type: str = "Mock 1"


class SubmitAnswer(BaseModel):
    session_id: int
    question: str
    answer: str


class InterviewAnswerOut(BaseModel):
    id: int
    question: str
    answer: Optional[str]
    score: Optional[float]
    feedback: Optional[str]
    followup_question: Optional[str]  # New field
    created_at: datetime

    class Config:
        from_attributes = True


class InterviewSessionOut(BaseModel):
    id: int
    job_role: str
    experience_level: str
    created_at: datetime
    answers: List[InterviewAnswerOut] = []

    class Config:
        from_attributes = True


class TTSRequest(BaseModel):
    text: str
    voice: str = "alloy"
