
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import GitHub API router
from app.routes.github import router as github_router
from app.routes.database import router as database_router

from app.core.security import get_current_user
from fastapi import Depends


# Initialize FastAPI application
app = FastAPI(
    title="GitHub Repository & Pull Request Auditor",
    description="AI-powered GitHub repository and pull request analysis API",
    version="1.0.0"
)


# Configure CORS
# Allows Next.js frontend to communicate with FastAPI backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register GitHub API routes
app.include_router(github_router)

# Register Database API routes
app.include_router(database_router)


# Root endpoint
@app.get("/")
def home():
    return {
        "project": "GitHub Auditor",
        "message": "Welcome to GitHub Auditor API",
        "status": "running",
        "version": "1.0.0"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "Backend is running successfully"
    }


# API information endpoint
@app.get("/api/info")
def api_info():
    return {
        "name": "GitHub Repository & Pull Request Auditor",
        "description": "AI-powered code auditing platform",
        "available_modules": [
            "GitHub Integration",
            "Repository Analysis",
            "Pull Request Analysis",
            "AI Code Review"
        ]
    }
# Protected authentication test endpoint
@app.get("/auth/me")
async def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    return {
        "success": True,
        "message": "Authentication successful",
        "user": {
            "id": current_user["id"],
            "email": current_user.get("email")
        }
    }