import os
from openai import OpenAI
from app.config import settings

# Initialize the standard OpenAI client
# It will use OPENAI_API_KEY from environment variables/config
client = OpenAI(api_key=settings.OPENAI_API_KEY)


def generate_speech(text: str, voice: str = "alloy") -> bytes:
    """
    Generate speech from text using OpenAI's TTS model.
    Returns the raw audio bytes (mp3).
    """
    if not settings.OPENAI_API_KEY:
        raise ValueError("OPENAI_API_KEY is not configured")

    response = client.audio.speech.create(
        model="tts-1",
        voice=voice,
        input=text
    )
    
    # Read response content as bytes
    return response.content
