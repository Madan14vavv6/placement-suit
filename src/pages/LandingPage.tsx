import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, FileText, BarChart3, Shield } from 'lucide-react';
import { Button } from '../components/ui';
import { useJobs } from '../contexts/JobContext';

export function LandingPage() {
  const { recordActivity } = useJobs();

  useEffect(() => {
    recordActivity('/', 'view');
  }, [recordActivity]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 overflow-hidden">
              <img 
                src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png" 
                alt="Logo" 
                className="h-6 w-6 object-contain"
              />
            </div>
            <span className="text-xl font-semibold text-slate-900">Placement Suit</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/dashboard">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white py-20 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
              Your Complete
              <span className="text-primary"> Placement </span>
              Toolkit
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
              Everything you need to land your dream job. Track applications, build ATS-perfect resumes,
              analyze job descriptions, and prepare for interviews - all in one place.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Link to="/dashboard">
                <Button size="lg" className="gap-2">
                  Start Your Journey
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/jobs">
                <Button size="lg" variant="outline">
                  Browse Jobs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">All-in-One Placement Platform</h2>
            <p className="mt-4 text-lg text-slate-600">
              Powerful tools designed to help you succeed in your job search
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Feature 1 */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">Job Tracking</h3>
              <p className="mt-2 text-sm text-slate-600">
                Track all your job applications in one place. Never miss an opportunity.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">AI Resume Builder</h3>
              <p className="mt-2 text-sm text-slate-600">
                Build ATS-perfect resumes with AI assistance and multiple templates.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">JD Analysis</h3>
              <p className="mt-2 text-sm text-slate-600">
                Analyze job descriptions and identify skill gaps to improve your chances.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-50">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">Readiness Score</h3>
              <p className="mt-2 text-sm text-slate-600">
                Track your preparation progress with detailed skill assessments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white">Ready to Land Your Dream Job?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-primary-100">
              Join thousands of job seekers who have successfully used Placement Suit to accelerate their career.
            </p>
            <div className="mt-8">
              <Link to="/dashboard">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                  Get Started Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-white text-xs font-bold">
                PS
              </div>
              <span className="text-sm font-medium text-slate-900">Placement Suit</span>
            </div>
            <p className="text-sm text-slate-500">
              © 2025 Placement Suit. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
