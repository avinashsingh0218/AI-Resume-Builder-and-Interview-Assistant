from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Response
from fastapi.responses import Response as FAResponse
from sqlalchemy.orm import Session
from typing import List

from app.core.security import get_current_user
from app.database.db import get_db
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import ResumeCreate, ResumeOut
from app.services.ai_service import generate_resume_content, calculate_ats_score, parse_resume_text
from app.services.resume_parser import extract_text
from app.services.pdf_service import generate_resume_pdf
from app.services.email_service import send_feedback_email

router = APIRouter(prefix="/resume", tags=["Resume"])


@router.post("/generate", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def generate_resume(
    data: ResumeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate an ATS-optimized resume using Azure OpenAI."""
    # Call AI to generate resume content
    generated = generate_resume_content(
        job_role=data.job_role,
        skills=data.skills,
        experience=data.experience,
        education=data.education or "",
        projects=data.projects or ""
    )

    # Calculate ATS score and keywords
    ats_result = calculate_ats_score(
        data.job_role, 
        data.skills, 
        generated, 
        data.job_description or ""
    )

    # Save to DB
    resume = Resume(
        user_id=current_user.id,
        job_role=data.job_role,
        skills=data.skills,
        experience=data.experience,
        education=data.education,
        job_description=data.job_description,
        generated_content=generated,
        ats_score=ats_result["score"],
        missing_keywords=ats_result["missing_keywords"]
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    # Send feedback email (non-blocking, background thread)
    try:
        send_feedback_email(
            to_email=current_user.email,
            full_name=current_user.full_name,
            feedback_type="resume",
            score=ats_result["score"],
            strengths=f"Resume generated for {data.job_role} role with key skills: {data.skills[:100]}",
            weaknesses=f"Missing keywords: {ats_result['missing_keywords']}" if ats_result["missing_keywords"] else "",
            suggestions="Upload to job boards and tailor for each specific job description.",
        )
    except Exception:
        pass  # Never break the main flow

    return resume


@router.get("/list", response_model=List[ResumeOut])
def list_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all resumes for the current user."""
    return db.query(Resume).filter(Resume.user_id == current_user.id).all()


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific resume by ID."""
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()

    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")
    return resume


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a resume."""
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()

    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")

    db.delete(resume)
    db.commit()


@router.post("/upload", response_model=ResumeOut)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload a PDF resume, parse it with AI, and save it."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # 1. Extract raw text from PDF
    try:
        raw_text = extract_text(file.file)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse PDF: {str(e)}")
    
    # 2. Use AI to convert raw text to structured format
    parsed_data = parse_resume_text(raw_text)
    
    # 3. Calculate ATS score and keywords for the parsed content
    ats_result = calculate_ats_score(
        parsed_data.get("job_role", "Professional"),
        parsed_data.get("skills", ""),
        raw_text
    )
    
    # 4. Save to DB
    resume = Resume(
        user_id=current_user.id,
        job_role=parsed_data.get("job_role", "Professional"),
        skills=parsed_data.get("skills", ""),
        experience=parsed_data.get("experience", ""),
        education=parsed_data.get("education", ""),
        generated_content=raw_text, # Store the actual text for reference
        ats_score=ats_result["score"],
        missing_keywords=ats_result["missing_keywords"]
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    
    return resume


@router.get("/{resume_id}/download")
def download_resume(
    resume_id: int,
    template: str = "modern",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate and download a PDF version of the resume with a specific template."""
    # ... existing code ...
    resume = db.query(Resume).filter(
        Resume.id == resume_id,
        Resume.user_id == current_user.id
    ).first()

    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    # Prepare data for PDF service
    resume_data = {
        "job_role": resume.job_role,
        "generated_content": resume.generated_content
    }

    try:
        pdf_bytes = generate_resume_pdf(resume_data, template=template)
        
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=resume_{resume_id}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {str(e)}")
