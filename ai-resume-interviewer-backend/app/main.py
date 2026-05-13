from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from app.config import settings

from app.database.db import engine
from app.database.base import Base

# Create all tables on startup
Base.metadata.create_all(bind=engine)

# Import routers
from app.api import auth, resume, interview, dashboard, admin, user_profile, cover_letter, chat
from app.api import coding_questions, coding_attempts, leaderboard
from app.api import review, mock_leaderboard, pdf_chat

app = FastAPI(
    title="AI Resume Builder & Interview Mocker",
    description="An AI-powered system to generate ATS-optimized resumes and conduct mock interviews.",
    version="1.0.0"
)

# CORS — allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(auth.router)
app.include_router(resume.router)
app.include_router(interview.router)
app.include_router(dashboard.router)
app.include_router(admin.router)
app.include_router(user_profile.router)
app.include_router(cover_letter.router)
app.include_router(chat.router)
app.include_router(coding_questions.router)
app.include_router(coding_attempts.router)
app.include_router(leaderboard.router)
app.include_router(review.router)
app.include_router(mock_leaderboard.router)
app.include_router(pdf_chat.router)

from apscheduler.schedulers.background import BackgroundScheduler
from app.services.scheduler_service import gather_weekly_feedback
from contextlib import asynccontextmanager

# Setup logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Start scheduler
    scheduler = BackgroundScheduler()
    if settings.WEEKLY_FEEDBACK_ENABLED:
        # Runs every 7 days
        scheduler.add_job(gather_weekly_feedback, 'interval', days=7, id='weekly_feedback')
        logger.info("📅 Weekly feedback scheduler started (interval: 7 days)")
    scheduler.start()
    yield
    # Shutdown: Stop scheduler
    scheduler.shutdown()

# Update FastAPI app with lifespan
app.router.lifespan_context = lifespan


@app.get("/", tags=["Health"])
def health_check():
    return {"message": "AI Resume Builder & Interview Mocker API is running 🚀"}
