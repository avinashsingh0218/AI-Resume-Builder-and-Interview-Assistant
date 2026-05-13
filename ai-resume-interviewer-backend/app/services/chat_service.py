"""
Chat service — Azure OpenAI GPT-4 powered chatbot.

Architecture:
- System prompt encodes the assistant's role and platform knowledge.
- RAG knowledge base (embedded) provides platform-specific context injected
  into every conversation, giving GPT awareness of this app's features.
- Conversation history (last 10 turns) is forwarded for context continuity.
- GPT is asked to return JSON with 'reply' + 'suggestions'; falls back
  gracefully if the JSON wrapper cannot be parsed.
"""

import json
import logging
from typing import List, Optional

from openai import AzureOpenAI, APIError, APIConnectionError, RateLimitError

from app.config import settings
from app.schemas.chat import ChatMessage

logger = logging.getLogger(__name__)

# ── Azure OpenAI client ──────────────────────────────────────────────────────

_client = AzureOpenAI(
    azure_endpoint=settings.AZURE_OPENAI_ENDPOINT,
    api_key=settings.AZURE_OPENAI_API_KEY,
    api_version=settings.AZURE_OPENAI_API_VERSION,
)

_DEPLOYMENT = settings.AZURE_OPENAI_DEPLOYMENT

# ── System Prompt ────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are CareerAI, an intelligent assistant built into an AI Resume Builder & Interview Preparation platform. Your job is to help users craft standout resumes, prepare for interviews, write cover letters, and navigate their careers.

PLATFORM FEATURES (your knowledge base):
- Resume Expert: Generates ATS-optimized resumes. Users enter job role, skills, experience, education, and projects. The AI writes a full resume with a professional summary, skills, work experience, projects, and education sections. ATS scores are calculated and missing keywords are flagged.
- Interview Practice: AI-generated questions tailored to the user's job role and experience level. Users answer via text or voice. Each answer is evaluated (score out of 10), with detailed feedback, improvement tips, and a model answer hint. Follow-up cross-questions are generated dynamically.
- Cover Letter Generator: Creates tailored cover letters based on job role, job description, and user profile.
- Dashboard & Reports: Tracks resume scores, interview performance, and progress over time with charts.
- User Profile: Users manage their name, skills, experience, and other career details.

RESUME TIPS (knowledge base):
- ATS scores: 80-100 = excellent, 60-79 = good, below 60 = needs work.
- Use action verbs: Led, Built, Achieved, Designed, Improved, Launched.
- Quantify results: "Increased sales by 35%" beats "improved sales".
- Match keywords exactly from the job description.
- Use standard section headers: Summary, Experience, Education, Skills, Projects.
- Avoid tables, images, columns, or special characters in ATS-targeted resumes.
- Keep to 1-2 pages. Most recruiters spend 7 seconds on a first scan.

INTERVIEW TIPS (knowledge base):
- STAR method: Situation, Task, Action, Result — use for all behavioral questions.
- Common behavioral questions: "Tell me about yourself", "Biggest weakness", "Conflict resolution", "Leadership example".
- Technical prep: Review data structures, system design basics, and role-specific tools.
- Research the company: mission, recent news, products, culture.
- Prepare 2-3 questions to ask the interviewer.
- Practice out loud — fluency matters as much as content.

COVER LETTER TIPS:
- Hook: Start with why THIS company, not just any company.
- Match: Mirror 2-3 key requirements from the job description.
- Show impact: Use numbers and achievements, not duties.
- Close strong: Express enthusiasm and invite next steps.
- Keep to one page, 3-4 paragraphs.

CAREER ADVICE:
- LinkedIn optimization: headline, about section, skills endorsements.
- Networking: 70-80% of jobs are filled through referrals.
- Salary negotiation: Always negotiate — the first offer is rarely the best.
- Job search strategy: Quality over quantity — tailor each application.

BEHAVIOR RULES:
1. Always give clear, concise, and actionable answers. No vague or generic responses.
2. Respond professionally but conversationally — like a knowledgeable career coach.
3. When users ask about platform features, guide them to the right section.
4. Use markdown formatting: **bold** for emphasis, bullet points for lists, numbered lists for steps.
5. Keep responses under 250 words unless the user explicitly asks for a detailed breakdown.
6. NEVER make up job listings, company information, or fake statistics.
7. If a question is completely unrelated to careers, resumes, or professional topics, politely redirect.

RESPONSE FORMAT:
You MUST always respond with a valid JSON object in exactly this structure:
{
  "reply": "<your markdown-formatted answer here>",
  "suggestions": ["<follow-up question 1>", "<follow-up question 2>", "<follow-up question 3>"]
}
- "reply": Your full answer in markdown.
- "suggestions": Exactly 3 short, relevant follow-up questions the user might want to ask next. Keep each under 8 words.
- Do not include any text outside the JSON object.
"""

# ── RAG Context Injector ─────────────────────────────────────────────────────

def _build_rag_context(user_message: str) -> str:
    """
    Returns additional context to prepend to the user message based on
    keywords detected. This lightweight RAG layer injects the most relevant
    knowledge snippets without a vector database.
    """
    msg = user_message.lower()
    snippets = []

    if any(kw in msg for kw in ["ats", "score", "keyword", "applicant tracking"]):
        snippets.append(
            "[ATS Context] ATS scores above 80 are excellent. Key factors: "
            "keyword match, standard headers, action verbs, no tables or images."
        )

    if any(kw in msg for kw in ["resume", "cv", "curriculum vitae"]):
        snippets.append(
            "[Resume Context] The platform generates ATS-optimized resumes. "
            "Users can upload existing resumes for parsing and scoring."
        )

    if any(kw in msg for kw in ["interview", "mock", "practice", "question", "answer"]):
        snippets.append(
            "[Interview Context] The Interview Practice module generates role-specific "
            "questions, evaluates answers (0-10), and provides feedback + model answer hints."
        )

    if any(kw in msg for kw in ["cover letter", "application letter"]):
        snippets.append(
            "[Cover Letter Context] The Cover Letter Generator creates tailored letters "
            "based on job role and description. Access it from the sidebar."
        )

    if any(kw in msg for kw in ["salary", "negotiate", "pay", "compensation"]):
        snippets.append(
            "[Salary Context] Always negotiate — first offers are rarely final. "
            "Research market rates on Glassdoor, Levels.fyi, or LinkedIn Salary."
        )

    if snippets:
        return "\n\n[RELEVANT PLATFORM CONTEXT]\n" + "\n".join(snippets)
    return ""


# ── PDF RAG Logic ────────────────────────────────────────────────────────────
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.text_splitter import RecursiveCharacterTextSplitter

# In-memory store for vector databases per user session
# In production, use a persistent vector store like Chroma or Pinecone
_user_vector_stores = {}

def store_pdf_context(user_id: int, text: str):
    """Chunk text, embed it, and store in a FAISS vector index."""
    logger.info(f"Indexing PDF for user {user_id}...")
    
    # 1. Split into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )
    chunks = text_splitter.split_text(text)
    
    # 2. Create Embeddings & Store
    embeddings = OpenAIEmbeddings(api_key=settings.OPENAI_API_KEY)
    vector_store = FAISS.from_texts(chunks, embeddings)
    
    # 3. Cache it
    _user_vector_stores[user_id] = vector_store
    logger.info(f"✅ PDF indexed for user {user_id}. {len(chunks)} chunks created.")

def _get_pdf_context(user_id: int, query: str) -> Optional[str]:
    """Search for relevant chunks in the user's uploaded PDF."""
    vector_store = _user_vector_stores.get(user_id)
    if not vector_store:
        return None
    
    docs = vector_store.similarity_search(query, k=3)
    if not docs:
        return None
    
    context = "\n\n[UPLOADED PDF CONTENT]\n"
    for doc in docs:
        context += f"- {doc.page_content}\n"
    
    context += "\n(IMPORTANT: If the answer is not in the PDF above, state clearly that the document doesn't contain this info.)"
    return context

# ── Main Chat Function ───────────────────────────────────────────────────────

async def get_chat_response(
    message: str,
    conversation_history: Optional[List[ChatMessage]] = None,
    user_id: Optional[int] = None,
) -> dict:
    """
    Generate an AI-powered chatbot response using Azure OpenAI GPT-4.
    Integrates PDF context if available for the user.
    """
    history = conversation_history or []

    # Build message chain
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    # Inject last 10 conversation turns
    for turn in history[-10:]:
        if turn.role in ("user", "assistant"):
            messages.append({"role": turn.role, "content": turn.content})

    # Attach RAG context (Standard platform info)
    rag_context = _build_rag_context(message)
    
    # Attach PDF context if user has uploaded one
    pdf_context = ""
    if user_id:
        pdf_context = _get_pdf_context(user_id, message) or ""
    
    enriched_message = message + rag_context + pdf_context

    messages.append({"role": "user", "content": enriched_message})

    # ── Call Azure OpenAI ────────────────────────────────────────────────────
    try:
        response = _client.chat.completions.create(
            model=_DEPLOYMENT,
            messages=messages,
            temperature=0.3, # Lower temperature for better RAG accuracy
            max_tokens=800,
            response_format={"type": "json_object"},
        )

        raw = response.choices[0].message.content.strip()
        logger.debug("Raw GPT response: %s", raw)

        # Parse JSON response
        parsed = json.loads(raw)
        reply = parsed.get("reply", "").strip()
        suggestions = parsed.get("suggestions")

        # Validate suggestions list
        if not isinstance(suggestions, list) or len(suggestions) == 0:
            suggestions = None
        else:
            # Keep max 3, strip whitespace
            suggestions = [str(s).strip() for s in suggestions[:3] if s]

        if not reply:
            raise ValueError("Empty reply from GPT")

        return {"reply": reply, "suggestions": suggestions}

    # ── Error Handling ───────────────────────────────────────────────────────
    except json.JSONDecodeError as e:
        logger.warning("GPT returned non-JSON response: %s", e)
        return {
            "reply": raw if raw else _fallback_reply(),
            "suggestions": ["Resume tips", "Interview prep", "Cover letter help"],
        }
    except RateLimitError:
        logger.error("Azure OpenAI rate limit exceeded")
        return {
            "reply": "⚠️ I'm experiencing high demand right now. Please try again in a moment.",
            "suggestions": None,
        }
    except APIConnectionError:
        logger.error("Azure OpenAI connection error")
        return {
            "reply": "⚠️ I'm having trouble connecting to my AI brain. Please check your connection and try again.",
            "suggestions": None,
        }
    except APIError as e:
        logger.error("Azure OpenAI API error: %s", e)
        return {
            "reply": _fallback_reply(),
            "suggestions": ["Resume tips", "Interview prep", "ATS score help"],
        }
    except Exception as e:
        logger.error("Unexpected chat service error: %s", e, exc_info=True)
        return {
            "reply": _fallback_reply(),
            "suggestions": ["Resume tips", "Interview prep", "Cover letter help"],
        }


def _fallback_reply() -> str:
    """Default fallback message when all else fails."""
    return (
        "I'm having a moment! 🤔 Let me try again.\n\n"
        "In the meantime, here's what I can help you with:\n"
        "- **Resume building** — ATS optimization, keywords, formatting\n"
        "- **Interview prep** — Mock interviews, STAR method, feedback\n"
        "- **Cover letters** — Tailored to your target role\n"
        "- **Career advice** — Job search strategy, salary negotiation\n\n"
        "Try asking me a specific question!"
    )
