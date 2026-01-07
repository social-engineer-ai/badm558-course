from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from ..database import get_db
from ..models.user import User, UserRole
from ..models.course import LeaderboardSettings, LeaderboardEntry
from .deps import get_current_user, require_teacher

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])

class UpdateVisibilityRequest(BaseModel):
    visible: bool

class UpdateSettingsRequest(BaseModel):
    enabled: Optional[bool] = None
    categories: Optional[List[dict]] = None
    visibility: Optional[str] = None

@router.get("")
async def get_leaderboard(category: Optional[str] = Query(None), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = db.query(LeaderboardSettings).first()
    if not settings or not settings.enabled:
        return []

    query = db.query(LeaderboardEntry).order_by(LeaderboardEntry.rank)
    if category:
        query = query.filter(LeaderboardEntry.category == category)

    entries = query.all()
    result = []
    for entry in entries:
        user = db.query(User).filter(User.id == entry.student_id).first()
        result.append({
            "studentId": str(entry.student_id),
            "displayName": user.display_name or user.student_id if user else "Unknown",
            "visibleName": entry.visible_name,
            "category": entry.category,
            "score": entry.score,
            "rank": entry.rank,
        })
    return result

@router.post("/visibility")
async def update_visibility(request: UpdateVisibilityRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    entries = db.query(LeaderboardEntry).filter(LeaderboardEntry.student_id == current_user.id).all()
    for entry in entries:
        entry.visible_name = request.visible
    db.commit()
    return {"message": "Visibility updated"}

@router.get("/settings")
async def get_settings(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = db.query(LeaderboardSettings).first()
    if not settings:
        settings = LeaderboardSettings(
            enabled=True,
            categories=[
                {"name": "Lab Scores", "weight": 0.3},
                {"name": "Pipeline Performance", "weight": 0.3},
                {"name": "Cleanup Discipline", "weight": 0.2},
                {"name": "Presentations", "weight": 0.2},
            ],
            visibility_mode="opt-in",
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings.to_dict()

@router.patch("/settings")
async def update_settings(request: UpdateSettingsRequest, current_user: User = Depends(require_teacher), db: Session = Depends(get_db)):
    settings = db.query(LeaderboardSettings).first()
    if not settings:
        settings = LeaderboardSettings()
        db.add(settings)

    if request.enabled is not None:
        settings.enabled = request.enabled
    if request.categories is not None:
        settings.categories = request.categories
    if request.visibility is not None:
        settings.visibility_mode = request.visibility

    db.commit()
    db.refresh(settings)
    return settings.to_dict()
