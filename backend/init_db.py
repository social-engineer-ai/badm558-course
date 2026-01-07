"""Initialize database with default admin user and sample data."""
import sys
sys.path.insert(0, '.')

from app.database import SessionLocal, engine, Base
from app.models import User, Week, Lab, CourseSettings, LeaderboardSettings
from app.models.user import UserRole
from app.models.content import ContentStatus
from app.services.auth import get_password_hash
from datetime import datetime, timedelta

def init_db():
    # Create tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Check if admin exists
        admin = db.query(User).filter(User.role == UserRole.admin).first()
        if not admin:
            # Create admin user
            admin = User(
                student_id="ADMIN-001",
                email="admin@course.local",
                password_hash=get_password_hash("admin123"),
                role=UserRole.admin,
                display_name="Administrator",
            )
            db.add(admin)
            print("Created admin user: ADMIN-001 / admin123")

            # Create a sample teacher
            teacher = User(
                student_id="TEACH-001",
                email="teacher@course.local",
                password_hash=get_password_hash("teacher123"),
                role=UserRole.teacher,
                display_name="Instructor",
            )
            db.add(teacher)
            print("Created teacher user: TEACH-001 / teacher123")

            # Create a sample TA
            ta = User(
                student_id="TA-001",
                email="ta@course.local",
                password_hash=get_password_hash("ta123"),
                role=UserRole.ta,
                display_name="Teaching Assistant",
            )
            db.add(ta)
            print("Created TA user: TA-001 / ta123")

            # Create sample students
            for i in range(1, 6):
                student = User(
                    student_id=f"STU-{str(i).zfill(5)}",
                    email=f"student{i}@course.local",
                    password_hash=get_password_hash(f"student{i}"),
                    role=UserRole.student,
                    display_name=f"Student {i}",
                )
                db.add(student)
            print("Created 5 sample students: STU-00001 to STU-00005")

            db.commit()

        # Check if weeks exist
        if db.query(Week).count() == 0:
            weeks_data = [
                {"number": 1, "title": "Course Introduction & Cloud Fundamentals", "description": "Overview of big data infrastructure and cloud computing basics"},
                {"number": 2, "title": "AWS Basics & S3", "description": "Introduction to AWS services and S3 storage"},
                {"number": 3, "title": "Data Lake Architecture", "description": "Designing and implementing data lakes"},
                {"number": 4, "title": "AWS Glue & Data Catalog", "description": "ETL processing with Glue and data cataloging"},
                {"number": 5, "title": "Athena & SQL Analytics", "description": "Querying data lakes with Athena"},
                {"number": 6, "title": "Data Quality & Cleaning", "description": "Ensuring data quality in pipelines"},
                {"number": 7, "title": "ETL Best Practices", "description": "Building robust ETL pipelines"},
                {"number": 8, "title": "Streaming Data", "description": "Real-time data processing"},
                {"number": 9, "title": "Data Warehousing", "description": "Modern data warehouse concepts"},
                {"number": 10, "title": "Orchestration & Scheduling", "description": "Workflow automation with Step Functions"},
                {"number": 11, "title": "Monitoring & Observability", "description": "Monitoring data pipelines"},
                {"number": 12, "title": "Cost Optimization", "description": "Managing cloud costs"},
                {"number": 13, "title": "Security & Compliance", "description": "Data security best practices"},
                {"number": 14, "title": "Advanced Topics", "description": "Advanced data engineering patterns"},
                {"number": 15, "title": "Project Work", "description": "Final project development"},
                {"number": 16, "title": "Presentations", "description": "Final project presentations"},
            ]

            start_date = datetime(2026, 1, 13)  # Spring semester start
            for w in weeks_data:
                week = Week(
                    number=w["number"],
                    title=w["title"],
                    description=w["description"],
                    learning_goals=[f"Understand {w['title'].lower()}", "Apply concepts in hands-on lab"],
                    start_date=start_date + timedelta(weeks=w["number"]-1),
                    due_date=start_date + timedelta(weeks=w["number"]-1, days=6),
                    status=ContentStatus.visible,
                )
                db.add(week)
            db.commit()
            print("Created 16 weeks of content")

        # Check if labs exist
        if db.query(Lab).count() == 0:
            labs_data = [
                {"number": 1, "title": "Building a Data Lake", "points": 30, "objectives": ["Create S3 bucket with zone structure", "Configure Glue crawler", "Query data with Athena"]},
                {"number": 2, "title": "ETL Pipeline", "points": 30, "objectives": ["Build Glue ETL job", "Transform raw data", "Validate output"]},
                {"number": 3, "title": "SQL Analytics", "points": 30, "objectives": ["Write complex Athena queries", "Create views", "Optimize performance"]},
                {"number": 4, "title": "Streaming Data", "points": 30, "objectives": ["Set up Kinesis stream", "Process real-time data", "Handle late arrivals"]},
                {"number": 5, "title": "Orchestration", "points": 30, "objectives": ["Create Step Functions workflow", "Handle errors", "Monitor execution"]},
                {"number": 6, "title": "Advanced Pipeline", "points": 30, "objectives": ["Build end-to-end pipeline", "Implement monitoring", "Document architecture"]},
            ]

            for l in labs_data:
                lab = Lab(
                    number=l["number"],
                    title=l["title"],
                    description=f"Lab {l['number']}: {l['title']}",
                    points=l["points"],
                    objectives=l["objectives"],
                    rubric=[{"criterion": obj, "points": l["points"] // len(l["objectives"])} for obj in l["objectives"]],
                    due_date=datetime(2026, 1, 13) + timedelta(weeks=l["number"]*2),
                    status=ContentStatus.visible,
                )
                db.add(lab)
            db.commit()
            print("Created 6 labs")

        # Create default settings
        if db.query(CourseSettings).count() == 0:
            settings = CourseSettings(
                course_id="badm558",
                settings={
                    "features": {
                        "leaderboard": {"enabled": True, "visibility": "opt-in"},
                        "labs": {"enabled": True, "hasStarterCode": True, "hasSelfCheck": True, "hasAutoGrading": True},
                        "awsIntegration": {"enabled": True, "showResourceStatus": True, "showBudget": True, "showCleanupScore": True},
                        "stakeholderSim": {"enabled": True, "link": "https://practice.jobmatch.app", "openIn": "new_tab"},
                        "caseStudy": {"name": "JobMatch", "businessSite": "https://jobmatch.app", "description": "A struggling job platform..."},
                    }
                }
            )
            db.add(settings)
            db.commit()
            print("Created course settings")

        if db.query(LeaderboardSettings).count() == 0:
            lb_settings = LeaderboardSettings(
                course_id="badm558",
                enabled=True,
                categories=[
                    {"name": "Lab Scores", "weight": 0.3},
                    {"name": "Pipeline Performance", "weight": 0.3},
                    {"name": "Cleanup Discipline", "weight": 0.2},
                    {"name": "Presentations", "weight": 0.2},
                ],
                visibility_mode="opt-in",
            )
            db.add(lb_settings)
            db.commit()
            print("Created leaderboard settings")

        print("\nDatabase initialization complete!")
        print("\nDefault credentials:")
        print("  Admin: ADMIN-001 / admin123")
        print("  Teacher: TEACH-001 / teacher123")
        print("  TA: TA-001 / ta123")
        print("  Students: STU-00001 to STU-00005 / student1 to student5")

    finally:
        db.close()

if __name__ == "__main__":
    init_db()
