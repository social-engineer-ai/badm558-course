from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from ..database import get_db
from ..models.user import User, UserRole
from ..services.auth import create_user, get_password_hash
from .deps import get_current_user, require_ta, require_teacher, require_admin

router = APIRouter(prefix="/users", tags=["users"])

class CreateUserRequest(BaseModel):
    studentId: str
    password: str
    role: str
    displayName: Optional[str] = None
    awsUsername: Optional[str] = None

class UpdateUserRequest(BaseModel):
    displayName: Optional[str] = None
    awsUsername: Optional[str] = None
    role: Optional[str] = None

class BulkCreateRequest(BaseModel):
    users: List[CreateUserRequest]

@router.get("")
async def list_users(
    role: Optional[str] = Query(None),
    current_user: User = Depends(require_ta),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if role:
        query = query.filter(User.role == UserRole(role))
    users = query.all()
    return [u.to_dict() for u in users]

@router.get("/{user_id}")
async def get_user(
    user_id: str,
    current_user: User = Depends(require_ta),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user.to_dict()

@router.post("")
async def create_new_user(
    request: CreateUserRequest,
    current_user: User = Depends(require_ta),
    db: Session = Depends(get_db)
):
    # Check permissions
    target_role = UserRole(request.role)
    if target_role == UserRole.teacher and current_user.role != UserRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admin can create teachers")
    if target_role == UserRole.ta and current_user.role not in [UserRole.admin, UserRole.teacher]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admin/teacher can create TAs")

    # Check if user exists
    existing = db.query(User).filter(User.student_id == request.studentId).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User already exists")

    user = create_user(db, request.studentId, request.password, target_role, request.displayName, request.awsUsername)
    return user.to_dict()

@router.patch("/{user_id}")
async def update_user(
    user_id: str,
    request: UpdateUserRequest,
    current_user: User = Depends(require_ta),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if request.displayName is not None:
        user.display_name = request.displayName
    if request.awsUsername is not None:
        user.aws_username = request.awsUsername
    if request.role and current_user.role == UserRole.admin:
        user.role = UserRole(request.role)

    db.commit()
    db.refresh(user)
    return user.to_dict()

@router.delete("/{user_id}")
async def delete_user(
    user_id: str,
    current_user: User = Depends(require_ta),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Check permissions
    if user.role == UserRole.teacher and current_user.role != UserRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admin can delete teachers")
    if user.role == UserRole.ta and current_user.role not in [UserRole.admin, UserRole.teacher]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Only admin/teacher can delete TAs")

    db.delete(user)
    db.commit()
    return {"message": "User deleted"}

@router.post("/bulk")
async def bulk_create_users(
    request: BulkCreateRequest,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    created = []
    for user_data in request.users:
        try:
            user = create_user(db, user_data.studentId, user_data.password, UserRole(user_data.role))
            created.append({"studentId": user.student_id, "password": user_data.password})
        except Exception:
            pass
    return {"created": created, "count": len(created)}
