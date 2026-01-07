from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .api import auth, users, content, labs, aws_status, grades, leaderboard, settings, feedback
from .config import get_settings

app_settings = get_settings()

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=app_settings.app_name,
    version="1.0.0",
    description="BADM 558 Big Data Infrastructure Course Platform API"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(content.router, prefix="/api")
app.include_router(labs.router, prefix="/api")
app.include_router(aws_status.router, prefix="/api")
app.include_router(grades.router, prefix="/api")
app.include_router(leaderboard.router, prefix="/api")
app.include_router(settings.router, prefix="/api")
app.include_router(feedback.router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "BADM 558 Course Platform API", "version": "1.0.0"}

@app.get("/api/health")
async def health():
    return {"status": "healthy"}
