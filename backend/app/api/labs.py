from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import os
import uuid
from ..database import get_db
from ..models.user import User, UserRole
from ..models.content import Lab, LabSubmission, ContentStatus
from ..config import get_settings
from .deps import get_current_user, require_ta, require_teacher

router = APIRouter(prefix="/labs", tags=["labs"])
settings = get_settings()

class CreateLabRequest(BaseModel):
    number: int
    title: str
    description: Optional[str] = None
    weekId: Optional[str] = None
    points: int = 30
    objectives: Optional[List[str]] = None
    dueDate: Optional[str] = None

class UpdateLabRequest(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    points: Optional[int] = None
    objectives: Optional[List[str]] = None
    dueDate: Optional[str] = None
    status: Optional[str] = None

class GradeSubmissionRequest(BaseModel):
    grade: float
    feedback: Optional[str] = None

@router.get("")
async def list_labs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Lab).order_by(Lab.number)
    if current_user.role == UserRole.student:
        query = query.filter(Lab.status == ContentStatus.visible)
    labs = query.all()
    return [lab.to_dict() for lab in labs]

@router.get("/{number}")
async def get_lab(number: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lab = db.query(Lab).filter(Lab.number == number).first()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab not found")
    return lab.to_dict()

@router.post("")
async def create_lab(request: CreateLabRequest, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    existing = db.query(Lab).filter(Lab.number == request.number).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Lab number already exists")

    lab = Lab(
        number=request.number,
        title=request.title,
        description=request.description,
        week_id=request.weekId,
        points=request.points,
        objectives=request.objectives or [],
        due_date=datetime.fromisoformat(request.dueDate) if request.dueDate else None,
        created_by=current_user.id,
    )
    db.add(lab)
    db.commit()
    db.refresh(lab)
    return lab.to_dict()

@router.patch("/{number}")
async def update_lab(number: int, request: UpdateLabRequest, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    lab = db.query(Lab).filter(Lab.number == number).first()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab not found")

    if request.title is not None:
        lab.title = request.title
    if request.description is not None:
        lab.description = request.description
    if request.points is not None:
        lab.points = request.points
    if request.objectives is not None:
        lab.objectives = request.objectives
    if request.dueDate is not None:
        lab.due_date = datetime.fromisoformat(request.dueDate)
    if request.status is not None:
        lab.status = ContentStatus(request.status)

    db.commit()
    db.refresh(lab)
    return lab.to_dict()

@router.delete("/{number}")
async def delete_lab(number: int, current_user: User = Depends(require_teacher), db: Session = Depends(get_db)):
    lab = db.query(Lab).filter(Lab.number == number).first()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab not found")
    db.delete(lab)
    db.commit()
    return {"message": "Lab deleted"}

@router.get("/{number}/starter-code")
async def download_starter_code(number: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lab = db.query(Lab).filter(Lab.number == number).first()
    if not lab or not lab.starter_code_file:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Starter code not found")
    return FileResponse(lab.starter_code_file, filename=f"lab{number}_starter.py")

@router.post("/{number}/self-check")
async def run_self_check(number: int, file: UploadFile = File(...), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Placeholder for self-check logic
    return {"passed": True, "feedback": "All checks passed!", "details": []}

@router.post("/{number}/submit")
async def submit_lab(number: int, files: List[UploadFile] = File(...), current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lab = db.query(Lab).filter(Lab.number == number).first()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab not found")

    # Save files
    upload_dir = os.path.join(settings.upload_dir, "submissions", str(current_user.id), str(lab.id))
    os.makedirs(upload_dir, exist_ok=True)

    saved_files = []
    for file in files:
        file_path = os.path.join(upload_dir, f"{uuid.uuid4()}_{file.filename}")
        with open(file_path, "wb") as f:
            f.write(await file.read())
        saved_files.append({"name": file.filename, "url": file_path})

    # Check for existing submission
    existing = db.query(LabSubmission).filter(
        LabSubmission.lab_id == lab.id,
        LabSubmission.student_id == current_user.id
    ).first()

    if existing:
        existing.files = saved_files
        existing.submitted_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        return existing.to_dict()
    else:
        submission = LabSubmission(
            lab_id=lab.id,
            student_id=current_user.id,
            files=saved_files,
        )
        db.add(submission)
        db.commit()
        db.refresh(submission)
        return submission.to_dict()

@router.get("/submissions")
async def get_submissions(
    labNumber: Optional[int] = Query(None),
    studentId: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(LabSubmission)

    if current_user.role == UserRole.student:
        query = query.filter(LabSubmission.student_id == current_user.id)
    elif studentId:
        query = query.filter(LabSubmission.student_id == studentId)

    if labNumber:
        lab = db.query(Lab).filter(Lab.number == labNumber).first()
        if lab:
            query = query.filter(LabSubmission.lab_id == lab.id)

    submissions = query.all()
    result = []
    for sub in submissions:
        data = sub.to_dict()
        data["labNumber"] = sub.lab.number if sub.lab else None
        result.append(data)
    return result

@router.post("/submissions/{submission_id}/grade")
async def grade_submission(submission_id: str, request: GradeSubmissionRequest, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    submission = db.query(LabSubmission).filter(LabSubmission.id == submission_id).first()
    if not submission:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Submission not found")

    submission.final_grade = request.grade
    submission.feedback = request.feedback
    submission.graded_by = current_user.id
    submission.graded_at = datetime.utcnow()

    db.commit()
    db.refresh(submission)
    return submission.to_dict()

@router.post("/{number}/batch-grade")
async def trigger_batch_grading(number: int, current_user: User = Depends(require_teacher), db: Session = Depends(get_db)):
    lab = db.query(Lab).filter(Lab.number == number).first()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lab not found")

    # Get all ungraded submissions
    submissions = db.query(LabSubmission).filter(
        LabSubmission.lab_id == lab.id,
        LabSubmission.final_grade == None
    ).all()

    graded_count = 0
    for sub in submissions:
        # Placeholder: In production, call actual grading script
        sub.final_grade = lab.points * 0.8  # Placeholder score
        sub.auto_grade_result = {"score": sub.final_grade, "feedback": "Auto-graded"}
        sub.graded_by = current_user.id
        sub.graded_at = datetime.utcnow()
        graded_count += 1

    db.commit()
    return {"message": f"Graded {graded_count} submissions", "count": graded_count}
