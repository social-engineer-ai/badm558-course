# BADM 558 Course Platform

A modular course platform for the Big Data Infrastructure course.

## Overview

This is a **course website** for BADM 558 students - their home base for the Infrastructure course. It features:

- 4-level role hierarchy (Admin > Teacher > TA > Student)
- Modular content (JobMatch is a pluggable case study, not hardcoded)
- Flexible features (leaderboard, labs, assignments can be enabled/disabled)
- AWS status display (read-only, shows student resources and budget)
- Lab management with auto-grading integration
- FERPA-compliant (students use anonymous IDs)

## Tech Stack

- **Frontend**: Next.js 14 + TypeScript + TailwindCSS
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **Auth**: Built-in with role-based permissions
- **AWS Integration**: boto3 (calls existing admin scripts)

## Content Source

Import course content from: `../JobSearch_Data_Generator/badm558/`
- `labs/lab1_data_lake/` through `labs/lab6_advanced/` - 6 labs
- `BADM_558_Course_Plan_Complete.md` - 16-week curriculum
- `admin/*.py` - Grading scripts (called via API)

## Design Specs

```
Colors:
- Primary: #2563eb (blue-600)
- Secondary: #7c3aed (violet-600)
- Accent: #0891b2 (cyan-600)
- Success: #16a34a, Warning: #ca8a04, Error: #dc2626
- Background: slate-50, Text: slate-900

Typography:
- Font: Inter (Google Fonts)
- Headings: bold, sizes 3xl/2xl/xl/lg
- Body: regular, base size

Border radius: rounded-lg (8px) for cards, rounded-md for buttons
```

## Getting Started

See `PRD.md` for full requirements.

```bash
# Install dependencies (after structure is created)
npm install        # Frontend
pip install -r requirements.txt  # Backend

# Run development
npm run dev        # Frontend on :3000
uvicorn main:app   # Backend on :8000
```
