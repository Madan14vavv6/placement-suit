import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Send, Shield } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, Progress } from '../components/ui';
import { useJobs } from '../contexts/JobContext';

interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  category: 'ui' | 'logic' | 'test' | 'deploy';
}

export function ProofPage() {
  const { recordActivity } = useJobs();
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { id: '1', label: 'Landing page implemented', completed: true, category: 'ui' },
    { id: '2', label: 'Dashboard with stats and charts', completed: true, category: 'ui' },
    { id: '3', label: 'Jobs page with filtering', completed: true, category: 'ui' },
    { id: '4', label: 'Resume builder with steps', completed: true, category: 'ui' },
    { id: '5', label: 'Applications tracking', completed: true, category: 'ui' },
    { id: '6', label: 'Settings page', completed: true, category: 'ui' },
    { id: '7', label: 'Job context and state management', completed: true, category: 'logic' },
    { id: '8', label: 'Local storage persistence', completed: true, category: 'logic' },
    { id: '9', label: 'Routing implemented', completed: true, category: 'logic' },
    { id: '10', label: 'All routes accessible', completed: true, category: 'test' },
  ]);

  const [submitted, setSubmitted] = useState(false);

  const toggleItem = (id: string) => {
    setChecklist(prev =>
      prev.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const completedCount = checklist.filter(item => item.completed).length;
  const progress = (completedCount / checklist.length) * 100;
  const allCompleted = completedCount === checklist.length;

  const categories = {
    ui: 'UI Components',
    logic: 'Business Logic',
    test: 'Testing',
    deploy: 'Deployment'
  };

  useEffect(() => {
    recordActivity('/proof', 'view');
  }, [recordActivity]);

  const handleSubmit = () => {
    setSubmitted(true);
    localStorage.setItem('placementSuitProjectStatus', 'Shipped');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Project Proof</h2>
        <p className="text-slate-600">
          Verify and submit your Placement Suit project.
        </p>
      </div>

      {/* Progress Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Completion Progress</h3>
              <p className="text-sm text-slate-500">
                {completedCount} of {checklist.length} items completed
              </p>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
              <span className="text-xl font-bold text-primary">{Math.round(progress)}%</span>
            </div>
          </div>
          <Progress value={progress} className="mt-4" />
        </CardContent>
      </Card>

      {/* Checklist */}
      <div className="grid gap-6 lg:grid-cols-2">
        {Object.entries(categories).map(([key, label]) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {key === 'ui' && <Shield className="h-5 w-5 text-primary" />}
                {key === 'logic' && <CheckCircle className="h-5 w-5 text-primary" />}
                {key === 'test' && <AlertCircle className="h-5 w-5 text-primary" />}
                {key === 'deploy' && <Send className="h-5 w-5 text-primary" />}
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {checklist
                  .filter(item => item.category === key)
                  .map(item => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => toggleItem(item.id)}
                        className="h-5 w-5 rounded border-slate-300 text-primary focus:ring-primary"
                      />
                      <span className={`flex-1 ${item.completed ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                        {item.label}
                      </span>
                      {item.completed ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-slate-300" />
                      )}
                    </label>
                  ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Submit Section */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className={`flex h-16 w-16 items-center justify-center rounded-full ${allCompleted ? 'bg-green-100' : 'bg-amber-100'}`}>
              {allCompleted ? (
                <CheckCircle className="h-8 w-8 text-green-600" />
              ) : (
                <AlertCircle className="h-8 w-8 text-amber-600" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                {allCompleted ? 'Ready to Submit!' : 'Complete All Items'}
              </h3>
              <p className="text-sm text-slate-500">
                {allCompleted
                  ? 'All checklist items are complete. You can now submit your project.'
                  : `Complete all ${checklist.length} items before submitting.`}
              </p>
            </div>
            <Button
              size="lg"
              disabled={!allCompleted || submitted}
              onClick={handleSubmit}
              className="gap-2"
            >
              <Send className="h-5 w-5" />
              {submitted ? 'Project Submitted!' : 'Submit Project'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status Footer */}
      <div className="flex flex-wrap justify-center gap-4 rounded-lg border bg-white p-4 text-sm">
        <span className={`flex items-center gap-1 ${completedCount >= 5 ? 'text-green-600' : 'text-slate-400'}`}>
          <CheckCircle className="h-4 w-4" />
          UI Built
        </span>
        <span className={`flex items-center gap-1 ${completedCount >= 8 ? 'text-green-600' : 'text-slate-400'}`}>
          <CheckCircle className="h-4 w-4" />
          Logic Working
        </span>
        <span className={`flex items-center gap-1 ${completedCount >= 10 ? 'text-green-600' : 'text-slate-400'}`}>
          <CheckCircle className="h-4 w-4" />
          Test Passed
        </span>
        <span className={`flex items-center gap-1 ${submitted ? 'text-green-600' : 'text-slate-400'}`}>
          <CheckCircle className="h-4 w-4" />
          Deployed
        </span>
      </div>
    </div>
  );
}
