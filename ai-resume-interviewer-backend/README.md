# AI Resume Builder & Interview Mocker - Backend

A high-performance FastAPI backend that integrates with Azure OpenAI to automate resume generation, conduct mock interviews, and generate cover letters.

## 🚀 Quick Start

1. **Setup Environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your Azure OpenAI credentials
   ```

2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the Server**:
   ```bash
   uvicorn app.main:app --reload
   ```

## 🛠 Features

- **ATS Resume Generation**: AI-driven content generation and scoring.
- **Mock Interviews**: Dynamic role-specific questions with real-time feedback.
- **Cover Letter Generator**: Personalised drafts based on user profile.
- **User Profiles**: Manage personal branding details.
- **Admin Dashboard**: Platform-wide analytics and user management.

## ⚙️ Configuration (.env)

- `DATABASE_URL`: SQLite or PostgreSQL connection string.
- `AZURE_OPENAI_ENDPOINT`: Your Azure OpenAI resource endpoint.
- `AZURE_OPENAI_API_KEY`: Your Azure OpenAI API key.
- `AZURE_OPENAI_DEPLOYMENT`: The deployment name of your model.
- `SECRET_KEY`: Used for JWT authentication.

## 📚 API Documentation

Once running, visit `http://localhost:8000/docs` for the interactive Swagger UI.
