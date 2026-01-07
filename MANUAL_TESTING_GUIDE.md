# BADM 558 Big Data Infrastructure
## Manual Testing Guide

**Version:** 1.0
**Last Updated:** January 2026

---

## Testing Overview

This guide is divided into **6 independent test sections** that can be assigned to different testers. Each section takes approximately **15-30 minutes** to complete.

### Test Assignments
| Section | Estimated Time | Suggested Tester |
|---------|---------------|------------------|
| Section A: Authentication | 10 min | Tester 1 |
| Section B: Teacher Dashboard & Content | 25 min | Tester 1 |
| Section C: Lab Management | 20 min | Tester 2 |
| Section D: Student Features | 20 min | Tester 2 |
| Section E: TA Permissions | 15 min | Tester 3 |
| Section F: Admin Features | 15 min | Tester 3 |

### Before Testing
1. Ensure the system is running at http://localhost:3000
2. Clear browser cache/cookies or use incognito mode
3. Have test credentials ready (see Section A)
4. Submit results via the feedback form after each section

---

# SECTION A: Authentication & Login
**Tester:** _______________
**Date:** _______________

## Test Credentials
| Role | Student ID | Password |
|------|------------|----------|
| Admin | ADMIN-001 | admin123 |
| Teacher | TEACH-001 | teacher123 |
| TA | TA-001 | ta123 |
| Student | STU-00001 | student123 |

## Test Cases

### A1: Demo Login Buttons
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Navigate to http://localhost:3000/login | Login page displayed with demo buttons | | |
| 2 | Verify 4 demo buttons visible | Admin, Teacher, TA, Student buttons shown | | |
| 3 | Click "Teacher" button | Loading state shown, then redirected | | |
| 4 | Verify redirected to /teacher/dashboard | Teacher dashboard displayed | | |

### A2: Manual Login
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Navigate to /login | Login form displayed | | |
| 2 | Enter TEACH-001 / teacher123 | Credentials accepted | | |
| 3 | Click Sign In | Redirected to /teacher/dashboard | | |

### A3: Role-Based Redirects
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Login as ADMIN-001 | Redirected to /admin/dashboard | | |
| 2 | Logout, login as TA-001 | Redirected to /ta/dashboard | | |
| 3 | Logout, login as STU-00001 | Redirected to /dashboard | | |

### A4: Invalid Login
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Enter wrong password | Error message displayed | | |
| 2 | Enter non-existent student ID | Error message displayed | | |

### A5: Protected Routes
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Logout and try /teacher/dashboard | Redirected to login | | |
| 2 | As Student, try /teacher/dashboard | Access denied or redirected | | |

**Section A Total: ___/5 tests passed**

---

# SECTION B: Teacher Dashboard & Content
**Tester:** _______________
**Date:** _______________
**Login as:** TEACH-001

## Test Cases

### B1: Dashboard Load
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Navigate to /teacher/dashboard | Dashboard loads without errors | | |
| 2 | Verify sidebar navigation | Shows: Dashboard, Students, Content, Labs, etc. | | |
| 3 | Verify welcome message | Shows teacher name | | |

### B2: Content Management - View Weeks
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Content" in sidebar | Content page loads | | |
| 2 | Verify weeks listed | Week 1, 2, 3 visible with status badges | | |
| 3 | Click week to expand | Week expands showing description and materials | | |

### B3: Content Management - Add Week
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Add Week" button | Modal opens | | |
| 2 | Enter week number: 4 | Field accepts input | | |
| 3 | Enter title: "Test Week" | Field accepts input | | |
| 4 | Enter description | Field accepts input | | |
| 5 | Add learning goal | Goal added to list | | |
| 6 | Click "Add Week" | Modal closes, new week appears | | |

### B4: Content Management - Add Material (Video)
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Expand a week | Materials section visible | | |
| 2 | Click "Add Material" | Modal opens with type selector | | |
| 3 | Select "Video (YouTube)" | Video form fields shown | | |
| 4 | Enter title: "Test Video" | Field accepts input | | |
| 5 | Enter YouTube URL | URL accepted, preview shown | | |
| 6 | Click "Add Material" | Material added to week | | |

### B5: Content Management - Add Material (Notes)
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Add Material" on a week | Modal opens | | |
| 2 | Select "Notes/Reading" | Notes form with textarea shown | | |
| 3 | Enter title and content | Fields accept markdown | | |
| 4 | Click "Add Material" | Notes material added | | |

### B6: Content Management - Toggle Visibility
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Find week with "visible" status | Eye icon visible | | |
| 2 | Click eye icon | Status changes to "hidden" | | |
| 3 | Click again | Status changes back to "visible" | | |

### B7: Content Management - Delete Material
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Find a material in expanded week | Trash icon visible | | |
| 2 | Click trash icon | Material removed | | |

### B8: Content Management - Delete Week
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click trash icon on a week | Confirmation dialog | | |
| 2 | Confirm deletion | Week removed from list | | |

**Section B Total: ___/8 tests passed**

---

# SECTION C: Lab Management
**Tester:** _______________
**Date:** _______________
**Login as:** TEACH-001

## Test Cases

### C1: Labs List
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Labs" in sidebar | Labs page loads | | |
| 2 | Verify labs listed | Lab 1-6 visible (if created) | | |
| 3 | Verify lab details shown | Title, points, status visible | | |

### C2: View Lab Details
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click on a lab | Lab detail expands or page loads | | |
| 2 | Verify objectives shown | List of objectives displayed | | |
| 3 | Verify rubric shown | Grading criteria visible | | |

### C3: Student Management
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Students" in sidebar | Students list loads | | |
| 2 | Verify student list | Shows STU-00001 through STU-00005 | | |
| 3 | Verify student details | Role, display name shown | | |

### C4: Batch Grading Page
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Batch Grade" in sidebar | Batch grading page loads | | |
| 2 | Verify lab selector | Can select which lab to grade | | |
| 3 | Verify submissions list | Shows student submissions | | |

### C5: Settings Page
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Settings" in sidebar | Settings page loads | | |
| 2 | Verify course settings visible | Feature toggles shown | | |

**Section C Total: ___/5 tests passed**

---

# SECTION D: Student Features
**Tester:** _______________
**Date:** _______________
**Login as:** STU-00001

## Test Cases

### D1: Student Dashboard
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Login as STU-00001 | Redirected to /dashboard | | |
| 2 | Verify dashboard loads | Student dashboard shown | | |
| 3 | Verify sidebar navigation | Shows: Dashboard, Syllabus, Labs, etc. | | |

### D2: View Syllabus
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Syllabus" in sidebar | Syllabus page loads | | |
| 2 | Verify weeks displayed | Course weeks with titles shown | | |
| 3 | Verify only visible weeks shown | Hidden weeks not displayed | | |

### D3: View Labs
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Labs" in sidebar | Labs page loads | | |
| 2 | Verify lab cards | Labs with points and status shown | | |
| 3 | Click on a lab | Lab detail page opens | | |

### D4: View Grades
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Grades" in sidebar | Grades page loads | | |
| 2 | Verify grade summary | Shows grades or "No grades yet" | | |

### D5: View Leaderboard
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Leaderboard" in sidebar | Leaderboard page loads | | |
| 2 | Verify rankings displayed | Student rankings shown | | |

### D6: AWS Status (if enabled)
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "AWS Status" in sidebar | AWS status page loads | | |
| 2 | Verify resource display | Shows resources or placeholder | | |

### D7: Student Cannot Access Teacher Pages
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Try /teacher/dashboard URL | Access denied or redirected | | |
| 2 | Try /admin/dashboard URL | Access denied or redirected | | |

**Section D Total: ___/7 tests passed**

---

# SECTION E: TA Permissions
**Tester:** _______________
**Date:** _______________
**Login as:** TA-001

## Test Cases

### E1: TA Can View (Should Pass)
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | View /ta/dashboard | Dashboard loads | | |
| 2 | View Students list | Students displayed | | |
| 3 | View Content | Content pages load | | |
| 4 | View Labs | Labs displayed | | |

### E2: TA Can Add Content (Should Pass)
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Go to Content page | Page loads | | |
| 2 | Click "Add Week" | Modal opens | | |
| 3 | Add a new week | Week created successfully | | |
| 4 | Add material to week | Material added | | |

### E3: TA Can Hide But Not Delete Content
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Toggle week visibility | Status changes | | |
| 2 | Try to delete week | Should be blocked or hidden | | |

### E4: TA Can Grade
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Go to Submissions | Submissions list loads | | |
| 2 | Enter grade for submission | Grade saved | | |

### E5: TA Cannot Access Admin
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Check sidebar | "Admin" not visible | | |
| 2 | Try /admin/dashboard URL | Access denied or redirected | | |

**Section E Total: ___/5 tests passed**

---

# SECTION F: Admin Features
**Tester:** _______________
**Date:** _______________
**Login as:** ADMIN-001

## Test Cases

### F1: Admin Dashboard
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Login as ADMIN-001 | Redirected to /admin/dashboard | | |
| 2 | Verify admin sidebar | Shows: Dashboard, Courses, Teachers, System | | |

### F2: Manage Courses
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Courses" in sidebar | Courses page loads | | |
| 2 | Verify course list | BADM 558 shown | | |

### F3: Manage Teachers
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Click "Teachers" in sidebar | Teachers page loads | | |
| 2 | Verify teacher list | TEACH-001 shown | | |
| 3 | Add new teacher | Teacher created | | |

### F4: Admin Can Access Everything
| Step | Action | Expected Result | Pass/Fail | Notes |
|------|--------|-----------------|-----------|-------|
| 1 | Try /teacher/dashboard | Access granted | | |
| 2 | Try /ta/dashboard | Access granted | | |

**Section F Total: ___/4 tests passed**

---

# Test Results Summary

| Section | Tests Passed | Total Tests | Pass Rate |
|---------|-------------|-------------|-----------|
| A: Authentication | | 5 | |
| B: Teacher Content | | 8 | |
| C: Lab Management | | 5 | |
| D: Student Features | | 7 | |
| E: TA Permissions | | 5 | |
| F: Admin Features | | 4 | |
| **TOTAL** | | **34** | |

## Issues Found

| Issue # | Section | Test Case | Description | Severity |
|---------|---------|-----------|-------------|----------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

**Severity Levels:**
- **Critical** - System crash, data loss, security issue
- **High** - Feature broken, blocking workflow
- **Medium** - Feature partially works, workaround exists
- **Low** - Cosmetic, minor UX issue

---

## Submit Results

After completing your assigned section(s), submit results via:

**Web Form (Recommended)**
http://localhost:3000/feedback

---
