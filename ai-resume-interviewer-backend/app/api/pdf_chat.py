import logging
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from typing import List
import PyPDF2
import io
from app.services.chat_service import store_pdf_context
from app.core.security import get_current_user
from app.config import settings

router = APIRouter(prefix="/chat/pdf", tags=["Chat PDF"])
logger = logging.getLogger(__name__)

@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """
    Upload a PDF, extract text, and index it for RAG-based chat.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    # Check file size
    content = await file.read()
    if len(content) > settings.MAX_PDF_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=400, 
            detail=f"File too large. Maximum size is {settings.MAX_PDF_SIZE_MB}MB."
        )

    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="The PDF appears to be empty or unreadable.")

        # Store in-memory for this session (keyed by user_id for simplicity in this demo)
        store_pdf_context(current_user["id"], text)
        
        return {
            "message": "PDF uploaded and indexed successfully!",
            "filename": file.filename,
            "char_count": len(text)
        }
    except Exception as e:
        logger.error(f"PDF Processing Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to process PDF: {str(e)}")
