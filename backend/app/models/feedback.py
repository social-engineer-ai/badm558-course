from sqlalchemy import Column, String, Integer, DateTime, Text, Float
from sqlalchemy.dialects.postgresql import UUID, JSON
from datetime import datetime
import uuid
from ..database import Base


class TestFeedback(Base):
    __tablename__ = "test_feedback"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tester_name = Column(String(100), nullable=False)
    tester_email = Column(String(100), nullable=True)
    section = Column(String(10), nullable=False)
    tests_passed = Column(Integer, nullable=False)
    tests_total = Column(Integer, nullable=False)
    pass_rate = Column(Float, nullable=True)
    issues = Column(JSON, default=list)
    browser = Column(String(50), nullable=True)
    os_info = Column(String(50), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": str(self.id),
            "testerName": self.tester_name,
            "testerEmail": self.tester_email,
            "section": self.section,
            "testsPassed": self.tests_passed,
            "testsTotal": self.tests_total,
            "passRate": self.pass_rate,
            "issues": self.issues or [],
            "browser": self.browser,
            "osInfo": self.os_info,
            "notes": self.notes,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }
