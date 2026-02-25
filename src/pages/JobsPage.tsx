import { useState, useMemo, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input, Select, Button } from '../components/ui';
import { JobCard } from '../components/jobs';
import { useJobs } from '../contexts';

export function JobsPage() {
  const { data, jobMatches, recordActivity } = useJobs();
  const preferences = data.preferences;
  
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [mode, setMode] = useState('');
  const [experience, setExperience] = useState('');
  const [source, setSource] = useState('');
  const [sortField, setSortField] = useState('Latest');
  const [showMatchesOnly, setShowMatchesOnly] = useState(false);

  // Record activity when page loads
  useEffect(() => {
    recordActivity('/jobs', 'view');
  }, [recordActivity]);

  const filteredJobs = useMemo(() => {
    let result = jobMatches.filter(j => {
      // Show only matches
      if (showMatchesOnly && preferences && j.matchScore < preferences.minMatchScore) return false;

      // keyword
      if (search && !j.title.toLowerCase().includes(search.toLowerCase()) && !j.company.toLowerCase().includes(search.toLowerCase())) return false;

      // select dropdowns
      if (location && j.location !== location) return false;
      if (mode && j.mode !== mode) return false;
      if (experience && j.experience !== experience) return false;
      if (source && j.source !== source) return false;

      return true;
    });

    // sort
    result.sort((a, b) => {
      if (sortField === 'Latest') return a.postedDaysAgo - b.postedDaysAgo;
      if (sortField === 'Match Score') return b.matchScore - a.matchScore;
      if (sortField === 'Salary') return a.salaryRange.localeCompare(b.salaryRange);
      return 0;
    });

    return result;
  }, [jobMatches, search, location, mode, experience, source, sortField, showMatchesOnly, preferences]);

  if (!preferences) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
          <Filter className="h-8 w-8 text-primary" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          Set your preferences to activate intelligent matching.
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Go to the Settings page to configure your role keywords, locations, and more.
        </p>
        <Button className="mt-6" onClick={() => window.location.href = '/settings'}>
          Go to Settings
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Job Opportunities</h2>
        <p className="text-slate-600">
          Browse and track job opportunities tailored to your preferences.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="text"
              placeholder="Search title or company..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={location} onChange={e => setLocation(e.target.value)} className="w-40">
            <option value="">Any Location</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Pune">Pune</option>
            <option value="Delhi NCR">Delhi NCR</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Remote">Remote</option>
          </Select>

          <Select value={mode} onChange={e => setMode(e.target.value)} className="w-36">
            <option value="">Any Mode</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Onsite</option>
          </Select>

          <Select value={experience} onChange={e => setExperience(e.target.value)} className="w-36">
            <option value="">Any Exp.</option>
            <option value="Fresher">Fresher</option>
            <option value="0-1">0-1 Years</option>
            <option value="1-3">1-3 Years</option>
            <option value="3-5">3-5 Years</option>
          </Select>

          <Select value={source} onChange={e => setSource(e.target.value)} className="w-36">
            <option value="">Any Source</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Naukri">Naukri</option>
            <option value="Indeed">Indeed</option>
          </Select>

          <Select value={sortField} onChange={e => setSortField(e.target.value)} className="w-40">
            <option value="Latest">Sort: Latest</option>
            <option value="Match Score">Sort: Match Score</option>
            <option value="Salary">Sort: Salary</option>
          </Select>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">{filteredJobs.length} jobs found</p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showMatchesOnly}
              onChange={e => setShowMatchesOnly(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
            />
            Show only jobs above my threshold ({preferences.minMatchScore}%)
          </label>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {filteredJobs.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <h3 className="text-lg font-semibold text-slate-900">No roles match your criteria.</h3>
            <p className="mt-1 text-sm text-slate-500">Adjust filters or lower your threshold.</p>
          </div>
        ) : (
          filteredJobs.map(job => (
            <JobCard key={job.id} job={job} />
          ))
        )}
      </div>
    </div>
  );
}
