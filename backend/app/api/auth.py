from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from ..database import get_db
from ..models.user import User
from ..services.auth import authenticate_user, create_access_token, get_password_hash, verify_password
from .deps import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

class LoginRequest(BaseModel):
    studentId: str
    password: str

class LoginResponse(BaseModel):
    user: dict
    token: str

class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str

@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, request.studentId, request.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    return {"user": user.to_dict(), "token": token}

@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user.to_dict()

@router.post("/logout")
async def logout():
    return {"message": "Logged out successfully"}

@router.post("/bootstrap")
async def bootstrap_users(db: Session = Depends(get_db)):
    """Create initial test users if none exist - only works if database is empty"""
    existing = db.query(User).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Database already has users")

    from ..models.user import UserRole
    users_data = [
        {"student_id": "ADMIN-001", "display_name": "Admin User", "password": "admin123", "role": UserRole.admin, "email": "admin@badm558.local"},
        {"student_id": "TEACH-001", "display_name": "Teacher User", "password": "teacher123", "role": UserRole.teacher, "email": "teacher@badm558.local"},
        {"student_id": "TA-001", "display_name": "TA User", "password": "ta123", "role": UserRole.ta, "email": "ta@badm558.local"},
        {"student_id": "STU-00001", "display_name": "Student One", "password": "student123", "role": UserRole.student, "email": "student1@badm558.local"},
        {"student_id": "STU-00002", "display_name": "Student Two", "password": "student123", "role": UserRole.student, "email": "student2@badm558.local"},
    ]

    created = []
    for data in users_data:
        user = User(
            student_id=data["student_id"],
            display_name=data["display_name"],
            password_hash=get_password_hash(data["password"]),
            role=data["role"],
            email=data["email"]
        )
        db.add(user)
        created.append(data["student_id"])

    db.commit()
    return {"message": f"Created {len(created)} users", "users": created}

@router.post("/change-password")
async def change_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(request.currentPassword, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")

    current_user.password_hash = get_password_hash(request.newPassword)
    db.commit()
    return {"message": "Password changed successfully"}
