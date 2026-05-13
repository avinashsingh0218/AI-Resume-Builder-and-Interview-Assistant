"""
Mock Interview Leaderboard API — /mock-leaderboard
Tracks mock interview attempts, ranks users, and supports CSV/PDF downloads.
"""

import csv
import io
import logging
from typing import List, Optional

from fastapi import APIRouter, Depends, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.database.db import get_db
from app.models.user import User
from app.models.mock_attempt import MockAttempt
from app.schemas.mock_attempt import MockAttemptOut, MockLeaderboardEntry
from app.core.security import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/mock-leaderboard", tags=["Mock Leaderboard"])


@router.get("/", response_model=List[MockLeaderboardEntry])
def get_mock_leaderboard(
    mock_type: Optional[str] = Query(None, description="Filter: 'Mock 1' or 'Mock 2'"),
    db: Session = Depends(get_db),
):
    """
    Get the mock interview leaderboard.
    Ranks users by best score, filterable by mock type.
    """
    query = db.query(
        User.id,
        User.full_name,
        MockAttempt.mock_type,
        func.max(MockAttempt.score).label("best_score"),
        func.count(MockAttempt.id).label("total_attempts"),
        func.avg(MockAttempt.score).label("avg_score"),
        func.max(MockAttempt.created_at).label("latest_attempt"),
    ).join(MockAttempt, User.id == MockAttempt.user_id)

    if mock_type:
        query = query.filter(MockAttempt.mock_type == mock_type)

    results = (
        query.group_by(User.id, MockAttempt.mock_type)
        .order_by(desc("best_score"))
        .limit(100)
        .all()
    )

    return [
        MockLeaderboardEntry(
            user_id=r.id,
            full_name=r.full_name,
            mock_type=r.mock_type,
            best_score=round(r.best_score, 1),
            total_attempts=r.total_attempts,
            avg_score=round(float(r.avg_score), 1),
            latest_attempt=r.latest_attempt,
        )
        for r in results
    ]


@router.get("/my-attempts", response_model=List[MockAttemptOut])
def get_my_mock_attempts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all mock attempts for the current user."""
    return (
        db.query(MockAttempt)
        .filter(MockAttempt.user_id == current_user.id)
        .order_by(MockAttempt.created_at.desc())
        .all()
    )


@router.get("/download/csv")
def download_leaderboard_csv(
    mock_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """Download the leaderboard as a CSV file."""
    query = db.query(
        User.full_name,
        MockAttempt.mock_type,
        func.max(MockAttempt.score).label("best_score"),
        func.count(MockAttempt.id).label("total_attempts"),
        func.avg(MockAttempt.score).label("avg_score"),
        func.max(MockAttempt.created_at).label("latest_attempt"),
    ).join(MockAttempt, User.id == MockAttempt.user_id)

    if mock_type:
        query = query.filter(MockAttempt.mock_type == mock_type)

    results = (
        query.group_by(User.id, MockAttempt.mock_type)
        .order_by(desc("best_score"))
        .all()
    )

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Rank", "Name", "Mock Type", "Best Score", "Avg Score", "Attempts", "Latest Attempt"])
    for i, r in enumerate(results, 1):
        writer.writerow([
            i,
            r.full_name,
            r.mock_type,
            round(r.best_score, 1),
            round(float(r.avg_score), 1),
            r.total_attempts,
            r.latest_attempt.strftime("%Y-%m-%d %H:%M") if r.latest_attempt else "",
        ])
    output.seek(0)

    filename = f"mock_leaderboard{'_' + mock_type.replace(' ', '_') if mock_type else ''}.csv"
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@router.get("/download/pdf")
def download_leaderboard_pdf(
    mock_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """Download the leaderboard as a PDF file."""
    from reportlab.lib.pagesizes import letter, landscape
    from reportlab.lib import colors
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib.styles import getSampleStyleSheet

    query = db.query(
        User.full_name,
        MockAttempt.mock_type,
        func.max(MockAttempt.score).label("best_score"),
        func.count(MockAttempt.id).label("total_attempts"),
        func.avg(MockAttempt.score).label("avg_score"),
        func.max(MockAttempt.created_at).label("latest_attempt"),
    ).join(MockAttempt, User.id == MockAttempt.user_id)

    if mock_type:
        query = query.filter(MockAttempt.mock_type == mock_type)

    results = (
        query.group_by(User.id, MockAttempt.mock_type)
        .order_by(desc("best_score"))
        .all()
    )

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(letter))
    styles = getSampleStyleSheet()
    elements = []

    title_text = f"Mock Interview Leaderboard{' — ' + mock_type if mock_type else ''}"
    elements.append(Paragraph(title_text, styles["Title"]))
    elements.append(Spacer(1, 20))

    data = [["Rank", "Name", "Mock Type", "Best Score", "Avg Score", "Attempts", "Date"]]
    for i, r in enumerate(results, 1):
        data.append([
            str(i),
            r.full_name,
            r.mock_type,
            f"{r.best_score:.1f}",
            f"{float(r.avg_score):.1f}",
            str(r.total_attempts),
            r.latest_attempt.strftime("%Y-%m-%d") if r.latest_attempt else "",
        ])

    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4f46e5")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 11),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 12),
        ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#f8fafc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#f8fafc"), colors.white]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ("FONTSIZE", (0, 1), (-1, -1), 10),
        ("TOPPADDING", (0, 1), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 1), (-1, -1), 8),
    ]))
    elements.append(table)

    doc.build(elements)
    buffer.seek(0)

    filename = f"mock_leaderboard{'_' + mock_type.replace(' ', '_') if mock_type else ''}.pdf"
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
