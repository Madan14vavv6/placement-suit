import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle, AlertCircle, Sparkles, Edit3, Download, ArrowRight, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, Textarea, Badge } from '../components/ui';
import { useJobs } from '../contexts';
import type { SkillGap } from '../types';

interface LocationState {
  jobId?: string;
  jobTitle?: string;
  company?: string;
  description?: string;
  requirements?: string[];
  autoAnalyze?: boolean;
}

export function AnalyzePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data, addJDAnalysis, recordActivity, updatePlacementScore } = useJobs();
  const { resumeData } = data;
  
  // Get job data from navigation state (cross-module automation)
  const jobData = location.state as LocationState | null;
  
  // Record activity when page loads
  useEffect(() => {
    recordActivity('/analyze', 'view');
  }, [recordActivity]);
  
  const [jdText, setJdText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<{
    matchScore: number;
    skillGaps: SkillGap[];
    recommendations: string[];
    missingSkills: string[];
    resumeAlignment: number;
  } | null>(null);

  // Auto-load job description from navigation
  useEffect(() => {
    if (jobData?.description) {
      const fullDescription = [
        jobData.jobTitle && `Position: ${jobData.jobTitle}`,
        jobData.company && `Company: ${jobData.company}`,
        jobData.description,
        jobData.requirements?.length && `Requirements: ${jobData.requirements.join(', ')}`,
      ].filter(Boolean).join('\n\n');
      
      setJdText(fullDescription);
      
      // Auto-analyze if requested
      if (jobData.autoAnalyze) {
        setTimeout(() => {
          performAnalysis(fullDescription);
        }, 500);
      }
    }
  }, [jobData]);

  // Check if skill exists in resume
  const hasSkill = useCallback((skill: string): boolean => {
    const allSkills = [
      ...resumeData.skills.technical,
      ...resumeData.skills.soft,
      ...resumeData.skills.tools,
    ].map(s => s.toLowerCase());
    
    const skillLower = skill.toLowerCase();
    return allSkills.some(s => s.includes(skillLower) || skillLower.includes(s));
  }, [resumeData.skills]);

  const performAnalysis = (text: string) => {
    if (!text.trim()) return;
    
    setAnalyzing(true);
    
    // Simulate analysis with resume skill matching
    setTimeout(() => {
      // Define skills to check
      const skillsToCheck = [
        { skill: 'React', required: true },
        { skill: 'TypeScript', required: true },
        { skill: 'Node.js', required: true },
        { skill: 'AWS', required: false },
        { skill: 'Docker', required: false },
        { skill: 'GraphQL', required: true },
        { skill: 'MongoDB', required: false },
        { skill: 'PostgreSQL', required: false },
      ];
      
      // Check which skills are possessed based on resume
      const skillGaps: SkillGap[] = skillsToCheck.map(({ skill, required }) => ({
        skill,
        required,
        possessed: hasSkill(skill),
      }));
      
      // Calculate match score
      const requiredSkills = skillGaps.filter(g => g.required);
      const possessedRequired = requiredSkills.filter(g => g.possessed).length;
      const matchScore = requiredSkills.length > 0 
        ? Math.round((possessedRequired / requiredSkills.length) * 100)
        : 70;
      
      // Calculate resume alignment
      const allSkills = skillGaps.filter(g => g.possessed).length;
      const totalSkills = skillGaps.length;
      const resumeAlignment = totalSkills > 0 
        ? Math.round((allSkills / totalSkills) * 100)
        : 0;
      
      // Identify missing skills
      const missingSkills = skillGaps
        .filter(g => !g.possessed && g.required)
        .map(g => g.skill);
      
      // Generate recommendations
      const recommendations: string[] = [];
      
      if (missingSkills.includes('Node.js')) {
        recommendations.push('Learn Node.js fundamentals to meet backend requirements');
      }
      if (missingSkills.includes('AWS')) {
        recommendations.push('Consider getting AWS Cloud Practitioner certification');
      }
      if (missingSkills.includes('GraphQL')) {
        recommendations.push('Practice GraphQL with Apollo Client/Server');
      }
      if (missingSkills.includes('Docker')) {
        recommendations.push('Add Docker to your skillset for containerization');
      }
      if (resumeAlignment < 70) {
        recommendations.push('Update your resume to include missing keywords for better ATS matching');
      }
      
      const analysis = {
        matchScore,
        skillGaps,
        recommendations,
        missingSkills,
        resumeAlignment,
      };
      
      setCurrentAnalysis(analysis);
      
      // Save to unified data model
      addJDAnalysis({
        jobDescription: text,
        matchScore,
        skillGaps,
        recommendations,
      });
      
      // Update placement score based on analysis - JD Skill Alignment component
      const newJdAlignment = Math.max(50, Math.min(100, resumeAlignment + 10));
      updatePlacementScore({
        breakdown: {
          ...data.placementScore.breakdown,
          jdSkillAlignment: newJdAlignment,
        }
      });
      
      setAnalyzing(false);
    }, 1500);
  };

  const handleAnalyze = () => {
    performAnalysis(jdText);
  };

  const handleEditResume = () => {
    // Navigate to resume page with missing skills as suggestions
    navigate('/resume', {
      state: {
        suggestedSkills: currentAnalysis?.missingSkills || [],
        fromAnalysis: true,
      }
    });
  };

  const handleDownloadReport = () => {
    if (!currentAnalysis) return;
    
    const report = [
      'JD ANALYSIS REPORT',
      '==================',
      '',
      `Match Score: ${currentAnalysis.matchScore}%`,
      `Resume Alignment: ${currentAnalysis.resumeAlignment}%`,
      '',
      'SKILL GAPS:',
      ...currentAnalysis.missingSkills.map(s => `- ${s} (Missing)`),
      '',
      'RECOMMENDATIONS:',
      ...currentAnalysis.recommendations.map(r => `- ${r}`),
      '',
      'Generated by Placement Suit',
    ].join('\n');
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jd-analysis-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Job Description Analysis</h2>
        <p className="text-slate-600">
          {jobData?.jobTitle 
            ? `Analyzing: ${jobData.jobTitle} at ${jobData.company}`
            : 'Paste a job description to analyze skill gaps and get personalized recommendations.'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Job Description
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste the job description here..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="min-h-[300px]"
            />
            <div className="flex flex-wrap gap-3">
              <Button 
                onClick={handleAnalyze} 
                disabled={!jdText.trim() || analyzing}
                className="gap-2"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {currentAnalysis ? 'Re-Analyze' : 'Analyze JD'}
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => { setJdText(''); setCurrentAnalysis(null); }}
              >
                Clear
              </Button>
              {currentAnalysis && (
                <Button 
                  variant="outline" 
                  onClick={handleDownloadReport}
                  className="gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Report
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        <div className="space-y-6">
          {currentAnalysis ? (
            <>
              {/* Match Score & Resume Alignment */}
              <Card>
                <CardHeader>
                  <CardTitle>Analysis Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {/* Match Score */}
                    <div className="flex items-center gap-3">
                      <div className="relative h-20 w-20">
                        <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-slate-100"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          />
                          <path
                            className={currentAnalysis.matchScore >= 70 ? 'text-green-500' : currentAnalysis.matchScore >= 50 ? 'text-amber-500' : 'text-red-500'}
                            strokeDasharray={`${currentAnalysis.matchScore}, 100`}
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xl font-bold">{currentAnalysis.matchScore}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">JD Match</p>
                        <p className="text-xs text-slate-500">
                          {currentAnalysis.matchScore >= 70 
                            ? 'Great match!' 
                            : currentAnalysis.matchScore >= 50 
                              ? 'Good match' 
                              : 'Needs work'}
                        </p>
                      </div>
                    </div>
                    
                    {/* Resume Alignment */}
                    <div className="flex items-center gap-3">
                      <div className="relative h-20 w-20">
                        <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-slate-100"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          />
                          <path
                            className={currentAnalysis.resumeAlignment >= 70 ? 'text-green-500' : currentAnalysis.resumeAlignment >= 50 ? 'text-amber-500' : 'text-red-500'}
                            strokeDasharray={`${currentAnalysis.resumeAlignment}, 100`}
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xl font-bold">{currentAnalysis.resumeAlignment}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Resume Alignment</p>
                        <p className="text-xs text-slate-500">
                          {currentAnalysis.resumeAlignment >= 70 
                            ? 'Well aligned' 
                            : currentAnalysis.resumeAlignment >= 50 
                              ? 'Partial match' 
                              : 'Update needed'}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Edit Resume CTA */}
                  {currentAnalysis.missingSkills.length > 0 && (
                    <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <p className="text-sm text-amber-800 mb-2">
                        <AlertCircle className="h-4 w-4 inline mr-1" />
                        Your resume is missing {currentAnalysis.missingSkills.length} key skills
                      </p>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={handleEditResume}
                        className="gap-2"
                      >
                        <Edit3 className="h-4 w-4" />
                        Edit Resume to Add Skills
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Skill Gaps with Resume Check */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    Skill Analysis 
                    <Badge variant="secondary">vs Resume</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {currentAnalysis.skillGaps.map((gap) => (
                      <div key={gap.skill} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900">{gap.skill}</span>
                          {gap.required && (
                            <Badge variant="warning" className="text-xs">Required</Badge>
                          )}
                          {!gap.possessed && gap.required && (
                            <Badge variant="danger" className="text-xs">Missing</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {gap.possessed ? (
                            <span className="flex items-center gap-1 text-sm text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              In Resume
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-sm text-red-500">
                              <AlertCircle className="h-4 w-4" />
                              Not Found
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {currentAnalysis.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
                        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card className="flex h-full min-h-[300px] items-center justify-center">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-4 text-slate-500">
                  {jobData?.autoAnalyze 
                    ? 'Auto-analyzing job description...' 
                    : 'Enter a job description and click Analyze to see results'}
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
