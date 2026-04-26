import json
from openai import AzureOpenAI
from app.config import settings

# Azure OpenAI client
client = AzureOpenAI(
    azure_endpoint=settings.AZURE_OPENAI_ENDPOINT,
    api_key=settings.AZURE_OPENAI_API_KEY,
    api_version=settings.AZURE_OPENAI_API_VERSION,
)

DEPLOYMENT = settings.AZURE_OPENAI_DEPLOYMENT


def _chat(prompt: str) -> str:
    """Helper to call Azure OpenAI chat completion."""
    response = client.chat.completions.create(
        model=DEPLOYMENT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
    )
    return response.choices[0].message.content.strip()


def generate_resume_content(job_role: str, skills: str, experience: str, education: str = "", projects: str = "") -> str:
    """Generate ATS-optimized resume content using Azure OpenAI."""
    prompt = f"""
You are an expert resume writer. Generate a professional, ATS-optimized resume for the following candidate.

Job Role: {job_role}
Skills: {skills}
Experience: {experience}
Education: {education if education else "Not provided"}
Projects: {projects if projects else "Not provided"}

Please generate:
1. A compelling Professional Summary (3-4 lines)
2. Key Skills section (bullet points)
3. Work Experience section with achievement-focused bullet points
4. Projects section (if provided)
5. Education section

Format it cleanly. Use action verbs. Include relevant keywords for ATS optimization.
"""
    return _chat(prompt)


def calculate_ats_score(job_role: str, skills: str, generated_content: str, job_description: str = "") -> dict:
    """Ask AI to estimate ATS score and identify missing keywords."""
    prompt = f"""
You are an ATS (Applicant Tracking System) expert. 
Evaluate the following resume for the job role: {job_role}

{f"Target Job Description: {job_description}" if job_description else "No specific job description provided."}

Resume Content:
{generated_content}

Candidate Skills: {skills}

Rate this resume on a scale of 0 to 100 for ATS compatibility. 
Consider: keyword density, formatting, relevant skills match, and action verbs.
Also, identify specific keywords or skills missing from the resume that would improve the score.

Respond in this exact JSON format:
{{
  "score": [number],
  "missing_keywords": ["keyword1", "keyword2", ...]
}}
"""
    result = _chat(prompt)
    try:
        # Try to find JSON block if AI wrapped it
        if "```json" in result:
            result = result.split("```json")[-1].split("```")[0].strip()
        elif "{" in result:
            result = result[result.find("{"):result.rfind("}")+1]
        
        parsed = json.loads(result)
        return {
            "score": float(parsed.get("score", 0)),
            "missing_keywords": ", ".join(parsed.get("missing_keywords", []))
        }
    except Exception:
        # Fallback
        try:
            # Simple number extraction if JSON fails
            import re
            nums = re.findall(r'\d+', result)
            score = float(nums[0]) if nums else 0.0
            return {"score": score, "missing_keywords": ""}
        except:
            return {"score": 0.0, "missing_keywords": ""}


def generate_interview_questions(job_role: str, experience_level: str, num_questions: int = 5) -> list[str]:
    """Generate role-specific interview questions."""
    prompt = f"""
You are an expert technical interviewer. Generate {num_questions} interview questions for:

Job Role: {job_role}
Experience Level: {experience_level}

Mix of question types:
- Technical/domain-specific questions
- Behavioral questions (STAR format)
- Problem-solving questions

Return ONLY the questions as a numbered list. No explanations.
Example format:
1. Question here
2. Question here
"""
    result = _chat(prompt)
    lines = result.strip().split("\n")
    questions = []
    for line in lines:
        line = line.strip()
        if line and line[0].isdigit():
            # Remove numbering like "1. " or "1) "
            question = line.split(".", 1)[-1].strip() if "." in line else line.split(")", 1)[-1].strip()
            if question:
                questions.append(question)
    return questions[:num_questions]


def evaluate_answer(question: str, answer: str, job_role: str) -> dict:
    """Evaluate a candidate's interview answer and return score + feedback."""
    prompt = f"""
You are an expert interviewer evaluating a candidate's answer for a {job_role} position.

Question: {question}

Candidate's Answer: {answer}

Evaluate the answer and provide:
1. A score from 0 to 10 (where 10 is perfect)
2. Specific feedback on what was good
3. What could be improved
4. A model answer hint

Respond in this exact format:
SCORE: [number]
FEEDBACK: [your detailed feedback]
IMPROVEMENT: [what to improve]
MODEL_HINT: [brief hint of ideal answer]
"""
    result = _chat(prompt)

    # Parse the structured response
    score = 5.0
    feedback = result
    improvement = ""
    model_hint = ""

    for line in result.split("\n"):
        line = line.strip()
        if line.startswith("SCORE:"):
            try:
                score = float(line.replace("SCORE:", "").strip())
            except ValueError:
                score = 5.0
        elif line.startswith("FEEDBACK:"):
            feedback = line.replace("FEEDBACK:", "").strip()
        elif line.startswith("IMPROVEMENT:"):
            improvement = line.replace("IMPROVEMENT:", "").strip()
        elif line.startswith("MODEL_HINT:"):
            model_hint = line.replace("MODEL_HINT:", "").strip()

    return {
        "score": min(max(score, 0), 10),  # clamp between 0-10
        "feedback": feedback,
        "improvement": improvement,
        "model_hint": model_hint,
    }


def generate_followup_question(question: str, answer: str, job_role: str) -> str:
    """Generate a dynamic follow-up (cross) question based on the user's previous answer."""
    prompt = f"""
You are an expert interviewer for the role: {job_role}.
The candidate just answered a question.

Previous Question: {question}
Candidate's Answer: {answer}

Based on their answer, please ask ONE specific follow-up question to probe deeper.
- If the answer was vague, ask for more details.
- If the answer was technical, ask about a trade-off or a specific edge case.
- If it was a behavioral answer, ask about the outcome or a lesson learned.

Respond with ONLY the question text. Nothing else.
"""
    return _chat(prompt)


def parse_resume_text(text: str) -> dict:
    """Use AI to extract structured data from raw resume text."""
    prompt = f"""
You are an expert resume analyzer. Extract the following information from the provided resume text into a JSON format.

Resume Text:
{text[:4000]}

Please return ONLY a JSON object with these keys:
- job_role: The most likely target job role
- skills: A comma-separated list of technical and soft skills
- experience: A summary of work experience
- education: A summary of educational background

Example JSON:
{{
  "job_role": "Backend Developer",
  "skills": "Python, FastAPI, Docker",
  "experience": "3 years experience at Google...",
  "education": "BS in Computer Science"
}}
"""
    result = _chat(prompt)
    try:
        # Try to find JSON block if AI wrapped it
        if "```json" in result:
            result = result.split("```json")[-1].split("```")[0].strip()
        elif "{" in result:
            result = result[result.find("{"):result.rfind("}")+1]
        
        return json.loads(result)
    except Exception:
        # Fallback if AI fails to return valid JSON
        return {
            "job_role": "Professional",
            "skills": "Extracted from resume",
            "experience": "Extracted from resume",
            "education": ""
        }
def generate_cover_letter(job_role: str, user_details: dict, job_description: str = "") -> str:
    """Generate a tailored cover letter using Azure OpenAI."""
    prompt = f"""
You are an expert career coach and writer. Generate a professional, compelling, and tailored cover letter.

Candidate Details:
- Name: {user_details.get('full_name')}
- Role: {job_role}
- Skills: {user_details.get('skills', 'Not provided')}
- Experience: {user_details.get('experience', 'Not provided')}

Target Information:
- Job Role: {job_role}
- {f"Job Description: {job_description}" if job_description else "No specific job description provided."}

Please generate a cover letter that:
1. Has a professional header and greeting.
2. Captures interest in the first paragraph.
3. Highlights 2-3 key achievements that match the job role/description.
4. Shows personality and enthusiasm.
5. Has a strong call to action and professional closing.

Tone: Professional yet conversational.
Format: Standard business letter format.
"""
    return _chat(prompt)
