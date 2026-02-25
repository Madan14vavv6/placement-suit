import { useState, useEffect } from 'react';
import { Save, User, Briefcase } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '../components/ui';
import { useJobs } from '../contexts';
import type { Preferences } from '../types';

export function SettingsPage() {
  const { data, setPreferences, recordActivity } = useJobs();
  const preferences = data.preferences;
  
  // Record activity when page loads
  useEffect(() => {
    recordActivity('/settings', 'view');
  }, [recordActivity]);
  
  const [formData, setFormData] = useState<Preferences>({
    roleKeywords: preferences?.roleKeywords || ['React', 'Frontend', 'TypeScript'],
    locations: preferences?.locations || ['Bangalore', 'Remote'],
    modes: preferences?.modes || ['Remote', 'Hybrid'],
    experienceLevel: preferences?.experienceLevel || '1-3',
    minMatchScore: preferences?.minMatchScore || 70,
    name: preferences?.name || '',
    email: preferences?.email || '',
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setPreferences(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateArrayField = (field: keyof Preferences, value: string) => {
    const current = formData[field] as string[];
    if (current.includes(value)) {
      setFormData(prev => ({
        ...prev,
        [field]: current.filter(v => v !== value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: [...current, value]
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-slate-600">
          Configure your job preferences and personalize your experience.
        </p>
      </div>

      {/* Job Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Job Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Role Keywords */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Role Keywords
            </label>
            <div className="flex flex-wrap gap-2">
              {['React', 'Frontend', 'Backend', 'Full Stack', 'TypeScript', 'Node.js', 'Python', 'Java'].map(keyword => (
                <button
                  key={keyword}
                  onClick={() => updateArrayField('roleKeywords', keyword)}
                  className={`rounded-full px-3 py-1 text-sm transition-colors ${
                    formData.roleKeywords.includes(keyword)
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {keyword}
                </button>
              ))}
            </div>
          </div>

          {/* Locations */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Preferred Locations
            </label>
            <div className="flex flex-wrap gap-2">
              {['Bangalore', 'Hyderabad', 'Pune', 'Delhi NCR', 'Mumbai', 'Chennai', 'Remote'].map(location => (
                <button
                  key={location}
                  onClick={() => updateArrayField('locations', location)}
                  className={`rounded-full px-3 py-1 text-sm transition-colors ${
                    formData.locations.includes(location)
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {location}
                </button>
              ))}
            </div>
          </div>

          {/* Work Mode */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Work Mode
            </label>
            <div className="flex flex-wrap gap-2">
              {(['Remote', 'Hybrid', 'Onsite'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => updateArrayField('modes', mode)}
                  className={`rounded-full px-3 py-1 text-sm transition-colors ${
                    formData.modes.includes(mode)
                      ? 'bg-primary text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Experience Level
            </label>
            <select
              value={formData.experienceLevel}
              onChange={(e) => setFormData(prev => ({ ...prev, experienceLevel: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Fresher">Fresher</option>
              <option value="0-1">0-1 Years</option>
              <option value="1-3">1-3 Years</option>
              <option value="3-5">3-5 Years</option>
              <option value="5+">5+ Years</option>
            </select>
          </div>

          {/* Minimum Match Score */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Minimum Match Score: {formData.minMatchScore}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.minMatchScore}
              onChange={(e) => setFormData(prev => ({ ...prev, minMatchScore: parseInt(e.target.value) }))}
              className="w-full"
            />
            <p className="mt-1 text-xs text-slate-500">
              Jobs below this match score will be filtered out when "Show only matches" is enabled.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Profile Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
              <Input 
                placeholder="John Doe" 
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <Input 
                type="email" 
                placeholder="john@example.com" 
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} className="gap-2">
          <Save className="h-4 w-4" />
          {saved ? 'Saved!' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
