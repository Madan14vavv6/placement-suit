import { useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, ExternalLink, Bookmark, BookmarkCheck, Sparkles } from 'lucide-react';
import type { JobMatch, JobStatus } from '../../types';
import { useJobs } from '../../contexts';
import { Button } from '../ui';

interface JobCardProps {
  job: JobMatch;
}

export function JobCard({ job }: JobCardProps) {
  const navigate = useNavigate();
  const { toggleSavedJob, isJobSaved, getApplicationByJobId, addApplication, updateApplicationStatus } = useJobs();
  const saved = isJobSaved(job.id);
  
  // Get application status from applications array
  const application = getApplicationByJobId(job.id);
  const status: JobStatus = application?.status ?? 'Saved';

  const getMatchColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50';
  };

  const handleStatusChange = (newStatus: JobStatus) => {
    if (application) {
      updateApplicationStatus(application.id, newStatus);
    } else {
      addApplication({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        appliedDate: new Date().toISOString(),
        status: newStatus,
      });
    }
  };

  const handleAnalyzeJD = () => {
    // Navigate to analyze page with job data
    navigate('/analyze', { 
      state: { 
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        description: job.description,
        requirements: job.requirements,
        autoAnalyze: true 
      } 
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-900">{job.title}</h3>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getMatchColor(job.matchScore)}`}>
              {job.matchScore}% Match
            </span>
          </div>
          <p className="text-slate-600">{job.company}</p>
        </div>
        <button
          onClick={() => toggleSavedJob(job.id)}
          className="rounded-lg p-2 hover:bg-slate-100"
          title={saved ? 'Remove from saved' : 'Save job'}
        >
          {saved ? (
            <BookmarkCheck className="h-5 w-5 text-primary" />
          ) : (
            <Bookmark className="h-5 w-5 text-slate-400" />
          )}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
        <span className="flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {job.location}
        </span>
        <span className="flex items-center gap-1">
          <Briefcase className="h-4 w-4" />
          {job.mode}
        </span>
        <span className="flex items-center gap-1">
          <DollarSign className="h-4 w-4" />
          {job.salaryRange}
        </span>
        <span>{job.experience} Years</span>
      </div>

      <p className="mt-3 text-sm text-slate-600">{job.description}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {job.requirements.map((req) => (
          <span
            key={req}
            className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
          >
            {req}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Source: {job.source}</span>
          <span>•</span>
          <span>{job.postedDaysAgo} days ago</span>
          <span>•</span>
          <span className={`font-medium ${
            status === 'Applied' ? 'text-blue-600' :
            status === 'Interview Scheduled' ? 'text-purple-600' :
            status === 'Interview Completed' ? 'text-amber-600' :
            status === 'Offer' ? 'text-green-600' :
            status === 'Rejected' ? 'text-red-600' :
            'text-slate-500'
          }`}>
            {status}
          </span>
        </div>
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline" 
            className="gap-1"
            onClick={handleAnalyzeJD}
          >
            <Sparkles className="h-4 w-4" />
            Analyze JD
          </Button>
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as JobStatus)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="Saved">Saved</option>
            <option value="Applied">Applied</option>
            <option value="Interview Scheduled">Interview Scheduled</option>
            <option value="Interview Completed">Interview Completed</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
          <Button 
            size="sm" 
            className="gap-1"
            onClick={() => {
              // Mark as applied
              if (!application) {
                addApplication({
                  jobId: job.id,
                  jobTitle: job.title,
                  company: job.company,
                  appliedDate: new Date().toISOString(),
                  status: 'Applied',
                });
              } else if (application.status === 'Saved') {
                updateApplicationStatus(application.id, 'Applied');
              }
              // Open job posting in new tab
              const applyLink = job.applyLink || `https://www.google.com/search?q=${encodeURIComponent(`${job.title} ${job.company} jobs`)}`;
              window.open(applyLink, '_blank', 'noopener,noreferrer');
            }}
          >
            <ExternalLink className="h-4 w-4" />
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
