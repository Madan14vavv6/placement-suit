import { useState, useEffect, useMemo } from 'react';
import { Briefcase, Calendar, CheckCircle, XCircle, Bookmark, Filter } from 'lucide-react';
import { Card, CardContent, Badge, Button, Select } from '../components/ui';
import { useJobs } from '../contexts';
import type { JobMatch, JobStatus } from '../types';

const statusConfig: Record<JobStatus, { icon: typeof CheckCircle; color: string; bg: string }> = {
  'Saved': { icon: Bookmark, color: 'text-slate-500', bg: 'bg-slate-100' },
  'Applied': { icon: CheckCircle, color: 'text-blue-600', bg: 'bg-blue-50' },
  'Interview Scheduled': { icon: Calendar, color: 'text-purple-600', bg: 'bg-purple-50' },
  'Interview Completed': { icon: CheckCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
  'Offer': { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  'Rejected': { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
};

// Extended type for display
interface DisplayApplication {
  job: JobMatch;
  status: JobStatus;
  applicationId?: string;
}

export function ApplicationsPage() {
  const { data, jobMatches, recordActivity, updateApplicationStatus, addApplication } = useJobs();
  const [filter, setFilter] = useState<JobStatus | 'All'>('All');

  // Record activity when page loads
  useEffect(() => {
    recordActivity('/applications', 'view');
  }, [recordActivity]);

  // Build display list from unified data model
  const allApplications: DisplayApplication[] = useMemo(() => {
    const apps: DisplayApplication[] = [];
    
    // Add applications from data.applications
    data.applications.forEach(app => {
      const job = jobMatches.find(j => j.id === app.jobId);
      if (job) {
        apps.push({ job, status: app.status, applicationId: app.id });
      }
    });
    
    // Add saved jobs that don't have an application
    jobMatches
      .filter(job => job.isSaved && !data.applications.some(a => a.jobId === job.id))
      .forEach(job => {
        apps.push({ job, status: 'Saved' });
      });
    
    return apps;
  }, [data.applications, jobMatches]);

  const filteredApplications = filter === 'All' 
    ? allApplications 
    : allApplications.filter(app => app.status === filter);

  const stats = {
    total: allApplications.length,
    saved: allApplications.filter(a => a.status === 'Saved').length,
    applied: allApplications.filter(a => a.status === 'Applied').length,
    interviewScheduled: allApplications.filter(a => a.status === 'Interview Scheduled').length,
    interviewCompleted: allApplications.filter(a => a.status === 'Interview Completed').length,
    offer: allApplications.filter(a => a.status === 'Offer').length,
    rejected: allApplications.filter(a => a.status === 'Rejected').length,
  };

  const handleStatusChange = (job: JobMatch, newStatus: JobStatus, applicationId?: string) => {
    if (applicationId) {
      updateApplicationStatus(applicationId, newStatus);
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Applications</h2>
        <p className="text-slate-600">
          Track all your job applications and saved opportunities.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            <p className="text-xs text-slate-500">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-slate-600">{stats.saved}</p>
            <p className="text-xs text-slate-500">Saved</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-blue-600">{stats.applied}</p>
            <p className="text-xs text-slate-500">Applied</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-purple-600">{stats.interviewScheduled + stats.interviewCompleted}</p>
            <p className="text-xs text-slate-500">Interview</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-green-600">{stats.offer}</p>
            <p className="text-xs text-slate-500">Offers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
            <p className="text-xs text-slate-500">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-4">
        <Filter className="h-5 w-5 text-slate-400" />
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value as JobStatus | 'All')}
          className="w-48"
        >
          <option value="All">All Status</option>
          <option value="Saved">Saved</option>
          <option value="Applied">Applied</option>
          <option value="Interview Scheduled">Interview Scheduled</option>
          <option value="Interview Completed">Interview Completed</option>
          <option value="Offer">Offer</option>
          <option value="Rejected">Rejected</option>
        </Select>
      </div>

      {/* Applications List */}
      <div className="space-y-4">
        {filteredApplications.length === 0 ? (
          <Card className="p-12 text-center">
            <Briefcase className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">No applications yet</h3>
            <p className="mt-2 text-sm text-slate-500">
              Start applying to jobs or save interesting opportunities.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => window.location.href = '/jobs'}>
                Browse Jobs
              </Button>
            </div>
          </Card>
        ) : (
          filteredApplications.map(({ job, status, applicationId }) => {
            const StatusIcon = statusConfig[status].icon;
            return (
              <Card key={job.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-slate-900">{job.title}</h3>
                        <Badge
                          variant={
                            status === 'Offer' ? 'success' :
                            status === 'Rejected' ? 'danger' :
                            status === 'Saved' ? 'warning' :
                            'default'
                          }
                          className="gap-1"
                        >
                          <StatusIcon className="h-3 w-3" />
                          {status}
                        </Badge>
                      </div>
                      <p className="text-slate-600">{job.company}</p>
                      <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <Briefcase className="h-4 w-4" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Posted {job.postedDaysAgo} days ago
                        </span>
                      </div>
                    </div>
                    <Select
                      value={status}
                      onChange={(e) => handleStatusChange(job, e.target.value as JobStatus, applicationId)}
                      className="w-32"
                    >
                      <option value="Not Applied">Not Applied</option>
                      <option value="Applied">Applied</option>
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
