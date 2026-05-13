from sqlalchemy import Column, Integer, String, Text, JSON
from app.database.base import Base


class CodingQuestion(Base):
    """
    Stores coding round questions with topic, difficulty, starter code,
    expected answer, test cases, and tags.
    """
    __tablename__ = "coding_questions"

    id            = Column(Integer, primary_key=True, index=True)
    topic         = Column(String(100), nullable=False, index=True)   # e.g. Arrays
    difficulty    = Column(String(20),  nullable=False, index=True)   # Easy / Medium / Hard
    question      = Column(Text, nullable=False)
    starter_code  = Column(Text, nullable=True)
    expected_answer = Column(Text, nullable=True)
    test_cases    = Column(JSON, nullable=True)   # list of {input, output} dicts
    tags          = Column(JSON, nullable=True)   # list of tag strings
