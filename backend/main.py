
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

# Import GitHub API router
from app.routes.github import router as github_router

# Import GitHub OAuth router
from app.routes.github_oauth import router as github_oauth_router

# Import Database API router
from app.routes.database import router as database_router

from app.core.security import get_current_user

from app.routes.audit import router as audit_router

from app.routes.search import router as search_router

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

# Register GitHub OAuth routes
app.include_router(github_oauth_router)

# Register Database API routes
app.include_router(database_router)

# Register AI Security Audit routes
app.include_router(audit_router)
# Register Semantic Code Search routes
app.include_router(search_router)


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
