"""
Chat API router — handles the /api/chat endpoint.
"""

import logging
from fastapi import APIRouter, HTTPException, status, Depends
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import get_chat_response
from app.core.security import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/chat", tags=["Chatbot"])


@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    """
    Process a user message and return an AI-powered chatbot response.
    """
    logger.info("Chat request received | user=%s | message_length=%d",
                current_user.get("full_name"), len(request.message))
    try:
        result = await get_chat_response(
            message=request.message,
            conversation_history=request.conversation_history or [],
            user_id=current_user["id"]
        )

        logger.info("Chat response generated successfully")
        return ChatResponse(
            reply=result["reply"],
            suggestions=result.get("suggestions"),
        )

    except Exception as e:
        logger.error("Chat endpoint error: %s", e, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Chatbot error: {str(e)}",
        )
