"""
Coding Questions API router — /coding/questions
Serves questions from the DB (seeded from JSON on first run).
No existing code is modified by this module.
"""

import json
import logging
import os
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.db import get_db
from app.models.coding_question import CodingQuestion
from app.schemas.coding_question import CodingQuestionOut

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/coding", tags=["Coding Round"])

# ---------------------------------------------------------------------------
# Seed helper — runs once when the table is empty
# ---------------------------------------------------------------------------
_SEED_FILE = os.path.join(os.path.dirname(__file__), "../data/coding_questions.json")


def _seed_if_empty(db: Session) -> None:
    """Populate the coding_questions table from JSON if it is empty."""
    if db.query(CodingQuestion).first():
        return  # already seeded
    try:
        with open(_SEED_FILE, "r") as f:
            questions = json.load(f)
        for q in questions:
            db.add(CodingQuestion(
                topic=q["topic"],
                difficulty=q["difficulty"],
                question=q["question"],
                starter_code=q.get("starter_code"),
                expected_answer=q.get("expected_answer"),
                test_cases=q.get("test_cases"),
                tags=q.get("tags"),
            ))
        db.commit()
        logger.info("Coding questions seeded successfully (%d questions).", len(questions))
    except Exception as e:
        logger.error("Failed to seed coding questions: %s", e)
        db.rollback()


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.get("/questions", response_model=List[CodingQuestionOut])
def get_questions(
    topic: Optional[str] = Query(None, description="Filter by topic, e.g. Arrays"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty: Easy, Medium, Hard"),
    db: Session = Depends(get_db),
):
    """
    Return coding questions.
    Optionally filter by topic and/or difficulty.
    Seeds the DB from JSON on first call if table is empty.
    """
    _seed_if_empty(db)

    query = db.query(CodingQuestion)
    if topic:
        query = query.filter(CodingQuestion.topic == topic)
    if difficulty:
        query = query.filter(CodingQuestion.difficulty == difficulty)

    results = query.order_by(CodingQuestion.id).all()
    return results


@router.get("/questions/{question_id}", response_model=CodingQuestionOut)
def get_question(question_id: int, db: Session = Depends(get_db)):
    """Fetch a single coding question by ID."""
    _seed_if_empty(db)
    q = db.query(CodingQuestion).filter(CodingQuestion.id == question_id).first()
    if not q:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found")
    return q


@router.get("/topics", response_model=List[str])
def get_topics(db: Session = Depends(get_db)):
    """Return the distinct list of all available topics."""
    _seed_if_empty(db)
    rows = db.query(CodingQuestion.topic).distinct().all()
    return [r[0] for r in rows]
