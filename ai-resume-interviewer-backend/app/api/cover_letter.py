from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional
from app.core.security import get_current_user
from app.models.user import User
from app.services.ai_service import generate_cover_letter

router = APIRouter(prefix="/cover-letter", tags=["Cover Letter"])

class CoverLetterRequest(BaseModel):
    job_role: str
    job_description: Optional[str] = ""

@router.post("/generate")
def generate(
    data: CoverLetterRequest,
    current_user: User = Depends(get_current_user)
):
    """Generate a cover letter based on user profile and job details."""
    # We use the user's latest resume or profile info. 
    # For now, let's assume we pull from their profile and maybe their latest resume experience if available.
    # To keep it simple but effective, we'll use a combination.
    
    user_details = {
        "full_name": current_user.full_name,
        "phone": current_user.phone,
        "linkedin_url": current_user.linkedin_url,
        "portfolio_url": current_user.portfolio_url,
        "location": current_user.location,
        "summary": current_user.summary
    }
    
    # We could also fetch the latest resume content here...
    
    try:
        content = generate_cover_letter(
            job_role=data.job_role,
            user_details=user_details,
            job_description=data.job_description
        )
        return {"content": content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate cover letter: {str(e)}")
