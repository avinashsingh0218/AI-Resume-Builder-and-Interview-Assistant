from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

from app.database.db import engine
from app.database.base import Base

# Create all tables on startup
Base.metadata.create_all(bind=engine)

# Import routers
from app.api import auth, resume, interview, dashboard, admin, user_profile, cover_letter

app = FastAPI(
    title="AI Resume Builder & Interview Mocker",
    description="An AI-powered system to generate ATS-optimized resumes and conduct mock interviews.",
    version="1.0.0"
)

# CORS — allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],  # React dev server and all for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all API routers with /api prefix
app.include_router(auth.router, prefix="/api")
app.include_router(resume.router, prefix="/api")
app.include_router(interview.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(user_profile.router, prefix="/api")
app.include_router(cover_letter.router, prefix="/api")

@app.get("/api", tags=["Health"])
def health_check():
    return {"message": "AI Resume Builder & Interview Mocker API is running 🚀"}

# Mount the React build directory if it exists
frontend_build_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "ai-resume-interviewer-frontend", "build")

if os.path.exists(frontend_build_path):
    app.mount("/static", StaticFiles(directory=os.path.join(frontend_build_path, "static")), name="static")

    # Serve index.html for root
    @app.get("/")
    def serve_react_app():
        return FileResponse(os.path.join(frontend_build_path, "index.html"))

    # Catch-all route to let React Router handle routing
    @app.get("/{catchall:path}")
    def serve_react_app_catchall(request: Request, catchall: str):
        # Only serve index.html for non-api routes
        if not request.url.path.startswith("/api/"):
            # Check if file exists in build directory (for assets like favicon, manifest.json)
            file_path = os.path.join(frontend_build_path, catchall)
            if os.path.isfile(file_path):
                return FileResponse(file_path)
            return FileResponse(os.path.join(frontend_build_path, "index.html"))
        return {"detail": "Not Found"}
else:
    @app.get("/")
    def no_frontend():
        return {"message": "Frontend build not found. Run 'npm run build' in the frontend folder."}
