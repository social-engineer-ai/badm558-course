from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..database import get_db
from ..models.user import User, UserRole
from ..models.course import AWSStatusCache
from .deps import get_current_user, require_ta

router = APIRouter(prefix="/aws", tags=["aws"])

class RefreshRequest(BaseModel):
    studentId: Optional[str] = None

@router.get("/status/me")
async def get_my_status(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    status_cache = db.query(AWSStatusCache).filter(AWSStatusCache.student_id == current_user.id).first()
    if not status_cache:
        # Create default status
        status_cache = AWSStatusCache(
            student_id=current_user.id,
            resources={"s3Buckets": [], "glueCrawlers": 0, "glueJobs": 0, "athenaQueries": 0},
            budget_used=0,
            budget_limit=10,
            cleanup_score=100,
            cleanup_issues=[],
        )
        db.add(status_cache)
        db.commit()
        db.refresh(status_cache)
    return status_cache.to_dict()

@router.get("/status/{student_id}")
async def get_student_status(student_id: str, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    status_cache = db.query(AWSStatusCache).filter(AWSStatusCache.student_id == student_id).first()
    if not status_cache:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Status not found")
    return status_cache.to_dict()

@router.get("/status")
async def get_all_status(current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    statuses = db.query(AWSStatusCache).all()
    return [s.to_dict() for s in statuses]

@router.post("/status/refresh")
async def refresh_status(request: RefreshRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Determine target user
    if request.studentId and current_user.role in [UserRole.admin, UserRole.teacher, UserRole.ta]:
        target_id = request.studentId
    else:
        target_id = str(current_user.id)

    # In production, this would call AWS APIs to get actual status
    # For now, return mock data
    status_cache = db.query(AWSStatusCache).filter(AWSStatusCache.student_id == target_id).first()
    if status_cache:
        status_cache.last_checked = datetime.utcnow()
        db.commit()
        db.refresh(status_cache)
        return status_cache.to_dict()

    return {"message": "Status refresh triggered"}

@router.get("/budgets")
async def get_all_budgets(current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    statuses = db.query(AWSStatusCache).all()
    return [{
        "studentId": str(s.student_id),
        "budgetUsed": s.budget_used,
        "budgetLimit": s.budget_limit,
        "percentage": (s.budget_used / s.budget_limit * 100) if s.budget_limit > 0 else 0,
    } for s in statuses]
