from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from ..database import get_db
from ..models.user import User
from ..models.course import CourseSettings
from .deps import get_current_user, require_teacher

router = APIRouter(prefix="/settings", tags=["settings"])

DEFAULT_SETTINGS = {
    "features": {
        "leaderboard": {"enabled": True, "visibility": "opt-in"},
        "labs": {"enabled": True, "hasStarterCode": True, "hasSelfCheck": True, "hasAutoGrading": True},
        "awsIntegration": {"enabled": True, "showResourceStatus": True, "showBudget": True, "showCleanupScore": True},
        "stakeholderSim": {"enabled": True, "link": "https://practice.jobmatch.app", "openIn": "new_tab"},
        "caseStudy": {"name": "JobMatch", "businessSite": "https://jobmatch.app", "description": "A struggling job platform..."},
    }
}

@router.get("")
async def get_settings(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = db.query(CourseSettings).filter(CourseSettings.course_id == "badm558").first()
    if not settings:
        settings = CourseSettings(course_id="badm558", settings=DEFAULT_SETTINGS)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings.to_dict()

@router.patch("")
async def update_settings(updates: dict, current_user: User = Depends(require_teacher), db: Session = Depends(get_db)):
    settings = db.query(CourseSettings).filter(CourseSettings.course_id == "badm558").first()
    if not settings:
        settings = CourseSettings(course_id="badm558", settings=DEFAULT_SETTINGS)
        db.add(settings)

    current_settings = settings.settings or {}
    current_settings.update(updates)
    settings.settings = current_settings

    db.commit()
    db.refresh(settings)
    return settings.to_dict()

@router.get("/features")
async def get_features(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = db.query(CourseSettings).filter(CourseSettings.course_id == "badm558").first()
    if not settings:
        return DEFAULT_SETTINGS["features"]
    return settings.settings.get("features", DEFAULT_SETTINGS["features"])

@router.patch("/features")
async def update_features(features: dict, current_user: User = Depends(require_teacher), db: Session = Depends(get_db)):
    settings = db.query(CourseSettings).filter(CourseSettings.course_id == "badm558").first()
    if not settings:
        settings = CourseSettings(course_id="badm558", settings=DEFAULT_SETTINGS)
        db.add(settings)

    current_settings = settings.settings or {}
    current_settings["features"] = features
    settings.settings = current_settings

    db.commit()
    db.refresh(settings)
    return current_settings.get("features", {})
