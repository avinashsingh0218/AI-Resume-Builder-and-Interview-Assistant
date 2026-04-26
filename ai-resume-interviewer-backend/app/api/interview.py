from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import os
import shutil
import uuid
from fastapi.responses import StreamingResponse
from fastapi import UploadFile, File

from app.database.db import get_db
from app.models.user import User
from app.models.interview import InterviewSession, InterviewAnswer
from app.schemas.interview import StartInterview, SubmitAnswer, InterviewSessionOut, InterviewAnswerOut, TTSRequest
from app.core.security import get_current_user
from app.services.ai_service import generate_interview_questions, evaluate_answer, generate_followup_question
from app.services.tts_service import generate_speech
from app.services.stt_service import transcribe_audio

router = APIRouter(prefix="/interview", tags=["Interview"])


@router.post("/start", status_code=status.HTTP_201_CREATED)
def start_interview(
    data: StartInterview,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Start a new interview session — generates role-specific questions."""
    # Generate questions via Azure OpenAI
    questions = generate_interview_questions(
        job_role=data.job_role,
        experience_level=data.experience_level,
        num_questions=data.num_questions
    )

    # Create session in DB
    session = InterviewSession(
        user_id=current_user.id,
        job_role=data.job_role,
        experience_level=data.experience_level
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    return {
        "session_id": session.id,
        "job_role": session.job_role,
        "experience_level": session.experience_level,
        "questions": questions
    }


@router.post("/answer", response_model=InterviewAnswerOut)
def submit_answer(
    data: SubmitAnswer,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Submit an answer to an interview question and get AI feedback."""
    # Verify session belongs to current user
    session = db.query(InterviewSession).filter(
        InterviewSession.id == data.session_id,
        InterviewSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview session not found")

    # Evaluate the answer via Azure OpenAI
    evaluation = evaluate_answer(
        question=data.question,
        answer=data.answer,
        job_role=session.job_role
    )

    # Generate a follow-up (cross) question
    followup = generate_followup_question(
        question=data.question,
        answer=data.answer,
        job_role=session.job_role
    )

    # Save answer + feedback + followup to DB
    interview_answer = InterviewAnswer(
        session_id=session.id,
        question=data.question,
        answer=data.answer,
        score=evaluation["score"],
        feedback=f"{evaluation['feedback']} | Improvement: {evaluation['improvement']} | Hint: {evaluation['model_hint']}",
        followup_question=followup
    )
    db.add(interview_answer)
    db.commit()
    db.refresh(interview_answer)
    return interview_answer


@router.get("/sessions", response_model=List[InterviewSessionOut])
def list_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all interview sessions for the current user."""
    return db.query(InterviewSession).filter(
        InterviewSession.user_id == current_user.id
    ).order_by(InterviewSession.created_at.desc()).all()


@router.get("/sessions/{session_id}", response_model=InterviewSessionOut)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific interview session with all answers."""
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id,
        InterviewSession.user_id == current_user.id
    ).first()

    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    return session


@router.post("/tts", status_code=status.HTTP_200_OK)
def text_to_speech(
    data: TTSRequest,
    current_user: User = Depends(get_current_user)
):
    """Convert text to speech and stream it back."""
    try:
        audio_bytes = generate_speech(text=data.text, voice=data.voice)
        
        # Generator to stream the bytes
        def iterfile():
            yield audio_bytes

        return StreamingResponse(iterfile(), media_type="audio/mpeg")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stt", status_code=status.HTTP_200_OK)
async def speech_to_text(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """Convert uploaded audio file to text."""
    # Ensure uploads directory exists
    os.makedirs("uploads", exist_ok=True)
    temp_file_path = f"uploads/{uuid.uuid4()}_{file.filename}"

    try:
        # Save temporary file
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Process with Whisper
        transcription_result = transcribe_audio(temp_file_path)
        
        return {"text": transcription_result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Clean up temporary file
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
