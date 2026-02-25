import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { 
  Calendar, 
  CheckCircle2, 
  Briefcase, 
  TrendingUp, 
  Target, 
  FileText,
  AlertTriangle,
  Lightbulb,
  Zap,
  ArrowRight,
  Award,
  Flame
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, Progress, Badge } from '../components/ui';
import { useJobs } from '../contexts';

// Circular Progress Component
function CircularProgress({ value, size = 160 }: { value: number; size?: number }) {
  const radius = (size - 16) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="12"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#5b4ddb"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-slate-900">{value}</span>
        <span className="text-sm text-slate-500">/ 100</span>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, jobMatches, recordActivity } = useJobs();
  
  // Record activity when page loads
  useEffect(() => {
    recordActivity('/dashboard', 'view');
  }, [recordActivity]);

  // Get data from unified model - PLACEMENT SCORE (single metric 0-100)
  const placementScore = data.placementScore.overall;
  const placementBreakdown = data.placementScore.breakdown;
  const applications = data.applications;
  const resumeData = data.resumeData;
  const jdAnalyses = data.jdAnalyses;
  
  // Calculate metrics
  const appliedCount = applications.length;
  
  // Application pipeline counts - NEW STAGES
  const pipelineCounts = useMemo(() => ({
    saved: applications.filter(a => a.status === 'Saved').length,
    applied: applications.filter(a => a.status === 'Applied').length,
    interviewScheduled: applications.filter(a => a.status === 'Interview Scheduled').length,
    interviewCompleted: applications.filter(a => a.status === 'Interview Completed').length,
    offer: applications.filter(a => a.status === 'Offer').length,
    rejected: applications.filter(a => a.status === 'Rejected').length,
  }), [applications]);

  // Placement Score breakdown chart data
  const placementScoreData = [
    { subject: 'Job Match', A: placementBreakdown.jobMatchQuality, fullMark: 100 },
    { subject: 'JD Alignment', A: placementBreakdown.jdSkillAlignment, fullMark: 100 },
    { subject: 'Resume ATS', A: placementBreakdown.resumeAtsAlignment, fullMark: 100 },
    { subject: 'Applications', A: placementBreakdown.applicationProgress, fullMark: 100 },
    { subject: 'Practice', A: placementBreakdown.practiceCompletion, fullMark: 100 },
  ];

  // Pipeline chart data - NEW STAGES
  const pipelineData = [
    { name: 'Saved', count: pipelineCounts.saved, color: '#64748b' },
    { name: 'Applied', count: pipelineCounts.applied, color: '#3b82f6' },
    { name: 'Interview', count: pipelineCounts.interviewScheduled + pipelineCounts.interviewCompleted, color: '#f59e0b' },
    { name: 'Offer', count: pipelineCounts.offer, color: '#10b981' },
    { name: 'Rejected', count: pipelineCounts.rejected, color: '#ef4444' },
  ];

  // Calculate weak skills from JD analyses
  const weakSkills = useMemo(() => {
    const skillGapCounts: Record<string, number> = {};
    jdAnalyses.forEach(analysis => {
      analysis.skillGaps.forEach(gap => {
        if (!gap.possessed) {
          skillGapCounts[gap.skill] = (skillGapCounts[gap.skill] || 0) + 1;
        }
      });
    });
    return Object.entries(skillGapCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([skill, count]) => ({ skill, count }));
  }, [jdAnalyses]);

  // Generate recommendations based on placement score data
  const recommendations = useMemo(() => {
    const recs: { title: string; description: string; action: string; priority: 'high' | 'medium' | 'low' }[] = [];
    
    // Resume ATS score check
    if (placementBreakdown.resumeAtsAlignment < 70) {
      recs.push({
        title: 'Improve Resume ATS Score',
        description: `Your resume score is ${placementBreakdown.resumeAtsAlignment}%. Add more keywords and improve formatting.`,
        action: '/resume',
        priority: 'high'
      });
    }
    
    // Job Match Quality
    if (placementBreakdown.jobMatchQuality < 60) {
      recs.push({
        title: 'Improve Job Match Quality',
        description: 'Update your preferences and skills to get better job matches.',
        action: '/settings',
        priority: 'high'
      });
    }
    
    // Job applications
    if (appliedCount < 5) {
      recs.push({
        title: 'Apply to More Jobs',
        description: `You've only applied to ${appliedCount} jobs. Aim for at least 10 applications per week.`,
        action: '/jobs',
        priority: 'medium'
      });
    }
    
    // Analyze more JDs
    if (jdAnalyses.length < 3) {
      recs.push({
        title: 'Analyze More Job Descriptions',
        description: 'Analyze at least 3 JDs to identify skill gaps effectively.',
        action: '/analyze',
        priority: 'medium'
      });
    }
    
    // Practice completion
    if (placementBreakdown.practiceCompletion < 50) {
      recs.push({
        title: 'Complete Practice Tests',
        description: 'Take more practice tests to improve your placement score.',
        action: '/test',
        priority: 'medium'
      });
    }
    
    return recs.slice(0, 4);
  }, [placementBreakdown, appliedCount, jdAnalyses.length]);

  // Daily job matches (mock based on preferences)
  const dailyJobMatches = useMemo(() => {
    return jobMatches
      .filter(job => !job.isSaved && !applications.some(app => app.jobId === job.id))
      .slice(0, 3);
  }, [jobMatches, applications]);

  // Weekly goals data
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const activityDays = [true, true, false, true, true, false, false];

  // Upcoming assessments
  const assessments = [
    { title: 'DSA Mock Test', date: 'Tomorrow', time: '10:00 AM' },
    { title: 'System Design Review', date: 'Wed', time: '2:00 PM' },
    { title: 'HR Interview Prep', date: 'Friday', time: '11:00 AM' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Stats Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{placementScore}</p>
                <p className="text-xs text-slate-500">Placement Score</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{placementBreakdown.resumeAtsAlignment}%</p>
                <p className="text-xs text-slate-500">Resume ATS</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                <Briefcase className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{appliedCount}</p>
                <p className="text-xs text-slate-500">Applied</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50">
                <Award className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{pipelineCounts.offer}</p>
                <p className="text-xs text-slate-500">Offers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50">
                <Flame className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{jdAnalyses.length}</p>
                <p className="text-xs text-slate-500">JD Analyzed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column - Readiness & Skills */}
        <div className="space-y-6 lg:col-span-1">
          {/* Overall Readiness */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Overall Readiness
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center">
                <CircularProgress value={placementScore} />
                <p className="mt-4 text-sm text-slate-500">
                  {placementScore >= 80 ? 'Excellent! Ready to apply' : 
                   placementScore >= 60 ? 'Good progress. Keep improving!' : 
                   'Needs improvement. Focus on weak areas.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Skill Breakdown Radar */}
          <Card>
            <CardHeader>
              <CardTitle>Skill Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={placementScoreData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar
                      name="Skills"
                      dataKey="A"
                      stroke="#5b4ddb"
                      fill="#5b4ddb"
                      fillOpacity={0.3}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Weak Skills Alert */}
          <Card className={weakSkills.length > 0 ? 'border-red-200' : ''}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Weak Skills Alert
              </CardTitle>
            </CardHeader>
            <CardContent>
              {weakSkills.length > 0 ? (
                <div className="space-y-3">
                  {weakSkills.map(({ skill, count }) => (
                    <div key={skill} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700">{skill}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Missing in {count} JDs</span>
                        <Badge variant="danger">Gap</Badge>
                      </div>
                    </div>
                  ))}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full mt-2"
                    onClick={() => navigate('/analyze')}
                  >
                    <Zap className="h-4 w-4 mr-1" />
                    Analyze More JDs
                  </Button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="text-sm text-slate-600">No major skill gaps detected!</p>
                  <p className="text-xs text-slate-400 mt-1">Analyze more JDs to identify gaps</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Middle Column - Pipeline & Activity */}
        <div className="space-y-6 lg:col-span-1">
          {/* Application Pipeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Application Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pipelineData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={70} tick={{fontSize: 12}} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {pipelineData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-4 gap-2 mt-4 text-center">
                <div>
                  <p className="text-lg font-bold text-blue-600">{pipelineCounts.applied}</p>
                  <p className="text-xs text-slate-500">Applied</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-amber-600">{pipelineCounts.interviewScheduled + pipelineCounts.interviewCompleted}</p>
                  <p className="text-xs text-slate-500">Interview</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-green-600">{pipelineCounts.offer}</p>
                  <p className="text-xs text-slate-500">Offer</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-red-600">{pipelineCounts.rejected}</p>
                  <p className="text-xs text-slate-500">Rejected</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Resume ATS Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-green-600" />
                Resume ATS Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">ATS Compatibility</span>
                  <span className={`text-lg font-bold ${
                    placementBreakdown.resumeAtsAlignment >= 80 ? 'text-green-600' :
                    placementBreakdown.resumeAtsAlignment >= 60 ? 'text-amber-600' : 'text-red-600'
                  }`}>
                    {placementBreakdown.resumeAtsAlignment}%
                  </span>
                </div>
                <Progress value={placementBreakdown.resumeAtsAlignment} className="h-3" />
                <div className="text-sm text-slate-500">
                  {placementBreakdown.resumeAtsAlignment >= 80 ? (
                    <span className="text-green-600 flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" />
                      Your resume is ATS-friendly!
                    </span>
                  ) : placementBreakdown.resumeAtsAlignment >= 60 ? (
                    <span>Good, but can be improved. Add more keywords.</span>
                  ) : (
                    <span>Needs improvement. Use standard formatting.</span>
                  )}
                </div>
                {resumeData.personal.firstName && (
                  <div className="pt-2 border-t">
                    <p className="text-xs text-slate-400">
                      Resume: {resumeData.personal.firstName} {resumeData.personal.lastName}
                      {resumeData.targetRole && ` • ${resumeData.targetRole}`}
                    </p>
                  </div>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => navigate('/resume')}
                >
                  Improve Resume
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Weekly Goals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Weekly Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Problems Solved</span>
                    <span className="text-sm text-slate-500">12 / 20</span>
                  </div>
                  <Progress value={60} className="mt-2" />
                </div>
                <div className="flex justify-between pt-2">
                  {weekDays.map((day, index) => (
                    <div key={day} className="flex flex-col items-center gap-1">
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium ${
                          activityDays[index]
                            ? 'bg-primary text-white'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {day[0]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Daily Matches & Recommendations */}
        <div className="space-y-6 lg:col-span-1">
          {/* Daily Job Matches */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                Daily Job Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dailyJobMatches.length > 0 ? (
                  dailyJobMatches.map(job => (
                    <div key={job.id} className="p-3 rounded-lg border hover:border-primary transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium text-slate-900 text-sm">{job.title}</h4>
                          <p className="text-xs text-slate-500">{job.company}</p>
                        </div>
                        <Badge variant={job.matchScore >= 80 ? 'success' : job.matchScore >= 60 ? 'warning' : 'default'}>
                          {job.matchScore}%
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                        <span>{job.location}</span>
                        <span>•</span>
                        <span>{job.mode}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full mt-2 text-xs"
                        onClick={() => navigate('/jobs')}
                      >
                        View Details <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-slate-500">No new job matches today</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-2"
                      onClick={() => navigate('/jobs')}
                    >
                      Browse All Jobs
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* JD Readiness Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-500" />
                JD Readiness
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {jdAnalyses.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Last JD Match</span>
                      <span className="text-lg font-bold text-primary">
                        {jdAnalyses[jdAnalyses.length - 1].matchScore}%
                      </span>
                    </div>
                    <Progress value={jdAnalyses[jdAnalyses.length - 1].matchScore} className="h-2" />
                    <div className="text-xs text-slate-500">
                      Based on {jdAnalyses.length} JD{jdAnalyses.length !== 1 ? 's' : ''} analyzed
                    </div>
                    <div className="pt-2 border-t space-y-1">
                      <p className="text-xs font-medium text-slate-700">Recent Analyses:</p>
                      {jdAnalyses.slice(-3).reverse().map((analysis, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 truncate max-w-[150px]">
                            {analysis.jobDescription.slice(0, 30)}...
                          </span>
                          <span className={`font-medium ${
                            analysis.matchScore >= 70 ? 'text-green-600' : 
                            analysis.matchScore >= 50 ? 'text-amber-600' : 'text-red-600'
                          }`}>
                            {analysis.matchScore}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-slate-500">No JDs analyzed yet</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-2"
                      onClick={() => navigate('/analyze')}
                    >
                      Analyze First JD
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Next Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendations.length > 0 ? (
                  recommendations.map((rec, idx) => (
                    <div 
                      key={idx} 
                      className={`p-3 rounded-lg border-l-4 ${
                        rec.priority === 'high' ? 'border-l-red-500 bg-red-50' :
                        rec.priority === 'medium' ? 'border-l-amber-500 bg-amber-50' :
                        'border-l-blue-500 bg-blue-50'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div className={`mt-0.5 h-2 w-2 rounded-full ${
                          rec.priority === 'high' ? 'bg-red-500' :
                          rec.priority === 'medium' ? 'bg-amber-500' :
                          'bg-blue-500'
                        }`} />
                        <div className="flex-1">
                          <h4 className="font-medium text-sm text-slate-900">{rec.title}</h4>
                          <p className="text-xs text-slate-600 mt-1">{rec.description}</p>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="mt-2 h-7 text-xs"
                            onClick={() => navigate(rec.action)}
                          >
                            Take Action <ArrowRight className="h-3 w-3 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm text-slate-600">You're on track!</p>
                    <p className="text-xs text-slate-400 mt-1">Keep applying to jobs</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Upcoming Assessments */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Assessments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {assessments.map((assessment) => (
              <div
                key={assessment.title}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900">{assessment.title}</h4>
                    <p className="text-sm text-slate-500">
                      {assessment.date} at {assessment.time}
                    </p>
                  </div>
                </div>
                <Badge variant="warning">Upcoming</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4">
        <Button onClick={() => navigate('/analyze')} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          Analyze New JD
        </Button>
        <Button variant="outline" onClick={() => navigate('/jobs')}>
          Browse Jobs
        </Button>
        <Button variant="outline" onClick={() => navigate('/resume')}>
          Build Resume
        </Button>
      </div>
    </div>
  );
}
