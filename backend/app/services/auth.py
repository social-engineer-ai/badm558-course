from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from ..config import get_settings
from ..models.user import User, UserRole

settings = get_settings()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.access_token_expire_minutes))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)

def decode_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        return payload
    except JWTError:
        return None

def authenticate_user(db: Session, student_id: str, password: str) -> Optional[User]:
    user = db.query(User).filter(User.student_id == student_id).first()
    if not user or not verify_password(password, user.password_hash):
        return None
    return user

def create_user(db: Session, student_id: str, password: str, role: UserRole, display_name: str = None, aws_username: str = None) -> User:
    email = f"{student_id.lower().replace('-', '')}@course.local"
    user = User(
        student_id=student_id,
        email=email,
        password_hash=get_password_hash(password),
        role=role,
        display_name=display_name,
        aws_username=aws_username,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

ROLE_HIERARCHY = [UserRole.student, UserRole.ta, UserRole.teacher, UserRole.admin]

def has_permission(user: User, required_role: UserRole) -> bool:
    user_level = ROLE_HIERARCHY.index(user.role)
    required_level = ROLE_HIERARCHY.index(required_role)
    return user_level >= required_level

ROLE_PERMISSIONS = {
    UserRole.admin: ["create_teacher", "manage_tas", "manage_students", "add_content", "edit_content", "hide_content", "delete_content", "enable_features", "enter_grades", "trigger_batch_grading", "view_all_aws_status", "view_own_aws_status", "view_all_grades", "view_analytics"],
    UserRole.teacher: ["manage_tas", "manage_students", "add_content", "edit_content", "hide_content", "delete_content", "enable_features", "enter_grades", "trigger_batch_grading", "view_all_aws_status", "view_own_aws_status", "view_all_grades", "view_analytics"],
    UserRole.ta: ["manage_students", "add_content", "edit_content", "hide_content", "enter_grades", "view_all_aws_status", "view_own_aws_status", "view_all_grades"],
    UserRole.student: ["view_own_aws_status", "view_own_grades", "submit_work"],
}

def check_permission(user: User, permission: str) -> bool:
    return permission in ROLE_PERMISSIONS.get(user.role, [])
