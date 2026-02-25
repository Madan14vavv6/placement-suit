export type JobStatus = 'Saved' | 'Applied' | 'Interview Scheduled' | 'Interview Completed' | 'Offer' | 'Rejected';

// ============================================
// UNIFIED DATA MODEL
// ============================================

export interface PlacementSuitData {
  preferences: Preferences;
  resumeData: ResumeData;
  jobMatches: JobMatch[];
  applications: Application[];
  jdAnalyses: JDAnalysis[];
  placementScore: PlacementScore;
  lastActivity: LastActivity;
  notifications: Notification[];
}

// 1. preferences
export interface Preferences {
  roleKeywords: string[];
  locations: string[];
  modes: ('Remote' | 'Hybrid' | 'Onsite')[];
  experienceLevel: string;
  minMatchScore: number;
  email?: string;
  name?: string;
}

// 2. resumeData
export interface ResumeData {
  personal: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    linkedIn?: string;
    github?: string;
    portfolio?: string;
  };
  summary: string;
  targetRole?: string;
  education: EducationEntry[];
  projects: ProjectEntry[];
  skills: {
    technical: string[];
    soft: string[];
    tools: string[];
  };
  languages: string[];
  achievements: string[];
  rawTextFromPdf?: string;
}

export interface EducationEntry {
  id: string;
  level: '10th' | '12th' | 'UG' | 'PG';
  institution: string;
  board: string;
  yearOfCompletion: string;
  percentage?: string;
  cgpa?: string;
}

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  duration: string;
  link?: string;
}

// 3. jobMatches
export interface JobMatch {
  id: string;
  title: string;
  company: string;
  location: string;
  mode: 'Remote' | 'Hybrid' | 'Onsite';
  experience: string;
  salaryRange: string;
  description: string;
  requirements: string[];
  source: string;
  postedDaysAgo: number;
  matchScore: number;
  applyLink?: string;
  isSaved: boolean;
}

// 4. applications
export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  appliedDate: string;
  status: JobStatus;
  notes?: string;
  interviewDate?: string;
  offerDetails?: {
    ctc: string;
    joiningDate: string;
    benefits: string[];
  };
}

// 5. jdAnalyses
export interface JDAnalysis {
  id: string;
  jobDescription: string;
  analyzedAt: string;
  matchScore: number;
  skillGaps: SkillGap[];
  recommendations: string[];
}

export interface SkillGap {
  skill: string;
  required: boolean;
  possessed: boolean;
}

// 6. placementScore (single metric 0-100)
export interface PlacementScore {
  overall: number;
  breakdown: {
    jobMatchQuality: number;      // 30%
    jdSkillAlignment: number;     // 25%
    resumeAtsAlignment: number;   // 25%
    applicationProgress: number;  // 10%
    practiceCompletion: number;   // 10%
  };
  lastUpdated: string;
}

// Legacy export for backward compatibility
export type ReadinessScore = PlacementScore;

// 7. lastActivity
export interface LastActivity {
  page: string;
  timestamp: string;
  action?: string;
}

// 8. notifications
export type NotificationType = 
  | 'high_match_job' 
  | 'low_resume_score' 
  | 'jd_no_alignment' 
  | 'interview_reminder' 
  | 'inactivity_nudge';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionLink?: string;
  actionLabel?: string;
}

// Legacy exports for backward compatibility
export interface Job extends JobMatch {}
export interface JobPreferences extends Preferences {}
export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  preferences: Preferences;
  readinessScore: number;
  skills: {
    name: string;
    score: number;
  }[];
}
export interface Assessment {
  id: string;
  title: string;
  type: 'dsa' | 'system-design' | 'communication' | 'aptitude';
  date: string;
  time: string;
  status: 'upcoming' | 'completed' | 'missed';
  score?: number;
}
