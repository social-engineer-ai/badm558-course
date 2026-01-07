from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from ..database import get_db
from ..models.user import User, UserRole
from ..models.content import Week, Material, ContentStatus
from .deps import get_current_user, require_ta, require_teacher

router = APIRouter(prefix="/content", tags=["content"])

class CreateWeekRequest(BaseModel):
    number: int
    title: str
    description: Optional[str] = None
    learningGoals: Optional[List[str]] = None
    startDate: Optional[str] = None
    dueDate: Optional[str] = None

class UpdateWeekRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    learningGoals: Optional[List[str]] = None
    startDate: Optional[str] = None
    dueDate: Optional[str] = None
    status: Optional[str] = None

class CreateMaterialRequest(BaseModel):
    type: str
    title: str
    url: Optional[str] = None
    content: Optional[str] = None
    description: Optional[str] = None

class UpdateMaterialRequest(BaseModel):
    title: Optional[str] = None
    url: Optional[str] = None
    content: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    order: Optional[int] = None

@router.get("/weeks")
async def get_weeks(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Week).order_by(Week.number)
    if current_user.role == UserRole.student:
        query = query.filter(Week.status == ContentStatus.visible)
    weeks = query.all()
    return [w.to_dict() for w in weeks]

@router.get("/weeks/{number}")
async def get_week(number: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    week = db.query(Week).filter(Week.number == number).first()
    if not week:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Week not found")
    if current_user.role == UserRole.student and week.status != ContentStatus.visible:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Week not found")
    return week.to_dict()

@router.post("/weeks")
async def create_week(request: CreateWeekRequest, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    existing = db.query(Week).filter(Week.number == request.number).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Week number already exists")

    week = Week(
        number=request.number,
        title=request.title,
        description=request.description,
        learning_goals=request.learningGoals or [],
        start_date=datetime.fromisoformat(request.startDate) if request.startDate else None,
        due_date=datetime.fromisoformat(request.dueDate) if request.dueDate else None,
        created_by=current_user.id,
    )
    db.add(week)
    db.commit()
    db.refresh(week)
    return week.to_dict()

@router.patch("/weeks/{number}")
async def update_week(number: int, request: UpdateWeekRequest, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    week = db.query(Week).filter(Week.number == number).first()
    if not week:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Week not found")

    if request.title is not None:
        week.title = request.title
    if request.description is not None:
        week.description = request.description
    if request.learningGoals is not None:
        week.learning_goals = request.learningGoals
    if request.startDate is not None:
        week.start_date = datetime.fromisoformat(request.startDate)
    if request.dueDate is not None:
        week.due_date = datetime.fromisoformat(request.dueDate)
    if request.status is not None:
        week.status = ContentStatus(request.status)

    db.commit()
    db.refresh(week)
    return week.to_dict()

@router.delete("/weeks/{number}")
async def delete_week(number: int, current_user: User = Depends(require_teacher), db: Session = Depends(get_db)):
    week = db.query(Week).filter(Week.number == number).first()
    if not week:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Week not found")

    db.delete(week)
    db.commit()
    return {"message": "Week deleted"}

@router.post("/weeks/{number}/materials")
async def add_material(number: int, request: CreateMaterialRequest, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    week = db.query(Week).filter(Week.number == number).first()
    if not week:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Week not found")

    material = Material(
        week_id=week.id,
        type=request.type,
        title=request.title,
        url=request.url,
        content=request.content,
        description=request.description,
    )
    db.add(material)
    db.commit()
    db.refresh(material)
    return material.to_dict()

@router.patch("/materials/{material_id}")
async def update_material(material_id: str, request: UpdateMaterialRequest, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Material not found")

    if request.title is not None:
        material.title = request.title
    if request.url is not None:
        material.url = request.url
    if request.content is not None:
        material.content = request.content
    if request.description is not None:
        material.description = request.description
    if request.status is not None:
        material.status = ContentStatus(request.status)
    if request.order is not None:
        material.order = request.order

    db.commit()
    db.refresh(material)
    return material.to_dict()

@router.delete("/materials/{material_id}")
async def delete_material(material_id: str, current_user: User = Depends(require_teacher), db: Session = Depends(get_db)):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Material not found")

    db.delete(material)
    db.commit()
    return {"message": "Material deleted"}
