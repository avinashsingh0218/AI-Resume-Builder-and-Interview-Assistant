"""
Pydantic schemas for the chatbot API.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone
from enum import Enum


class MessageRole(str, Enum):
    user = "user"
    assistant = "assistant"
    system = "system"


class ChatMessage(BaseModel):
    """A single chat message."""
    role: MessageRole
    content: str


class ChatRequest(BaseModel):
    """Incoming chat request from the frontend."""
    message: str = Field(..., min_length=1, max_length=5000, description="User's message")
    conversation_history: Optional[List[ChatMessage]] = Field(
        default=[],
        description="Previous messages for context continuity"
    )


class ChatResponse(BaseModel):
    """Chatbot response sent back to the frontend."""
    reply: str = Field(..., description="Bot's response message")
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    suggestions: Optional[List[str]] = Field(
        default=None,
        description="Quick-reply suggestions for the user"
    )
