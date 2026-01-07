// User types
export type UserRole = 'admin' | 'teacher' | 'ta' | 'student';

export interface User {
  id: string;
  studentId: string;
  displayName: string;
  email: string;
  role: UserRole;
  awsUsername?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

// Course types
export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  semester: string;
  settings: CourseSettings;
}

export interface CourseSettings {
  features: {
    leaderboard: LeaderboardSettings;
    labs: LabSettings;
    awsIntegration: AWSIntegrationSettings;
    stakeholderSim: StakeholderSimSettings;
    caseStudy: CaseStudySettings;
  };
}

export interface LeaderboardSettings {
  enabled: boolean;
  categories: { name: string; weight: number }[];
  visibility: 'opt-in' | 'opt-out' | 'public';
}

export interface LabSettings {
  enabled: boolean;
  submissionTypes: ('file' | 'link' | 'screenshot')[];
  hasStarterCode: boolean;
  hasSelfCheck: boolean;
  hasAutoGrading: boolean;
}

export interface AWSIntegrationSettings {
  enabled: boolean;
  showResourceStatus: boolean;
  showBudget: boolean;
  showCleanupScore: boolean;
}

export interface StakeholderSimSettings {
  enabled: boolean;
  link: string;
  openIn: 'new_tab' | 'iframe';
}

export interface CaseStudySettings {
  name: string;
  businessSite: string;
  description: string;
}

// Content types
export type ContentStatus = 'visible' | 'hidden' | 'draft';

export interface Week {
  id: string;
  number: number;
  title: string;
  description: string;
  learningGoals: string[];
  startDate: string;
  dueDate: string;
  status: ContentStatus;
  materials: Material[];
}

export interface Material {
  id: string;
  type: 'video' | 'reading' | 'slides' | 'resource';
  title: string;
  url: string;
  description?: string;
  status: ContentStatus;
  order: number;
}

// Lab types
export interface Lab {
  id: string;
  number: number;
  title: string;
  description: string;
  weekId: string;
  points: number;
  objectives: string[];
  instructionsFile: string;
  starterCodeFile?: string;
  selfCheckFile?: string;
  gradingScript?: string;
  submissionType: 'file' | 'link' | 'screenshot';
  acceptedFormats?: string[];
  dueDate: string;
  status: ContentStatus;
  rubric: RubricItem[];
}

export interface RubricItem {
  criterion: string;
  points: number;
  description?: string;
}

export interface LabSubmission {
  id: string;
  labId: string;
  studentId: string;
  files: { name: string; url: string }[];
  submittedAt: string;
  autoGradeResult?: {
    score: number;
    feedback: string;
    details: { criterion: string; score: number; feedback: string }[];
  };
  finalGrade?: number;
  gradedBy?: string;
  gradedAt?: string;
  feedback?: string;
}

// Assignment types
export interface Assignment {
  id: string;
  title: string;
  description: string;
  weekId?: string;
  dueDate: string;
  points: number;
  status: ContentStatus;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  content: string;
  submittedAt: string;
  grade?: number;
  gradedBy?: string;
  gradedAt?: string;
  feedback?: string;
}

// AWS Status types
export interface AWSStatus {
  studentId: string;
  resources: {
    s3Buckets: { name: string; size?: number }[];
    glueCrawlers: number;
    glueJobs: number;
    athenaQueries: number;
  };
  budgetUsed: number;
  budgetLimit: number;
  cleanupScore: number;
  cleanupIssues: string[];
  lastChecked: string;
}

// Leaderboard types
export interface LeaderboardEntry {
  studentId: string;
  displayName: string;
  visibleName: boolean;
  category: string;
  score: number;
  rank: number;
  updatedAt: string;
}

// Grade types
export interface Grade {
  id: string;
  studentId: string;
  itemType: 'lab' | 'assignment' | 'quiz';
  itemId: string;
  itemTitle: string;
  score: number;
  maxScore: number;
  gradedBy: string;
  gradedAt: string;
  feedback?: string;
}

// Permission types
export interface Permission {
  action: string;
  allowed: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: [
    'create_teacher',
    'manage_tas',
    'manage_students',
    'add_content',
    'edit_content',
    'hide_content',
    'delete_content',
    'enable_features',
    'enter_grades',
    'trigger_batch_grading',
    'view_all_aws_status',
    'view_own_aws_status',
    'view_all_grades',
    'view_analytics',
  ],
  teacher: [
    'manage_tas',
    'manage_students',
    'add_content',
    'edit_content',
    'hide_content',
    'delete_content',
    'enable_features',
    'enter_grades',
    'trigger_batch_grading',
    'view_all_aws_status',
    'view_own_aws_status',
    'view_all_grades',
    'view_analytics',
  ],
  ta: [
    'manage_students',
    'add_content',
    'edit_content',
    'hide_content',
    'enter_grades',
    'view_all_aws_status',
    'view_own_aws_status',
    'view_all_grades',
  ],
  student: ['view_own_aws_status', 'view_own_grades', 'submit_work'],
};
