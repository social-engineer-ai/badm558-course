# BADM 558 Big Data Infrastructure
## Teacher & TA Feature Guide

**Version:** 1.0
**Last Updated:** January 2026
**System URL:** http://localhost:3000

---

## Table of Contents
1. [Getting Started](#1-getting-started)
2. [Dashboard Features](#2-dashboard-features)
3. [Content Management](#3-content-management)
4. [Lab Management](#4-lab-management)
5. [Student Management](#5-student-management)
6. [Grading](#6-grading)
7. [Leaderboard](#7-leaderboard)
8. [AWS Integration](#8-aws-integration)
9. [Role Permissions Summary](#9-role-permissions-summary)

---

## 1. Getting Started

### 1.1 Logging In
- Navigate to http://localhost:3000/login
- Use the demo buttons for quick access, or enter credentials manually
- The system automatically redirects you based on your role

### 1.2 Test Accounts
| Role | Student ID | Password |
|------|------------|----------|
| Admin | ADMIN-001 | admin123 |
| Teacher | TEACH-001 | teacher123 |
| TA | TA-001 | ta123 |
| Student | STU-00001 | student123 |

### 1.3 Navigation
After login, you'll see a sidebar with:
- **Dashboard** - Overview of course status
- **Students** - Manage enrolled students
- **Content** - Weekly content and materials
- **Labs** - Lab assignments and grading
- **TAs** - Manage teaching assistants (Teacher only)
- **Batch Grade** - Bulk grading interface
- **Settings** - Course configuration

---

## 2. Dashboard Features

**URL:** `/teacher/dashboard`

### 2.1 Overview Panel
Displays key metrics:
- Total students enrolled
- Active labs
- Pending submissions
- Recent activity

### 2.2 Quick Actions
- Navigate to common tasks
- View recent student submissions
- Check lab deadlines

---

## 3. Content Management

**URL:** `/teacher/content`

### 3.1 Week Overview
View all course weeks with:
- Week number and title
- Status badge (visible/hidden)
- Material count
- Learning goals

### 3.2 Add New Week
1. Click "Add Week" button
2. Fill in:
   - Week number (auto-incremented)
   - Title
   - Description
   - Learning goals (click "Add Goal" for multiple)
3. Click "Add Week" to save

### 3.3 Edit Week
1. Click edit icon on any week
2. Modify title, description, or learning goals
3. Click "Save" to update

### 3.4 Toggle Week Visibility
- Click the eye icon to hide/show a week
- Hidden weeks are not visible to students
- Useful for preparing content in advance

### 3.5 Delete Week (Teacher Only)
- Click trash icon on a week
- Confirm deletion in the dialog
- **Warning:** Deletes all materials in the week

### 3.6 Managing Materials

#### Add Material
1. Expand a week by clicking on it
2. Click "Add Material" button
3. Select content type:
   - **Video (YouTube)** - Paste YouTube URL, preview shown
   - **Slides** - Google Slides or OneDrive embed URL
   - **Notes/Reading** - Enter markdown content
   - **External Reading** - Link to external resource
   - **Quiz** - Quiz placeholder
   - **Business Simulator** - Simulator integration
4. Enter title and type-specific fields
5. Click "Add Material"

#### Content Type Details

| Type | Input Required | Notes |
|------|---------------|-------|
| Video | YouTube URL | Auto-converts to embed, shows preview |
| Slides | Embed URL | Google Slides: Publish to web > Embed |
| Notes | Markdown text | Stored in database |
| Reading | External URL | Opens in new tab |
| Quiz | Title only | Placeholder for quiz system |
| Simulator | Simulator URL | Links to business simulator |

#### Delete Material
- Click trash icon on any material
- Material is immediately removed

---

## 4. Lab Management

**URL:** `/teacher/labs`

### 4.1 Lab List
View all labs with:
- Lab number and title
- Points value
- Status
- Due date

### 4.2 Lab Details
Each lab contains:
- **Objectives** - Learning goals for the lab
- **Instructions** - Step-by-step guide
- **Starter Code** - Downloadable files
- **Rubric** - Grading criteria with points
- **Submissions** - Student submissions

### 4.3 Creating Labs
Labs are typically pre-configured from YAML files:
- `content/labs/lab1.yaml` through `lab6.yaml`
- Contains objectives, rubric, and resources

### 4.4 Viewing Submissions
1. Click on a lab
2. View "Submissions" tab
3. See all student submissions with:
   - Student ID
   - Submission date
   - Files submitted
   - Grade (if assigned)

---

## 5. Student Management

**URL:** `/teacher/students`

### 5.1 Student Roster
View all enrolled students:
- Student ID
- Display name
- Role
- AWS username (if configured)

### 5.2 Add Student
1. Click "Add Student"
2. Enter:
   - Student ID (e.g., STU-00006)
   - Display name (optional)
   - Password
   - AWS username (optional)
3. Click "Create"

### 5.3 Edit Student
1. Click edit icon on student row
2. Modify display name or AWS username
3. Save changes

### 5.4 Delete Student (Teacher Only)
- Click trash icon
- Confirm deletion

### 5.5 Bulk Import
1. Click "Bulk Import"
2. Upload CSV with columns:
   - student_id
   - display_name
   - password
3. System creates accounts

---

## 6. Grading

### 6.1 Individual Grading
**URL:** `/teacher/labs/[id]/submissions`

1. Navigate to lab submissions
2. Click on a submission
3. View submitted files
4. Enter grade and feedback
5. Save

### 6.2 Batch Grading
**URL:** `/teacher/batch-grade`

1. Select lab from dropdown
2. View all submissions in table
3. Enter grades for multiple students
4. Click "Save All"

### 6.3 Auto-Grading (If Configured)
Some labs support auto-grading:
1. Click "Run Auto-Grade" on submission
2. System runs grading script
3. Results populate automatically
4. Review and adjust if needed

---

## 7. Leaderboard

**URL:** `/teacher/settings` (to configure)

### 7.1 Leaderboard Configuration
- Enable/disable leaderboard
- Set visibility mode (opt-in, opt-out, public)
- Configure categories and weights

### 7.2 Leaderboard Categories
| Category | Description |
|----------|-------------|
| Lab Scores | Average lab grades |
| Pipeline Performance | ETL performance metrics |
| Cleanup Discipline | AWS resource cleanup score |
| Presentations | Stakeholder presentation scores |

---

## 8. AWS Integration

### 8.1 AWS Status Display
**URL:** `/teacher/aws-overview`

View all students' AWS resources:
- S3 buckets
- Glue crawlers and jobs
- Athena queries
- Budget usage

### 8.2 Resource Monitoring
- Green: Within budget, clean
- Yellow: Approaching limits
- Red: Over budget or cleanup needed

### 8.3 Budget Alerts
System shows warnings when:
- Student exceeds 80% of budget
- Resources left running
- Cleanup score drops

---

## 9. Role Permissions Summary

| Feature | Teacher | TA |
|---------|---------|-----|
| View Dashboard | Yes | Yes |
| View Students | Yes | Yes |
| Add Students | Yes | Yes |
| Delete Students | Yes | No |
| View Content | Yes | Yes |
| Add Week | Yes | Yes |
| Edit Week | Yes | Yes |
| **Delete Week** | Yes | No |
| Add Material | Yes | Yes |
| Delete Material | Yes | Yes |
| Hide/Show Content | Yes | Yes |
| View Labs | Yes | Yes |
| View Submissions | Yes | Yes |
| Grade Submissions | Yes | Yes |
| Run Batch Grade | Yes | Yes |
| Manage TAs | Yes | No |
| Course Settings | Yes | No |
| View AWS Status | Yes | Yes |

---

## Quick Reference

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Esc` | Close modal dialogs |
| `Enter` | Submit forms |

### Content Type URLs

**YouTube Video:**
```
https://www.youtube.com/watch?v=VIDEO_ID
https://youtu.be/VIDEO_ID
```

**Google Slides:**
```
https://docs.google.com/presentation/d/PRESENTATION_ID/embed
```

**Google Drive Files:**
```
https://drive.google.com/file/d/FILE_ID/view
```

---

## Support

For technical issues or feature requests:
- Submit feedback via: http://localhost:3000/feedback
- GitHub: https://github.com/social-engineer-ai/badm558-course
