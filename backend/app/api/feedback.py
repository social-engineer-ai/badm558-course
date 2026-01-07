from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from ..database import get_db
from ..models.feedback import TestFeedback

router = APIRouter(prefix="/feedback", tags=["feedback"])


class IssueItem(BaseModel):
    testCase: str
    description: str
    severity: str


class CreateFeedbackRequest(BaseModel):
    testerName: str
    testerEmail: Optional[str] = None
    section: str
    testsPassed: int
    testsTotal: int
    issues: Optional[List[IssueItem]] = []
    browser: Optional[str] = None
    osInfo: Optional[str] = None
    notes: Optional[str] = None


@router.post("")
async def submit_feedback(request: CreateFeedbackRequest, db: Session = Depends(get_db)):
    """Submit testing feedback - no authentication required"""
    pass_rate = (request.testsPassed / request.testsTotal * 100) if request.testsTotal > 0 else 0

    feedback = TestFeedback(
        tester_name=request.testerName,
        tester_email=request.testerEmail,
        section=request.section,
        tests_passed=request.testsPassed,
        tests_total=request.testsTotal,
        pass_rate=round(pass_rate, 1),
        issues=[issue.dict() for issue in request.issues] if request.issues else [],
        browser=request.browser,
        os_info=request.osInfo,
        notes=request.notes,
    )
    db.add(feedback)
    db.commit()
    db.refresh(feedback)
    return feedback.to_dict()


@router.get("")
async def list_feedback(db: Session = Depends(get_db)):
    """List all feedback submissions"""
    feedbacks = db.query(TestFeedback).order_by(TestFeedback.created_at.desc()).all()
    return [f.to_dict() for f in feedbacks]


@router.get("/summary")
async def feedback_summary(db: Session = Depends(get_db)):
    """Get aggregated feedback summary"""
    feedbacks = db.query(TestFeedback).all()

    section_names = {
        "A": "Authentication",
        "B": "Teacher Content",
        "C": "Lab Management",
        "D": "Student Features",
        "E": "TA Permissions",
        "F": "Admin Features",
    }

    sections = {}
    all_issues = []
    total_passed = 0
    total_tests = 0

    for f in feedbacks:
        section = f.section
        if section not in sections:
            sections[section] = {
                "name": section_names.get(section, section),
                "testsPassed": 0,
                "testsTotal": 0,
                "submissions": [],
            }
        sections[section]["testsPassed"] += f.tests_passed
        sections[section]["testsTotal"] += f.tests_total
        sections[section]["submissions"].append({
            "tester": f.tester_name,
            "passRate": f.pass_rate,
            "submittedAt": f.created_at.isoformat() if f.created_at else None,
        })

        total_passed += f.tests_passed
        total_tests += f.tests_total

        if f.issues:
            for issue in f.issues:
                all_issues.append({
                    **issue,
                    "section": section,
                    "tester": f.tester_name,
                })

    # Calculate pass rates per section
    for section in sections.values():
        if section["testsTotal"] > 0:
            section["passRate"] = round(section["testsPassed"] / section["testsTotal"] * 100, 1)
        else:
            section["passRate"] = 0
        section["submissionsCount"] = len(section["submissions"])

    # Count issues by severity
    issues_by_severity = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for issue in all_issues:
        severity = issue.get("severity", "medium")
        if severity in issues_by_severity:
            issues_by_severity[severity] += 1

    return {
        "sections": sections,
        "overall": {
            "totalPassed": total_passed,
            "totalTests": total_tests,
            "passRate": round(total_passed / total_tests * 100, 1) if total_tests > 0 else 0,
        },
        "issues": all_issues,
        "issuesBySeverity": issues_by_severity,
        "totalSubmissions": len(feedbacks),
    }
