import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type {
  PlacementSuitData,
  Preferences,
  JobMatch,
  JobStatus,
  Application,
  JDAnalysis,
  ResumeData,
  PlacementScore,
  LastActivity,
  Notification
} from '../types';

// ============================================
// UNIFIED DATA MODEL CONTEXT
// ============================================

interface AppContextType {
  // Unified data
  data: PlacementSuitData;
  
  // 1. preferences actions
  setPreferences: (prefs: Preferences) => void;
  
  // 2. resumeData actions
  setResumeData: (resume: ResumeData) => void;
  updateResumeField: <K extends keyof ResumeData>(field: K, value: ResumeData[K]) => void;
  
  // 3. jobMatches actions
  jobMatches: JobMatch[];
  toggleSavedJob: (jobId: string) => void;
  updateJobMatchScore: (jobId: string, score: number) => void;
  
  // 4. applications actions
  addApplication: (application: Omit<Application, 'id'>) => void;
  updateApplicationStatus: (appId: string, status: JobStatus) => void;
  removeApplication: (appId: string) => void;
  
  // 5. jdAnalyses actions
  addJDAnalysis: (analysis: Omit<JDAnalysis, 'id' | 'analyzedAt'>) => void;
  removeJDAnalysis: (id: string) => void;
  
  // 6. placementScore actions
  updatePlacementScore: (score: Partial<PlacementScore>) => void;
  calculatePlacementScore: () => PlacementScore;
  
  // 8. notifications actions
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  checkAndGenerateNotifications: () => void;
  
  // 7. lastActivity actions
  recordActivity: (page: string, action?: string) => void;
  
  // Helpers
  getJobById: (id: string) => JobMatch | undefined;
  isJobSaved: (jobId: string) => boolean;
  getApplicationByJobId: (jobId: string) => Application | undefined;
  
  // Pipeline helpers
  advanceApplicationStage: (appId: string) => void;
  getPipelineStats: () => { stage: JobStatus; count: number }[];
}

const STORAGE_KEY = 'placementSuitData';

// Default/initial data
const defaultData: PlacementSuitData = {
  preferences: {
    roleKeywords: ['React', 'Frontend', 'TypeScript'],
    locations: ['Bangalore', 'Remote'],
    modes: ['Remote', 'Hybrid'],
    experienceLevel: '1-3',
    minMatchScore: 70,
  },
  resumeData: {
    personal: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
    },
    summary: '',
    education: [],
    projects: [],
    skills: { technical: [], soft: [], tools: [] },
    languages: [],
    achievements: [],
  },
  jobMatches: [
    {
      id: '1',
      title: 'Frontend Developer',
      company: 'TechCorp',
      location: 'Bangalore',
      mode: 'Hybrid',
      experience: '1-3',
      salaryRange: '8-12 LPA',
      description: 'Looking for a skilled React developer with TypeScript experience.',
      requirements: ['React', 'TypeScript', 'Tailwind CSS', '3+ years experience'],
      source: 'LinkedIn',
      postedDaysAgo: 2,
      matchScore: 85,
      applyLink: 'https://www.linkedin.com/jobs/search/?keywords=Frontend%20Developer%20TechCorp%20Bangalore',
      isSaved: false,
    },
    {
      id: '2',
      title: 'Full Stack Engineer',
      company: 'StartupXYZ',
      location: 'Remote',
      mode: 'Remote',
      experience: '0-1',
      salaryRange: '6-10 LPA',
      description: 'Join our fast-growing startup as a full stack developer.',
      requirements: ['Node.js', 'React', 'MongoDB', 'AWS'],
      source: 'Naukri',
      postedDaysAgo: 1,
      matchScore: 72,
      applyLink: 'https://www.naukri.com/full-stack-engineer-jobs',
      isSaved: false,
    },
    {
      id: '3',
      title: 'Software Engineer',
      company: 'BigTech',
      location: 'Hyderabad',
      mode: 'Onsite',
      experience: 'Fresher',
      salaryRange: '5-8 LPA',
      description: 'Great opportunity for fresh graduates to start their career.',
      requirements: ['Java', 'Data Structures', 'Problem Solving'],
      source: 'Indeed',
      postedDaysAgo: 3,
      matchScore: 90,
      applyLink: 'https://in.indeed.com/jobs?q=Software+Engineer+Hyderabad&l=Hyderabad%2C+Telangana',
      isSaved: false,
    },
    {
      id: '4',
      title: 'React Developer',
      company: 'InnovateSoft',
      location: 'Pune',
      mode: 'Hybrid',
      experience: '1-3',
      salaryRange: '7-11 LPA',
      description: 'Work on cutting-edge React applications.',
      requirements: ['React', 'Redux', 'JavaScript', 'CSS'],
      source: 'LinkedIn',
      postedDaysAgo: 5,
      matchScore: 78,
      applyLink: 'https://www.linkedin.com/jobs/search/?keywords=React%20Developer%20Pune',
      isSaved: false,
    },
    {
      id: '5',
      title: 'Junior Developer',
      company: 'CodeBase',
      location: 'Delhi NCR',
      mode: 'Onsite',
      experience: 'Fresher',
      salaryRange: '4-6 LPA',
      description: 'Entry-level position for enthusiastic developers.',
      requirements: ['HTML', 'CSS', 'JavaScript', 'Basic React'],
      source: 'Naukri',
      postedDaysAgo: 7,
      matchScore: 65,
      applyLink: 'https://www.naukri.com/junior-developer-jobs-in-delhi-ncr',
      isSaved: false,
    },
  ],
  applications: [],
  jdAnalyses: [],
  placementScore: {
    overall: 65,
    breakdown: {
      jobMatchQuality: 70,      // 30%
      jdSkillAlignment: 60,     // 25%
      resumeAtsAlignment: 75,   // 25%
      applicationProgress: 50,  // 10%
      practiceCompletion: 40,   // 10%
    },
    lastUpdated: new Date().toISOString(),
  },
  lastActivity: {
    page: '/dashboard',
    timestamp: new Date().toISOString(),
  },
  notifications: [],
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function JobProvider({ children }: { children: ReactNode }) {
  // Load from localStorage or use default
  const [data, setData] = useState<PlacementSuitData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...defaultData, ...JSON.parse(saved) };
    }
    return defaultData;
  });



  // 1. preferences actions
  const setPreferences = useCallback((prefs: Preferences) => {
    setData(prev => {
      const newData = { ...prev, preferences: prefs };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  // 2. resumeData actions
  const setResumeData = useCallback((resume: ResumeData) => {
    setData(prev => {
      const newData = { ...prev, resumeData: resume };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const updateResumeField = useCallback(<K extends keyof ResumeData>(field: K, value: ResumeData[K]) => {
    setData(prev => {
      const newData = { ...prev, resumeData: { ...prev.resumeData, [field]: value } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  // 3. jobMatches actions
  const toggleSavedJob = useCallback((jobId: string) => {
    setData(prev => {
      const newJobMatches = prev.jobMatches.map(job =>
        job.id === jobId ? { ...job, isSaved: !job.isSaved } : job
      );
      const newData = { ...prev, jobMatches: newJobMatches };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const updateJobMatchScore = useCallback((jobId: string, score: number) => {
    setData(prev => {
      const newJobMatches = prev.jobMatches.map(job =>
        job.id === jobId ? { ...job, matchScore: score } : job
      );
      const newData = { ...prev, jobMatches: newJobMatches };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  // 4. applications actions
  const addApplication = useCallback((application: Omit<Application, 'id'>) => {
    setData(prev => {
      const newApp = { ...application, id: Date.now().toString() };
      const newData = { ...prev, applications: [...prev.applications, newApp] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const updateApplicationStatus = useCallback((appId: string, status: JobStatus) => {
    setData(prev => {
      const newApplications = prev.applications.map(app =>
        app.id === appId ? { ...app, status } : app
      );
      const newData = { ...prev, applications: newApplications };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const removeApplication = useCallback((appId: string) => {
    setData(prev => {
      const newApplications = prev.applications.filter(app => app.id !== appId);
      const newData = { ...prev, applications: newApplications };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  // 5. jdAnalyses actions
  const addJDAnalysis = useCallback((analysis: Omit<JDAnalysis, 'id' | 'analyzedAt'>) => {
    setData(prev => {
      const newAnalysis: JDAnalysis = {
        ...analysis,
        id: Date.now().toString(),
        analyzedAt: new Date().toISOString(),
      };
      const newData = { ...prev, jdAnalyses: [...prev.jdAnalyses, newAnalysis] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const removeJDAnalysis = useCallback((id: string) => {
    setData(prev => {
      const newAnalyses = prev.jdAnalyses.filter(a => a.id !== id);
      const newData = { ...prev, jdAnalyses: newAnalyses };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  // 6. placementScore actions
  const calculatePlacementScore = useCallback((): PlacementScore => {
    const { jobMatches, jdAnalyses, applications, resumeData } = data;
    
    // Job Match Quality (30%): Average of top 5 job match scores
    const sortedMatches = [...jobMatches].sort((a, b) => b.matchScore - a.matchScore);
    const topMatches = sortedMatches.slice(0, 5);
    const jobMatchQuality = topMatches.length > 0
      ? Math.round(topMatches.reduce((sum, j) => sum + j.matchScore, 0) / topMatches.length)
      : 0;
    
    // JD Skill Alignment (25%): Average of JD analysis match scores
    const jdSkillAlignment = jdAnalyses.length > 0
      ? Math.round(jdAnalyses.reduce((sum, a) => sum + a.matchScore, 0) / jdAnalyses.length)
      : 0;
    
    // Resume ATS Alignment (25%): Based on resume completeness
    const resume = resumeData;
    let resumeScore = 0;
    if (resume.personal.firstName && resume.personal.lastName) resumeScore += 20;
    if (resume.personal.email && resume.personal.phone) resumeScore += 20;
    if (resume.summary && resume.summary.length > 50) resumeScore += 20;
    if (resume.education.length > 0) resumeScore += 15;
    if (resume.projects.length > 0) resumeScore += 15;
    if (resume.skills.technical.length > 0) resumeScore += 10;
    const resumeAtsAlignment = Math.min(100, resumeScore);
    
    // Application Progress (10%): Based on pipeline progression
    const stageWeights: Record<JobStatus, number> = {
      'Saved': 20,
      'Applied': 40,
      'Interview Scheduled': 60,
      'Interview Completed': 80,
      'Offer': 100,
      'Rejected': 30,
    };
    const applicationProgress = applications.length > 0
      ? Math.round(applications.reduce((sum, app) => sum + stageWeights[app.status], 0) / applications.length)
      : 0;
    
    // Practice Completion (10%): Based on test attempts
    const testHistory = JSON.parse(localStorage.getItem('testHistory') || '[]');
    const practiceCompletion = Math.min(100, testHistory.length * 20);
    
    // Calculate weighted overall score
    const overall = Math.round(
      jobMatchQuality * 0.30 +
      jdSkillAlignment * 0.25 +
      resumeAtsAlignment * 0.25 +
      applicationProgress * 0.10 +
      practiceCompletion * 0.10
    );
    
    return {
      overall,
      breakdown: {
        jobMatchQuality,
        jdSkillAlignment,
        resumeAtsAlignment,
        applicationProgress,
        practiceCompletion,
      },
      lastUpdated: new Date().toISOString(),
    };
  }, [data]);

  const updatePlacementScore = useCallback((score: Partial<PlacementScore>) => {
    setData(prev => {
      const newScore = { ...prev.placementScore, ...score, lastUpdated: new Date().toISOString() };
      const newData = { ...prev, placementScore: newScore };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  // 7. lastActivity actions
  const recordActivity = useCallback((page: string, action?: string) => {
    setData(prev => {
      const newActivity: LastActivity = {
        page,
        timestamp: new Date().toISOString(),
        action,
      };
      const newData = { ...prev, lastActivity: newActivity };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  // Helpers
  const getJobById = useCallback((id: string) => {
    return data.jobMatches.find(job => job.id === id);
  }, [data.jobMatches]);

  const isJobSaved = useCallback((jobId: string) => {
    const job = data.jobMatches.find(j => j.id === jobId);
    return job?.isSaved ?? false;
  }, [data.jobMatches]);

  const getApplicationByJobId = useCallback((jobId: string) => {
    return data.applications.find(app => app.jobId === jobId);
  }, [data.applications]);

  // Pipeline helpers
  const advanceApplicationStage = useCallback((appId: string) => {
    const stageOrder: JobStatus[] = ['Saved', 'Applied', 'Interview Scheduled', 'Interview Completed', 'Offer'];
    setData(prev => {
      const app = prev.applications.find(a => a.id === appId);
      if (!app) return prev;
      
      const currentIndex = stageOrder.indexOf(app.status);
      const nextStage = currentIndex < stageOrder.length - 1 ? stageOrder[currentIndex + 1] : app.status;
      
      const newApplications = prev.applications.map(a =>
        a.id === appId ? { ...a, status: nextStage } : a
      );
      const newData = { ...prev, applications: newApplications };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const getPipelineStats = useCallback(() => {
    const stages: JobStatus[] = ['Saved', 'Applied', 'Interview Scheduled', 'Interview Completed', 'Offer', 'Rejected'];
    return stages.map(stage => ({
      stage,
      count: data.applications.filter(app => app.status === stage).length,
    }));
  }, [data.applications]);

  // 8. notifications actions
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    setData(prev => {
      const newNotification: Notification = {
        ...notification,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
      };
      const newData = { ...prev, notifications: [newNotification, ...prev.notifications] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setData(prev => {
      const newNotifications = prev.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      );
      const newData = { ...prev, notifications: newNotifications };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const clearNotifications = useCallback(() => {
    setData(prev => {
      const newData = { ...prev, notifications: [] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return newData;
    });
  }, []);

  const checkAndGenerateNotifications = useCallback(() => {
    const { jobMatches, placementScore, jdAnalyses, applications, lastActivity } = data;
    const now = new Date().getTime();
    const threeDaysAgo = now - 3 * 24 * 60 * 60 * 1000;
    const oneDayFromNow = now + 24 * 60 * 60 * 1000;

    // 1. New high match job found (>85%)
    const highMatchJobs = jobMatches.filter(j => j.matchScore > 85 && !j.isSaved);
    if (highMatchJobs.length > 0) {
      const latest = highMatchJobs[0];
      const exists = data.notifications.some(n => n.type === 'high_match_job' && n.message.includes(latest.title));
      if (!exists) {
        addNotification({
          type: 'high_match_job',
          title: 'High Match Job Found!',
          message: `${latest.title} at ${latest.company} matches ${latest.matchScore}% with your profile`,
          read: false,
          actionLink: '/jobs',
          actionLabel: 'View Job',
        });
      }
    }

    // 2. Resume score below 70
    if (placementScore.breakdown.resumeAtsAlignment < 70) {
      const exists = data.notifications.some(n => n.type === 'low_resume_score' && !n.read);
      if (!exists) {
        addNotification({
          type: 'low_resume_score',
          title: 'Improve Your Resume',
          message: `Your resume ATS score is ${placementScore.breakdown.resumeAtsAlignment}%. Enhance it for better matches.`,
          read: false,
          actionLink: '/resume',
          actionLabel: 'Update Resume',
        });
      }
    }

    // 3. JD analyzed but no resume alignment
    const unalignedJD = jdAnalyses.filter(jd => {
      const hasGap = jd.skillGaps.some(g => !g.possessed && g.required);
      return hasGap && jd.analyzedAt > new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
    });
    if (unalignedJD.length > 0) {
      const exists = data.notifications.some(n => n.type === 'jd_no_alignment' && !n.read);
      if (!exists) {
        addNotification({
          type: 'jd_no_alignment',
          title: 'Align Your Resume',
          message: `You analyzed ${unalignedJD.length} JD(s) with skill gaps. Update your resume to match.`,
          read: false,
          actionLink: '/resume',
          actionLabel: 'Edit Resume',
        });
      }
    }

    // 4. Interview in 24 hours
    const upcomingInterviews = applications.filter(app => 
      app.status === 'Interview Scheduled' && 
      app.interviewDate &&
      new Date(app.interviewDate).getTime() <= oneDayFromNow &&
      new Date(app.interviewDate).getTime() > now
    );
    upcomingInterviews.forEach(app => {
      const exists = data.notifications.some(n => n.type === 'interview_reminder' && n.message.includes(app.jobTitle));
      if (!exists) {
        addNotification({
          type: 'interview_reminder',
          title: 'Interview Tomorrow!',
          message: `Your interview for ${app.jobTitle} at ${app.company} is scheduled within 24 hours.`,
          read: false,
          actionLink: '/applications',
          actionLabel: 'View Details',
        });
      }
    });

    // 5. No activity for 3 days
    const lastActivityTime = new Date(lastActivity.timestamp).getTime();
    if (lastActivityTime < threeDaysAgo) {
      const exists = data.notifications.some(n => n.type === 'inactivity_nudge' && !n.read);
      if (!exists) {
        addNotification({
          type: 'inactivity_nudge',
          title: 'Keep the Momentum!',
          message: 'No activity for 3 days. Apply to new jobs or practice to improve your placement score.',
          read: false,
          actionLink: '/jobs',
          actionLabel: 'Browse Jobs',
        });
      }
    }
  }, [data, addNotification]);

  return (
    <AppContext.Provider
      value={{
        data,
        setPreferences,
        setResumeData,
        updateResumeField,
        jobMatches: data.jobMatches,
        toggleSavedJob,
        updateJobMatchScore,
        addApplication,
        updateApplicationStatus,
        removeApplication,
        addJDAnalysis,
        removeJDAnalysis,
        updatePlacementScore,
        calculatePlacementScore,
        recordActivity,
        getJobById,
        isJobSaved,
        getApplicationByJobId,
        advanceApplicationStage,
        getPipelineStats,
        notifications: data.notifications,
        addNotification,
        markNotificationRead,
        clearNotifications,
        checkAndGenerateNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useJobs() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
}
