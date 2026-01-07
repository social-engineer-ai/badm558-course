# PRD: BADM 558 Course Platform

## What To Build

A modular course platform for Big Data Infrastructure students with:
- 4-level role hierarchy (Admin > Teacher > TA > Student)
- Weekly content pages with learning goals, materials, labs
- Lab management with starter code, self-check, auto-grading
- AWS status display (read-only: resources, budget, cleanup score)
- Leaderboard (opt-in visibility)
- Link to StakeholderSim for presentation practice
- FERPA-compliant anonymous student IDs

---

## Four-Level Role Hierarchy

```
ADMIN
  • Manage everything
  • Create/delete Teachers
  • System settings
  • Access all courses
      │
      ▼
TEACHER
  • Manage TAs (add, remove, edit)
  • Manage Students (add, remove, edit)
  • Full content control (add, edit, DELETE)
  • View all grades, analytics
  • Configure course settings (features on/off)
  • Trigger batch grading
  • View all AWS budgets
      │
      ▼
TA
  • Manage Students (add, remove, edit)
  • Add new content (weeks, materials, labs)
  • Edit existing content
  • HIDE content (but NOT delete)
  • Grade assignments/labs
  • View student progress
  • View student AWS status
      │
      ▼
STUDENT
  • View course content
  • Submit labs/assignments
  • View own grades
  • View own AWS status
  • View leaderboard (if enabled)
  • Update own profile
  • Opt-in/out of leaderboard visibility
```

### Permission Matrix

| Action | Admin | Teacher | TA | Student |
|--------|-------|---------|-----|---------|
| Create Teacher | ✅ | ❌ | ❌ | ❌ |
| Manage TAs | ✅ | ✅ | ❌ | ❌ |
| Manage Students | ✅ | ✅ | ✅ | ❌ |
| Add content | ✅ | ✅ | ✅ | ❌ |
| Edit content | ✅ | ✅ | ✅ | ❌ |
| Hide content | ✅ | ✅ | ✅ | ❌ |
| Delete content | ✅ | ✅ | ❌ | ❌ |
| Enable/disable features | ✅ | ✅ | ❌ | ❌ |
| Enter grades | ✅ | ✅ | ✅ | ❌ |
| Trigger batch grading | ✅ | ✅ | ❌ | ❌ |
| View all AWS status | ✅ | ✅ | ✅ | ❌ |
| View own AWS status | ✅ | ✅ | ✅ | ✅ |

---

## Pages Structure

```
Public:
├── / - Course landing (description, syllabus preview)
└── /login - Login page

Student:
├── /dashboard - Progress, AWS status summary, deadlines
├── /syllabus - Week overview with dates
├── /week/:num - Weekly content page
├── /labs - All 6 labs
├── /labs/:num - Individual lab
│   ├── Instructions
│   ├── Starter code download
│   ├── Self-check tool
│   ├── Submission
│   └── Grading status
├── /aws-status - Personal AWS resources, budget, cleanup score
├── /assignments - Other assignments (if any)
├── /leaderboard - Rankings (if enabled)
├── /grades - Personal grades
├── /resources - Course resources, AWS guides
├── /case-study - Link to business site (JobMatch)
└── /practice - Link to StakeholderSim

TA:
├── /ta/dashboard - Overview
├── /ta/students - Student management (add, edit, remove)
├── /ta/content - Content management (add, edit, hide)
├── /ta/labs - Lab submissions overview
├── /ta/grades - Grade entry
└── /ta/aws-status - View all students' AWS status

Teacher:
├── /teacher/dashboard - Full overview
├── /teacher/tas - TA management
├── /teacher/students - Student management
├── /teacher/content - Full content control (including delete)
├── /teacher/settings - Course configuration
├── /teacher/features - Enable/disable features
├── /teacher/batch-grade - Trigger batch grading
├── /teacher/budgets - All students' AWS budgets
└── /teacher/analytics - Class performance

Admin:
├── /admin/dashboard - All courses overview
├── /admin/teachers - Teacher management
├── /admin/courses - Course management
└── /admin/system - System settings
```

---

## Flexible Features (Enable/Disable by Teacher)

```yaml
features:
  leaderboard:
    enabled: true
    categories:
      - name: "Lab Scores"
        weight: 0.3
      - name: "Pipeline Performance"
        weight: 0.3
      - name: "Cleanup Discipline"
        weight: 0.2
      - name: "Presentations"
        weight: 0.2
    visibility: "opt-in"

  labs:
    enabled: true
    submission_types: ["file", "link", "screenshot"]
    has_starter_code: true
    has_self_check: true
    has_auto_grading: true

  aws_integration:
    enabled: true
    show_resource_status: true
    show_budget: true
    show_cleanup_score: true

  stakeholder_sim:
    enabled: true
    link: "https://practice.jobmatch.app"
    open_in: "new_tab"

  case_study:
    name: "JobMatch"
    business_site: "https://jobmatch.app"
    description: "A struggling job platform..."
```

---

## AWS Status Display (Read-Only)

Students see their AWS resource usage:

```
┌─────────────────────────────────────────────────────────────┐
│  Your AWS Resources                                          │
│  ─────────────────────────────────────────────────────────  │
│  S3 Buckets:        2 (jobmatch-raw, jobmatch-cleaned)      │
│  Glue Crawlers:     1                                        │
│  Glue Jobs:         0                                        │
│  Athena Queries:    15 this month                           │
│  ─────────────────────────────────────────────────────────  │
│  Budget:            $4.50 / $10.00  [████████░░] 45%        │
│  Cleanup Score:     85%  ⚠️ 2 resources need cleanup         │
└─────────────────────────────────────────────────────────────┘
```

**How it works:**
- Course site calls existing `aws_resource_checker.py` via API
- Display only - no account management from course site
- Budget warnings shown when > 80%
- Cleanup reminders for unused resources

---

## Lab Content Structure

```yaml
lab: 1
title: "Building a Data Lake"
week: 4
points: 30
status: "visible"

objectives:
  - "Create S3 bucket with zone structure"
  - "Configure Glue crawler"
  - "Query data with Athena"

materials:
  - type: instructions
    file: "lab1_instructions.md"
  - type: starter_code
    file: "lab1_starter.py"
    download: true
  - type: self_check
    file: "lab1_student_check.py"

case_study_context:
  name: "JobMatch"
  data_description: "Job posting and candidate data"

submission:
  type: "file"
  accepted_formats: [".py", ".zip"]

grading:
  auto_grade_script: "lab1_instructor_grade.py"
  rubric:
    - criterion: "S3 bucket structure"
      points: 10
    - criterion: "Glue catalog configuration"
      points: 10
    - criterion: "Athena query execution"
      points: 10
```

---

## Privacy (FERPA Compliance)

Students use anonymous IDs on the platform:

```
COURSE SITE                          INSTRUCTOR'S SECURE FILE (offline)
────────────────────                 ─────────────────────────────────
STU-7X9K2M                     ↔     jsmith3@illinois.edu (John Smith)
STU-2P8N4Q                     ↔     mjones@illinois.edu (Mary Jones)
```

- NO real names stored in database
- NO university emails stored
- Students log in with random ID
- Mapping kept offline by instructor

---

## Database Schema

```sql
-- Users (NO real names or university emails)
users (
  id,
  student_id,              -- Random ID like "STU-7X9K2M"
  display_name,            -- Optional alias, defaults to student_id
  email,                   -- Generated: "stu-7x9k2m@course.local"
  password_hash,
  role: enum('admin', 'teacher', 'ta', 'student'),
  aws_username,            -- For AWS status lookup (optional)
  created_at, updated_at
)

-- Course enrollment
enrollments (
  id, user_id, course_id, role_in_course,
  enrolled_at, status
)

-- Content (weeks, materials)
content (
  id, course_id, type, parent_id,
  title, body, metadata (JSON),
  status: enum('visible', 'hidden', 'draft'),
  created_by, created_at, updated_at
)

-- Labs
labs (
  id, course_id, week_id,
  title, description, points,
  instructions_file, starter_code_file,
  self_check_file, grading_script,
  status, created_by, created_at
)

-- Lab submissions
lab_submissions (
  id, lab_id, student_id,
  files (JSON), submitted_at,
  auto_grade_result (JSON),
  final_grade, graded_by, graded_at
)

-- Assignments (non-lab)
assignments (
  id, course_id, week_id,
  title, description, due_date, points,
  status, created_by, created_at
)

-- Submissions
submissions (
  id, assignment_id, student_id,
  content, submitted_at,
  grade, graded_by, graded_at
)

-- Leaderboard
leaderboard_settings (
  id, course_id, enabled, categories (JSON),
  visibility_mode
)

leaderboard_entries (
  id, course_id, student_id, category,
  score, rank, visible_name: boolean,
  updated_at
)

-- AWS Status Cache
aws_status_cache (
  id, student_id,
  resources (JSON), budget_used, budget_limit,
  cleanup_score, last_checked
)

-- Feature flags
course_settings (
  id, course_id, settings (JSON)
)

-- Audit log
audit_log (
  id, user_id, action, entity_type, entity_id,
  old_value, new_value, timestamp
)
```

---

## Tech Stack

- **Frontend**: Next.js 14 + TypeScript + TailwindCSS
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **Content**: YAML/Markdown files (or database)
- **Auth**: Built-in JWT with role-based permissions
- **AWS Integration**: boto3 (calls existing admin scripts via API)

---

## Content to Import

From `../JobSearch_Data_Generator/badm558/`:
- `labs/lab1_data_lake/` through `labs/lab6_advanced/` - 6 labs
- `BADM_558_Course_Plan_Complete.md` - 16-week curriculum
- `admin/aws_resource_checker.py` - AWS status checking
- `admin/batch_grader.py` - Batch grading
- `shared/grading_utils.py` - Grading utilities

---

## Success Criteria

- [ ] Four roles work with correct permissions
- [ ] TAs can add/edit/hide but NOT delete content
- [ ] Features can be enabled/disabled by Teacher
- [ ] Content is modular (not hardcoded to JobMatch)
- [ ] Lab submission and grading flow works
- [ ] AWS status displays correctly (read-only)
- [ ] Batch grading triggers existing scripts
- [ ] Leaderboard is opt-in for students
- [ ] Students use anonymous IDs (FERPA compliant)
- [ ] Mobile responsive
