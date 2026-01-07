from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey, Enum as SQLEnum, Float
from sqlalchemy.dialects.postgresql import UUID, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
import enum
from ..database import Base

class ContentStatus(str, enum.Enum):
    visible = "visible"
    hidden = "hidden"
    draft = "draft"

class Week(Base):
    __tablename__ = "weeks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    number = Column(Integer, unique=True, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    learning_goals = Column(JSON, default=list)
    start_date = Column(DateTime, nullable=True)
    due_date = Column(DateTime, nullable=True)
    status = Column(SQLEnum(ContentStatus), default=ContentStatus.visible)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    materials = relationship("Material", back_populates="week", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": str(self.id),
            "number": self.number,
            "title": self.title,
            "description": self.description,
            "learningGoals": self.learning_goals or [],
            "startDate": self.start_date.isoformat() if self.start_date else None,
            "dueDate": self.due_date.isoformat() if self.due_date else None,
            "status": self.status.value,
            "materials": [m.to_dict() for m in self.materials] if self.materials else [],
            "createdAt": self.created_at.isoformat(),
        }

class Material(Base):
    __tablename__ = "materials"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    week_id = Column(UUID(as_uuid=True), ForeignKey("weeks.id"), nullable=False)
    type = Column(String(50), nullable=False)  # video, slides, notes, reading, quiz, simulator
    title = Column(String(200), nullable=False)
    url = Column(String(500), nullable=True)  # Optional for notes type
    content = Column(Text, nullable=True)  # For notes/text content
    description = Column(Text, nullable=True)
    order = Column(Integer, default=0)
    status = Column(SQLEnum(ContentStatus), default=ContentStatus.visible)
    created_at = Column(DateTime, default=datetime.utcnow)

    week = relationship("Week", back_populates="materials")

    def to_dict(self):
        return {
            "id": str(self.id),
            "weekId": str(self.week_id),
            "type": self.type,
            "title": self.title,
            "url": self.url,
            "content": self.content,
            "description": self.description,
            "order": self.order,
            "status": self.status.value,
        }

class Lab(Base):
    __tablename__ = "labs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    number = Column(Integer, unique=True, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    week_id = Column(UUID(as_uuid=True), ForeignKey("weeks.id"), nullable=True)
    points = Column(Integer, default=30)
    objectives = Column(JSON, default=list)
    instructions_file = Column(String(500), nullable=True)
    starter_code_file = Column(String(500), nullable=True)
    self_check_file = Column(String(500), nullable=True)
    grading_script = Column(String(500), nullable=True)
    submission_type = Column(String(50), default="file")
    accepted_formats = Column(JSON, default=[".py", ".zip"])
    due_date = Column(DateTime, nullable=True)
    status = Column(SQLEnum(ContentStatus), default=ContentStatus.visible)
    rubric = Column(JSON, default=list)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    submissions = relationship("LabSubmission", back_populates="lab")

    def to_dict(self):
        return {
            "id": str(self.id),
            "number": self.number,
            "title": self.title,
            "description": self.description,
            "weekId": str(self.week_id) if self.week_id else None,
            "points": self.points,
            "objectives": self.objectives or [],
            "instructionsFile": self.instructions_file,
            "starterCodeFile": self.starter_code_file,
            "selfCheckFile": self.self_check_file,
            "gradingScript": self.grading_script,
            "submissionType": self.submission_type,
            "acceptedFormats": self.accepted_formats,
            "dueDate": self.due_date.isoformat() if self.due_date else None,
            "status": self.status.value,
            "rubric": self.rubric or [],
        }

class LabSubmission(Base):
    __tablename__ = "lab_submissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    lab_id = Column(UUID(as_uuid=True), ForeignKey("labs.id"), nullable=False)
    student_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    files = Column(JSON, default=list)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    auto_grade_result = Column(JSON, nullable=True)
    final_grade = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)
    graded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    graded_at = Column(DateTime, nullable=True)

    lab = relationship("Lab", back_populates="submissions")

    def to_dict(self):
        return {
            "id": str(self.id),
            "labId": str(self.lab_id),
            "studentId": str(self.student_id),
            "files": self.files or [],
            "submittedAt": self.submitted_at.isoformat(),
            "autoGradeResult": self.auto_grade_result,
            "finalGrade": self.final_grade,
            "feedback": self.feedback,
            "gradedBy": str(self.graded_by) if self.graded_by else None,
            "gradedAt": self.graded_at.isoformat() if self.graded_at else None,
        }

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    week_id = Column(UUID(as_uuid=True), ForeignKey("weeks.id"), nullable=True)
    due_date = Column(DateTime, nullable=True)
    points = Column(Integer, default=10)
    status = Column(SQLEnum(ContentStatus), default=ContentStatus.visible)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Submission(Base):
    __tablename__ = "submissions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    assignment_id = Column(UUID(as_uuid=True), ForeignKey("assignments.id"), nullable=False)
    student_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    grade = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)
    graded_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    graded_at = Column(DateTime, nullable=True)
