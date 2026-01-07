from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey, Boolean, Float
from sqlalchemy.dialects.postgresql import UUID, JSON
from datetime import datetime
import uuid
from ..database import Base

class CourseSettings(Base):
    __tablename__ = "course_settings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    course_id = Column(String(50), default="badm558", unique=True)
    settings = Column(JSON, default=dict)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": str(self.id),
            "courseId": self.course_id,
            "settings": self.settings or {},
            "updatedAt": self.updated_at.isoformat(),
        }

class LeaderboardSettings(Base):
    __tablename__ = "leaderboard_settings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    course_id = Column(String(50), default="badm558", unique=True)
    enabled = Column(Boolean, default=True)
    categories = Column(JSON, default=list)
    visibility_mode = Column(String(20), default="opt-in")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": str(self.id),
            "courseId": self.course_id,
            "enabled": self.enabled,
            "categories": self.categories or [],
            "visibilityMode": self.visibility_mode,
        }

class LeaderboardEntry(Base):
    __tablename__ = "leaderboard_entries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    course_id = Column(String(50), default="badm558")
    student_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    category = Column(String(50), nullable=False)
    score = Column(Float, default=0)
    rank = Column(Integer, default=0)
    visible_name = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class AWSStatusCache(Base):
    __tablename__ = "aws_status_cache"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, unique=True)
    resources = Column(JSON, default=dict)
    budget_used = Column(Float, default=0)
    budget_limit = Column(Float, default=10)
    cleanup_score = Column(Integer, default=100)
    cleanup_issues = Column(JSON, default=list)
    last_checked = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "studentId": str(self.student_id),
            "resources": self.resources or {},
            "budgetUsed": self.budget_used,
            "budgetLimit": self.budget_limit,
            "cleanupScore": self.cleanup_score,
            "cleanupIssues": self.cleanup_issues or [],
            "lastChecked": self.last_checked.isoformat(),
        }

class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=True)
    entity_id = Column(String(100), nullable=True)
    old_value = Column(JSON, nullable=True)
    new_value = Column(JSON, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
