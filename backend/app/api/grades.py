from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import Optional
import io
import csv
from ..database import get_db
from ..models.user import User, UserRole
from ..models.content import Lab, LabSubmission, Assignment, Submission
from .deps import get_current_user, require_ta

router = APIRouter(prefix="/grades", tags=["grades"])

@router.get("/me")
async def get_my_grades(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    grades = []

    # Lab grades
    lab_submissions = db.query(LabSubmission).filter(
        LabSubmission.student_id == current_user.id,
        LabSubmission.final_grade != None
    ).all()

    for sub in lab_submissions:
        lab = db.query(Lab).filter(Lab.id == sub.lab_id).first()
        grades.append({
            "id": str(sub.id),
            "studentId": str(current_user.id),
            "itemType": "lab",
            "itemId": str(sub.lab_id),
            "itemTitle": f"Lab {lab.number}: {lab.title}" if lab else "Lab",
            "score": sub.final_grade,
            "maxScore": lab.points if lab else 30,
            "gradedBy": str(sub.graded_by) if sub.graded_by else None,
            "gradedAt": sub.graded_at.isoformat() if sub.graded_at else None,
            "feedback": sub.feedback,
        })

    # Assignment grades
    submissions = db.query(Submission).filter(
        Submission.student_id == current_user.id,
        Submission.grade != None
    ).all()

    for sub in submissions:
        assignment = db.query(Assignment).filter(Assignment.id == sub.assignment_id).first()
        grades.append({
            "id": str(sub.id),
            "studentId": str(current_user.id),
            "itemType": "assignment",
            "itemId": str(sub.assignment_id),
            "itemTitle": assignment.title if assignment else "Assignment",
            "score": sub.grade,
            "maxScore": assignment.points if assignment else 10,
            "gradedBy": str(sub.graded_by) if sub.graded_by else None,
            "gradedAt": sub.graded_at.isoformat() if sub.graded_at else None,
            "feedback": sub.feedback,
        })

    return grades

@router.get("/{student_id}")
async def get_student_grades(student_id: str, current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    grades = []

    lab_submissions = db.query(LabSubmission).filter(
        LabSubmission.student_id == student_id,
        LabSubmission.final_grade != None
    ).all()

    for sub in lab_submissions:
        lab = db.query(Lab).filter(Lab.id == sub.lab_id).first()
        grades.append({
            "id": str(sub.id),
            "studentId": student_id,
            "itemType": "lab",
            "itemId": str(sub.lab_id),
            "itemTitle": f"Lab {lab.number}: {lab.title}" if lab else "Lab",
            "score": sub.final_grade,
            "maxScore": lab.points if lab else 30,
            "gradedAt": sub.graded_at.isoformat() if sub.graded_at else None,
            "feedback": sub.feedback,
        })

    return grades

@router.get("")
async def get_all_grades(current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    grades = []

    lab_submissions = db.query(LabSubmission).filter(LabSubmission.final_grade != None).all()

    for sub in lab_submissions:
        lab = db.query(Lab).filter(Lab.id == sub.lab_id).first()
        grades.append({
            "id": str(sub.id),
            "studentId": str(sub.student_id),
            "itemType": "lab",
            "itemId": str(sub.lab_id),
            "itemTitle": f"Lab {lab.number}: {lab.title}" if lab else "Lab",
            "score": sub.final_grade,
            "maxScore": lab.points if lab else 30,
            "gradedAt": sub.graded_at.isoformat() if sub.graded_at else None,
        })

    return grades

@router.get("/export")
async def export_grades(format: str = Query("csv"), current_user: User = Depends(require_ta), db: Session = Depends(get_db)):
    grades = []

    lab_submissions = db.query(LabSubmission).filter(LabSubmission.final_grade != None).all()
    for sub in lab_submissions:
        lab = db.query(Lab).filter(Lab.id == sub.lab_id).first()
        user = db.query(User).filter(User.id == sub.student_id).first()
        grades.append({
            "student_id": user.student_id if user else str(sub.student_id),
            "item": f"Lab {lab.number}" if lab else "Lab",
            "score": sub.final_grade,
            "max_score": lab.points if lab else 30,
            "graded_at": sub.graded_at.isoformat() if sub.graded_at else "",
        })

    if format == "csv":
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=["student_id", "item", "score", "max_score", "graded_at"])
        writer.writeheader()
        writer.writerows(grades)
        output.seek(0)
        return StreamingResponse(
            io.BytesIO(output.getvalue().encode()),
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=grades.csv"}
        )

    return grades
