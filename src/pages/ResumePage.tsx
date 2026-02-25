import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import * as pdfjs from 'pdfjs-dist';
import { Upload, Download, Sparkles, ChevronRight, ChevronLeft, AlertCircle, Plus, X, CheckCircle, Eye, XCircle } from 'lucide-react';
import { Card, CardContent, Button, Input, Textarea, Badge } from '../components/ui';
import { useJobs } from '../contexts/JobContext';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

type StepId = 'personal' | 'summary' | 'education' | 'projects' | 'skills' | 'templates';

const steps: { id: StepId; label: string }[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'summary', label: 'Summary' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'templates', label: 'Templates' }
];

// Template preview components
const ModernMinimalPreview = () => (
  <div className="flex h-full w-full flex-col bg-white p-3 text-xs">
    <div className="border-b-2 border-indigo-500 pb-2">
      <div className="h-3 w-24 rounded bg-slate-800" />
      <div className="mt-1 flex gap-2">
        <div className="h-2 w-16 rounded bg-slate-400" />
        <div className="h-2 w-16 rounded bg-slate-400" />
      </div>
    </div>
    <div className="mt-2 space-y-2">
      <div className="h-2 w-full rounded bg-slate-200" />
      <div className="h-2 w-5/6 rounded bg-slate-200" />
    </div>
    <div className="mt-2">
      <div className="h-2 w-20 rounded bg-indigo-500" />
      <div className="mt-1 space-y-1">
        <div className="h-2 w-full rounded bg-slate-200" />
        <div className="h-2 w-4/5 rounded bg-slate-200" />
      </div>
    </div>
    <div className="mt-2">
      <div className="h-2 w-16 rounded bg-indigo-500" />
      <div className="mt-1 flex flex-wrap gap-1">
        <div className="h-2 w-12 rounded bg-slate-300" />
        <div className="h-2 w-10 rounded bg-slate-300" />
        <div className="h-2 w-14 rounded bg-slate-300" />
      </div>
    </div>
  </div>
);

const CompactFresherPreview = () => (
  <div className="flex h-full w-full flex-col bg-white p-2 text-xs">
    <div className="flex items-center gap-2 border-b border-slate-300 pb-1">
      <div className="h-8 w-8 rounded-full bg-indigo-100" />
      <div>
        <div className="h-2 w-20 rounded bg-slate-800" />
        <div className="mt-0.5 h-1.5 w-24 rounded bg-slate-400" />
      </div>
    </div>
    <div className="mt-1.5 grid grid-cols-2 gap-2">
      <div className="col-span-2">
        <div className="h-1.5 w-14 rounded bg-indigo-500" />
        <div className="mt-1 space-y-0.5">
          <div className="h-1.5 w-full rounded bg-slate-200" />
          <div className="h-1.5 w-3/4 rounded bg-slate-200" />
        </div>
      </div>
      <div>
        <div className="h-1.5 w-12 rounded bg-indigo-500" />
        <div className="mt-0.5 flex flex-wrap gap-0.5">
          <div className="h-1.5 w-8 rounded bg-slate-300" />
          <div className="h-1.5 w-6 rounded bg-slate-300" />
          <div className="h-1.5 w-10 rounded bg-slate-300" />
          <div className="h-1.5 w-7 rounded bg-slate-300" />
        </div>
      </div>
      <div>
        <div className="h-1.5 w-12 rounded bg-indigo-500" />
        <div className="mt-0.5 space-y-0.5">
          <div className="h-1.5 w-full rounded bg-slate-200" />
          <div className="h-1.5 w-5/6 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  </div>
);

const ProfessionalPreview = () => (
  <div className="flex h-full w-full bg-white text-xs">
    <div className="w-1/3 bg-slate-100 p-2">
      <div className="h-10 w-10 rounded-full bg-indigo-200 mx-auto" />
      <div className="mt-2 h-2 w-full rounded bg-slate-800" />
      <div className="mt-1 h-1.5 w-full rounded bg-slate-500" />
      <div className="mt-2 space-y-1">
        <div className="h-1.5 w-3/4 rounded bg-slate-400" />
        <div className="h-1.5 w-2/3 rounded bg-slate-400" />
      </div>
      <div className="mt-2">
        <div className="h-1.5 w-10 rounded bg-indigo-500" />
        <div className="mt-1 flex flex-wrap gap-0.5">
          <div className="h-1.5 w-8 rounded bg-slate-300" />
          <div className="h-1.5 w-6 rounded bg-slate-300" />
          <div className="h-1.5 w-9 rounded bg-slate-300" />
        </div>
      </div>
    </div>
    <div className="w-2/3 p-2">
      <div className="h-1.5 w-16 rounded bg-indigo-500" />
      <div className="mt-1 space-y-0.5">
        <div className="h-1.5 w-full rounded bg-slate-200" />
        <div className="h-1.5 w-5/6 rounded bg-slate-200" />
        <div className="h-1.5 w-4/5 rounded bg-slate-200" />
      </div>
      <div className="mt-2">
        <div className="h-1.5 w-14 rounded bg-indigo-500" />
        <div className="mt-1 space-y-1">
          <div>
            <div className="h-1.5 w-20 rounded bg-slate-700" />
            <div className="mt-0.5 h-1.5 w-16 rounded bg-slate-400" />
            <div className="mt-0.5 h-1.5 w-full rounded bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const templates = [
  {
    id: 'modern-minimal',
    title: 'Modern Minimal',
    description: 'Clean, single-column layout optimized for ATS parsers.',
    features: ['No tables or icons', 'Standard headings', 'Clean typography'],
    preview: ModernMinimalPreview,
    color: 'from-indigo-500 to-purple-600'
  },
  {
    id: 'compact-fresher',
    title: 'Compact Fresher',
    description: 'Tighter layout ideal for students and early careers.',
    features: ['Space-efficient', 'Skills-focused', 'Education highlight'],
    preview: CompactFresherPreview,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'professional',
    title: 'Professional',
    description: 'Traditional two-column layout for experienced professionals.',
    features: ['Two-column design', 'Experience-focused', 'Classic styling'],
    preview: ProfessionalPreview,
    color: 'from-emerald-500 to-teal-600'
  }
];

interface LocationState {
  suggestedSkills?: string[];
  fromAnalysis?: boolean;
}

export function ResumePage() {
  const location = useLocation();
  const { data, setResumeData, updateResumeField, recordActivity, updatePlacementScore } = useJobs();
  const [activeStep, setActiveStep] = useState<StepId>('personal');
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<string | null>(null);

  // Get suggested skills from navigation (cross-module automation)
  const navState = location.state as LocationState | null;
  const suggestedSkills = navState?.suggestedSkills || [];

  // Get resume data from unified context
  const resume = data.resumeData;

  useEffect(() => {
    recordActivity('/resume', 'view');
  }, [recordActivity]);

  // Auto-navigate to skills step if coming from analysis with suggestions
  useEffect(() => {
    if (navState?.fromAnalysis && suggestedSkills.length > 0) {
      setActiveStep('skills');
    }
  }, [navState, suggestedSkills]);

  const currentIndex = steps.findIndex((s) => s.id === activeStep);

  const goNext = () => {
    if (currentIndex < steps.length - 1) setActiveStep(steps[currentIndex + 1].id);
  };

  const goPrev = () => {
    if (currentIndex > 0) setActiveStep(steps[currentIndex - 1].id);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = '';
      
      // Extract text from all pages
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + '\n';
      }
      
      return fullText;
    } catch (error) {
      console.error('Error extracting PDF text:', error);
      throw new Error('Failed to extract text from PDF');
    }
  };

  const parseResumeFromText = (text: string) => {
    // Clean up text - normalize whitespace
    const cleanText = text.replace(/\s+/g, ' ').trim();
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // Try to extract name - look for capitalized words at the start or in header
    let firstName = '';
    let lastName = '';
    
    // Try first few lines for name
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const nameMatch = lines[i]?.match(/^([A-Z][a-zA-Z]+)\s+([A-Z][a-zA-Z]+)$/);
      if (nameMatch && lines[i].length < 50) {
        firstName = nameMatch[1];
        lastName = nameMatch[2];
        break;
      }
    }
    
    // Try to extract email
    const emailMatch = cleanText.match(/[\w.-]+@[\w.-]+\.\w{2,}/);
    const email = emailMatch ? emailMatch[0] : '';
    
    // Try to extract phone (various formats)
    const phonePatterns = [
      /[\+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4}/,  // US format
      /[\+]?[0-9]{1,3}[-\s.]?[0-9]{3}[-\s.]?[0-9]{3}[-\s.]?[0-9]{4}/,  // International
      /[0-9]{10,12}/,  // Plain number
    ];
    let phone = '';
    for (const pattern of phonePatterns) {
      const match = cleanText.match(pattern);
      if (match) {
        phone = match[0];
        break;
      }
    }
    
    // Try to extract LinkedIn
    const linkedInMatch = cleanText.match(/linkedin\.com\/in\/[\w-]+/i);
    const linkedIn = linkedInMatch ? `https://${linkedInMatch[0]}` : '';
    
    // Try to extract GitHub
    const githubMatch = cleanText.match(/github\.com\/[\w-]+/i);
    const github = githubMatch ? `https://${githubMatch[0]}` : '';
    
    // Try to extract skills (expanded list)
    const skillKeywords = [
      'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java', 'AWS', 
      'Docker', 'MongoDB', 'SQL', 'Git', 'HTML', 'CSS', 'Angular', 'Vue', 'Next.js',
      'Express', 'PostgreSQL', 'MySQL', 'Redis', 'Kubernetes', 'Terraform',
      'GraphQL', 'REST', 'API', 'Linux', 'Ubuntu', 'Windows', 'MacOS',
      'Figma', 'Sketch', 'Adobe XD', 'Photoshop', 'Illustrator',
      'Jira', 'Confluence', 'Trello', 'Slack', 'Teams',
      'Agile', 'Scrum', 'Kanban', 'CI/CD', 'DevOps', 'TDD',
      'Machine Learning', 'AI', 'Data Science', 'TensorFlow', 'PyTorch',
      'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin',
      'Flutter', 'React Native', 'Ionic', 'Cordova',
      'Spring', 'Django', 'Flask', 'Rails', 'Laravel', 'ASP.NET'
    ];
    
    const foundSkills = skillKeywords.filter(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      return regex.test(cleanText);
    });
    
    // Try to find a summary/objective section
    let summary = '';
    const summaryPatterns = [
      /(?:summary|objective|profile|about me)[\s:]*([^\n]+(?:\n(?!(?:education|experience|skills|projects))[^\n]+)*)/i,
    ];
    for (const pattern of summaryPatterns) {
      const match = cleanText.match(pattern);
      if (match && match[1]) {
        summary = match[1].trim().substring(0, 300);
        break;
      }
    }
    
    // If no summary found, use first few meaningful lines
    if (!summary && lines.length > 2) {
      summary = lines.slice(1, 4).filter(l => l.length > 20).join(' ').substring(0, 300);
    }
    
    return {
      personal: {
        firstName,
        lastName,
        email,
        phone,
        linkedIn,
        github,
      },
      summary,
      skills: {
        technical: foundSkills,
        soft: resume.skills.soft,
        tools: resume.skills.tools,
      },
      rawTextFromPdf: text,
    };
  };

  const handleUpload = async (file: File) => {
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      alert('Please upload a PDF file');
      return;
    }
    
    setUploading(true);
    
    try {
      // Extract text from PDF
      const extractedText = await extractTextFromPDF(file);
      
      // Parse resume data
      const parsedData = parseResumeFromText(extractedText);
      
      // Update resume with parsed data
      setResumeData({
        ...resume,
        ...parsedData,
      });
      
      // Update placement score - Resume ATS Alignment component
      updatePlacementScore({
        breakdown: {
          ...data.placementScore.breakdown,
          resumeAtsAlignment: Math.min(100, data.placementScore.breakdown.resumeAtsAlignment + 10)
        }
      });
      
      alert(`Resume uploaded successfully! Parsed ${parsedData.skills.technical.length} skills.`);
    } catch (error) {
      alert('Error parsing PDF. Please try again or fill manually.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUpload(file);
    }
  };



  const updatePersonal = (field: string, value: string) => {
    updateResumeField('personal', { ...resume.personal, [field]: value });
  };

  // Skill management
  const addSkill = (skill: string, category: 'technical' | 'soft' | 'tools' = 'technical') => {
    if (!skill.trim()) return;
    const currentSkills = resume.skills[category];
    if (!currentSkills.includes(skill.trim())) {
      updateResumeField('skills', {
        ...resume.skills,
        [category]: [...currentSkills, skill.trim()]
      });
    }
    setNewSkill('');
  };

  const removeSkill = (skill: string, category: 'technical' | 'soft' | 'tools') => {
    updateResumeField('skills', {
      ...resume.skills,
      [category]: resume.skills[category].filter(s => s !== skill)
    });
  };

  const generatePDF = (templateId: string) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let y = 20;
    
    // Helper to add text and increment y
    const addText = (text: string, fontSize = 12, isBold = false, color: [number, number, number] = [0, 0, 0]) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', isBold ? 'bold' : 'normal');
      doc.setTextColor(color[0], color[1], color[2]);
      
      // Handle text wrapping
      const splitText = doc.splitTextToSize(text, pageWidth - 2 * margin);
      doc.text(splitText, margin, y);
      y += splitText.length * (fontSize * 0.5) + 5;
      
      // Add new page if needed
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    };
    
    // Header - Name
    addText(`${resume.personal.firstName} ${resume.personal.lastName}`, 24, true, [91, 77, 219]);
    
    // Contact Info
    const contactInfo = [
      resume.personal.email,
      resume.personal.phone,
      resume.personal.linkedIn,
    ].filter(Boolean).join(' | ');
    addText(contactInfo, 10, false, [100, 100, 100]);
    
    y += 10;
    
    // Professional Summary
    if (resume.summary) {
      addText('PROFESSIONAL SUMMARY', 14, true, [91, 77, 219]);
      doc.setDrawColor(91, 77, 219);
      doc.line(margin, y - 2, pageWidth - margin, y - 2);
      y += 5;
      addText(resume.summary, 11);
      y += 5;
    }
    
    // Skills
    addText('SKILLS', 14, true, [91, 77, 219]);
    doc.setDrawColor(91, 77, 219);
    doc.line(margin, y - 2, pageWidth - margin, y - 2);
    y += 5;
    
    if (resume.skills.technical.length > 0) {
      addText(`Technical: ${resume.skills.technical.join(', ')}`, 11);
    }
    if (resume.skills.soft.length > 0) {
      addText(`Soft Skills: ${resume.skills.soft.join(', ')}`, 11);
    }
    if (resume.skills.tools.length > 0) {
      addText(`Tools: ${resume.skills.tools.join(', ')}`, 11);
    }
    y += 5;
    
    // Education
    if (resume.education.length > 0) {
      addText('EDUCATION', 14, true, [91, 77, 219]);
      doc.setDrawColor(91, 77, 219);
      doc.line(margin, y - 2, pageWidth - margin, y - 2);
      y += 5;
      
      resume.education.forEach(edu => {
        addText(`${edu.level} - ${edu.institution}`, 12, true);
        addText(`${edu.board} | ${edu.yearOfCompletion}${edu.percentage ? ` | ${edu.percentage}%` : ''}`, 10, false, [100, 100, 100]);
        y += 3;
      });
      y += 5;
    }
    
    // Projects
    if (resume.projects.length > 0) {
      addText('PROJECTS', 14, true, [91, 77, 219]);
      doc.setDrawColor(91, 77, 219);
      doc.line(margin, y - 2, pageWidth - margin, y - 2);
      y += 5;
      
      resume.projects.forEach(proj => {
        addText(proj.title, 12, true);
        addText(proj.description, 11);
        addText(`Technologies: ${proj.technologies.join(', ')}`, 10, false, [100, 100, 100]);
        if (proj.link) {
          addText(`Link: ${proj.link}`, 10, false, [91, 77, 219]);
        }
        y += 5;
      });
    }
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Generated by Placement Suit - ${templateId} template`, margin, 285);
    
    return doc;
  };

  const handleDownloadResume = async (templateId: string) => {
    setGenerating(true);
    
    try {
      // Generate PDF
      const doc = generatePDF(templateId);
      
      // Save PDF
      const fileName = `resume-${resume.personal.firstName || 'my'}_${resume.personal.lastName || 'resume'}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
      // Update placement score after download - Resume ATS Alignment component
      const currentScore = data.placementScore.breakdown.resumeAtsAlignment;
      const newScore = Math.min(100, currentScore + 5);
      updatePlacementScore({
        breakdown: {
          ...data.placementScore.breakdown,
          resumeAtsAlignment: newScore
        }
      });
      
      alert(`Resume downloaded successfully as PDF!`);
    } catch (error) {
      alert('Error generating PDF. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const openPreview = (templateId: string) => {
    setPreviewTemplate(templateId);
    setPreviewOpen(true);
  };

  const closePreview = () => {
    setPreviewOpen(false);
    setPreviewTemplate(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Resume Builder</h2>
        <p className="text-slate-600">
          Build an ATS-perfect resume with AI assistance.
        </p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-start gap-3">
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              <span className="font-medium text-slate-900">Upload existing resume (PDF)</span>
            </div>
            <p className="text-sm text-slate-500">
              Upload your existing resume PDF and we will extract your information to pre-fill the fields.
            </p>
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={handleFileSelect}
              disabled={uploading}
            />
            
            <div className="flex flex-wrap gap-3 mt-2">
              <Button 
                variant="outline" 
                disabled={uploading} 
                className="gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <>
                    <Sparkles className="h-4 w-4 animate-spin" />
                    Parsing PDF...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Choose PDF File
                  </>
                )}
              </Button>
              
              {resume.rawTextFromPdf && (
                <Badge variant="success" className="gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Resume Uploaded
                </Badge>
              )}
            </div>
            
            {resume.personal.firstName && (
              <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200 w-full">
                <p className="text-sm text-green-800">
                  <CheckCircle className="h-4 w-4 inline mr-1" />
                  <strong>Extracted:</strong> {resume.personal.firstName} {resume.personal.lastName}
                  {resume.personal.email && ` • ${resume.personal.email}`}
                  {resume.skills.technical.length > 0 && (
                    <span className="block mt-1">
                      <strong>Skills found:</strong> {resume.skills.technical.slice(0, 5).join(', ')}
                      {resume.skills.technical.length > 5 && ` +${resume.skills.technical.length - 5} more`}
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stepper */}
      <div className="flex flex-wrap gap-2">
        {steps.map((step, index) => {
          const isActive = step.id === activeStep;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setActiveStep(step.id)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-primary bg-primary-50 text-primary'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs">
                {index + 1}
              </span>
              {step.label}
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <Card>
        <CardContent className="p-6">
          {activeStep === 'personal' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">Personal Information</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">First Name</label>
                  <Input
                    value={resume.personal?.firstName || ''}
                    onChange={(e) => updatePersonal('firstName', e.target.value)}
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Last Name</label>
                  <Input
                    value={resume.personal?.lastName || ''}
                    onChange={(e) => updatePersonal('lastName', e.target.value)}
                    placeholder="Doe"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                  <Input
                    type="email"
                    value={resume.personal?.email || ''}
                    onChange={(e) => updatePersonal('email', e.target.value)}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
                  <Input
                    value={resume.personal?.phone || ''}
                    onChange={(e) => updatePersonal('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
            </div>
          )}

          {activeStep === 'summary' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Professional Summary</h3>
                <Button variant="outline" size="sm" className="gap-1">
                  <Sparkles className="h-4 w-4" />
                  Improve with AI
                </Button>
              </div>
              <Textarea
                value={resume.summary || ''}
                onChange={(e) => updateResumeField('summary', e.target.value)}
                placeholder="Write a brief summary of your professional background and key strengths..."
                className="min-h-[150px]"
              />
            </div>
          )}

          {activeStep === 'education' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Education</h3>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    const newEducation = {
                      id: Date.now().toString(),
                      level: 'UG' as const,
                      institution: '',
                      board: '',
                      yearOfCompletion: '',
                      percentage: '',
                    };
                    updateResumeField('education', [...resume.education, newEducation]);
                  }}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add Education
                </Button>
              </div>
              
              {resume.education.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
                  <p className="text-slate-500">No education added yet</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Add your 10th, 12th, UG, and PG details
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {resume.education.map((edu, index) => (
                    <Card key={edu.id} className="border-slate-200">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-slate-900">Education #{index + 1}</h4>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const newEducation = resume.education.filter(e => e.id !== edu.id);
                              updateResumeField('education', newEducation);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Level</label>
                            <select
                              value={edu.level}
                              onChange={(e) => {
                                const newEducation = [...resume.education];
                                newEducation[index] = { ...edu, level: e.target.value as '10th' | '12th' | 'UG' | 'PG' };
                                updateResumeField('education', newEducation);
                              }}
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                              <option value="10th">10th Grade</option>
                              <option value="12th">12th Grade</option>
                              <option value="UG">Undergraduate (UG)</option>
                              <option value="PG">Postgraduate (PG)</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Institution</label>
                            <Input
                              value={edu.institution}
                              onChange={(e) => {
                                const newEducation = [...resume.education];
                                newEducation[index] = { ...edu, institution: e.target.value };
                                updateResumeField('education', newEducation);
                              }}
                              placeholder="School/College Name"
                            />
                          </div>
                          
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Board/University</label>
                            <Input
                              value={edu.board}
                              onChange={(e) => {
                                const newEducation = [...resume.education];
                                newEducation[index] = { ...edu, board: e.target.value };
                                updateResumeField('education', newEducation);
                              }}
                              placeholder="CBSE, State Board, VTU, etc."
                            />
                          </div>
                          
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Year of Completion</label>
                            <Input
                              value={edu.yearOfCompletion}
                              onChange={(e) => {
                                const newEducation = [...resume.education];
                                newEducation[index] = { ...edu, yearOfCompletion: e.target.value };
                                updateResumeField('education', newEducation);
                              }}
                              placeholder="2024"
                            />
                          </div>
                          
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Percentage/CGPA</label>
                            <Input
                              value={edu.percentage || edu.cgpa || ''}
                              onChange={(e) => {
                                const newEducation = [...resume.education];
                                newEducation[index] = { ...edu, percentage: e.target.value };
                                updateResumeField('education', newEducation);
                              }}
                              placeholder="85% or 8.5 CGPA"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeStep === 'projects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Projects</h3>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    const newProject = {
                      id: Date.now().toString(),
                      title: '',
                      description: '',
                      technologies: [],
                      duration: '',
                      link: '',
                    };
                    updateResumeField('projects', [...resume.projects, newProject]);
                  }}
                  className="gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add Project
                </Button>
              </div>
              
              {resume.projects.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
                  <p className="text-slate-500">No projects added yet</p>
                  <p className="mt-2 text-sm text-slate-400">
                    Add your key projects with descriptions and technologies
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {resume.projects.map((proj, index) => (
                    <Card key={proj.id} className="border-slate-200">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-slate-900">Project #{index + 1}</h4>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const newProjects = resume.projects.filter(p => p.id !== proj.id);
                              updateResumeField('projects', newProjects);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Project Title</label>
                            <Input
                              value={proj.title}
                              onChange={(e) => {
                                const newProjects = [...resume.projects];
                                newProjects[index] = { ...proj, title: e.target.value };
                                updateResumeField('projects', newProjects);
                              }}
                              placeholder="E-commerce Website"
                            />
                          </div>
                          
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                            <Textarea
                              value={proj.description}
                              onChange={(e) => {
                                const newProjects = [...resume.projects];
                                newProjects[index] = { ...proj, description: e.target.value };
                                updateResumeField('projects', newProjects);
                              }}
                              placeholder="Brief description of the project..."
                              className="min-h-[80px]"
                            />
                          </div>
                          
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-sm font-medium text-slate-700">Duration</label>
                              <Input
                                value={proj.duration}
                                onChange={(e) => {
                                  const newProjects = [...resume.projects];
                                  newProjects[index] = { ...proj, duration: e.target.value };
                                  updateResumeField('projects', newProjects);
                                }}
                                placeholder="3 months, Jan 2024 - Mar 2024"
                              />
                            </div>
                            
                            <div>
                              <label className="mb-1 block text-sm font-medium text-slate-700">Project Link (Optional)</label>
                              <Input
                                value={proj.link || ''}
                                onChange={(e) => {
                                  const newProjects = [...resume.projects];
                                  newProjects[index] = { ...proj, link: e.target.value };
                                  updateResumeField('projects', newProjects);
                                }}
                                placeholder="https://github.com/..."
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Technologies Used</label>
                            <div className="flex flex-wrap gap-2 mb-2">
                              {proj.technologies.map((tech, techIndex) => (
                                <Badge key={tech} variant="secondary" className="gap-1">
                                  {tech}
                                  <button 
                                    onClick={() => {
                                      const newProjects = [...resume.projects];
                                      newProjects[index] = {
                                        ...proj,
                                        technologies: proj.technologies.filter((_, i) => i !== techIndex)
                                      };
                                      updateResumeField('projects', newProjects);
                                    }}
                                    className="ml-1"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </Badge>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <Input
                                placeholder="Add technology (e.g., React, Node.js)"
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter') {
                                    const value = (e.target as HTMLInputElement).value.trim();
                                    if (value && !proj.technologies.includes(value)) {
                                      const newProjects = [...resume.projects];
                                      newProjects[index] = {
                                        ...proj,
                                        technologies: [...proj.technologies, value]
                                      };
                                      updateResumeField('projects', newProjects);
                                      (e.target as HTMLInputElement).value = '';
                                    }
                                  }
                                }}
                              />
                              <Button 
                                size="sm"
                                onClick={(e) => {
                                  const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement;
                                  const value = input?.value.trim();
                                  if (value && !proj.technologies.includes(value)) {
                                    const newProjects = [...resume.projects];
                                    newProjects[index] = {
                                      ...proj,
                                      technologies: [...proj.technologies, value]
                                    };
                                    updateResumeField('projects', newProjects);
                                    input.value = '';
                                  }
                                }}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeStep === 'skills' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Skills</h3>
                {suggestedSkills.length > 0 && (
                  <Badge variant="warning" className="gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {suggestedSkills.length} Suggested from JD
                  </Badge>
                )}
              </div>
              
              {/* Suggested Skills Alert */}
              {suggestedSkills.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800 mb-2">
                    Skills missing from your resume (suggested from JD analysis):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedSkills.map(skill => (
                      <Button
                        key={skill}
                        size="sm"
                        variant="outline"
                        className="gap-1 text-xs"
                        onClick={() => addSkill(skill, 'technical')}
                      >
                        <Plus className="h-3 w-3" />
                        {skill}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Technical Skills */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Technical Skills</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {resume.skills.technical.map(skill => (
                    <Badge key={skill} variant="secondary" className="gap-1">
                      {skill}
                      <button onClick={() => removeSkill(skill, 'technical')} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a technical skill..."
                    onKeyPress={(e) => e.key === 'Enter' && addSkill(newSkill, 'technical')}
                  />
                  <Button onClick={() => addSkill(newSkill, 'technical')} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Soft Skills */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Soft Skills</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {resume.skills.soft.map(skill => (
                    <Badge key={skill} variant="secondary" className="gap-1">
                      {skill}
                      <button onClick={() => removeSkill(skill, 'soft')} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Tools */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Tools & Technologies</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {resume.skills.tools.map(skill => (
                    <Badge key={skill} variant="secondary" className="gap-1">
                      {skill}
                      <button onClick={() => removeSkill(skill, 'tools')} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeStep === 'templates' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">Choose a Template & Download</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {templates.map((template) => {
                  const PreviewComponent = template.preview;
                  return (
                    <div
                      key={template.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 transition-all hover:shadow-lg hover:border-primary/30"
                    >
                      {/* Template Preview Image */}
                      <div className={`h-40 rounded-lg bg-gradient-to-br ${template.color} p-0.5`}>
                        <div className="h-full w-full overflow-hidden rounded-[7px] bg-white">
                          <PreviewComponent />
                        </div>
                      </div>
                      
                      {/* Template Info */}
                      <div className="mt-4">
                        <h4 className="font-semibold text-slate-900">{template.title}</h4>
                        <p className="mt-1 text-sm text-slate-500">{template.description}</p>
                      </div>
                      
                      {/* Features */}
                      <ul className="mt-3 space-y-1">
                        {template.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-1.5 text-xs text-slate-400">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                      
                      {/* Action Buttons */}
                      <div className="mt-4 flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1 gap-1"
                          onClick={() => openPreview(template.id)}
                        >
                          <Eye className="h-4 w-4" />
                          Preview
                        </Button>
                        <Button
                          className={`flex-1 gap-1 bg-gradient-to-r ${template.color} text-white border-0`}
                          onClick={() => handleDownloadResume(template.id)}
                          disabled={generating}
                        >
                          <Download className="h-4 w-4" />
                          {generating ? '...' : 'Download'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Preview Modal */}
          {previewOpen && previewTemplate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-200 p-4">
                  <h3 className="text-lg font-semibold text-slate-900">Resume Preview</h3>
                  <button
                    onClick={closePreview}
                    className="rounded-lg p-2 hover:bg-slate-100"
                  >
                    <XCircle className="h-5 w-5 text-slate-500" />
                  </button>
                </div>
                <div className="max-h-[70vh] overflow-y-auto bg-slate-50 p-8">
                  {/* Resume Preview Content */}
                  <div className="mx-auto max-w-2xl rounded-lg bg-white p-8 shadow-sm">
                    {/* Header */}
                    <div className="border-b-2 border-primary pb-4">
                      <h1 className="text-2xl font-bold text-slate-900">
                        {resume.personal.firstName} {resume.personal.lastName}
                      </h1>
                      <p className="mt-1 text-slate-600">
                        {resume.personal.email} {resume.personal.phone && `| ${resume.personal.phone}`}
                      </p>
                      {(resume.personal.linkedIn || resume.personal.github) && (
                        <p className="mt-1 text-sm text-slate-500">
                          {resume.personal.linkedIn && `LinkedIn: ${resume.personal.linkedIn}`}
                          {resume.personal.linkedIn && resume.personal.github && ' | '}
                          {resume.personal.github && `GitHub: ${resume.personal.github}`}
                        </p>
                      )}
                    </div>

                    {/* Summary */}
                    {resume.summary && (
                      <div className="mt-4">
                        <h2 className="text-lg font-semibold text-primary">Professional Summary</h2>
                        <p className="mt-2 text-sm text-slate-700">{resume.summary}</p>
                      </div>
                    )}

                    {/* Skills */}
                    <div className="mt-4">
                      <h2 className="text-lg font-semibold text-primary">Skills</h2>
                      {resume.skills.technical.length > 0 && (
                        <p className="mt-2 text-sm text-slate-700">
                          <span className="font-medium">Technical:</span> {resume.skills.technical.join(', ')}
                        </p>
                      )}
                      {resume.skills.soft.length > 0 && (
                        <p className="mt-1 text-sm text-slate-700">
                          <span className="font-medium">Soft Skills:</span> {resume.skills.soft.join(', ')}
                        </p>
                      )}
                      {resume.skills.tools.length > 0 && (
                        <p className="mt-1 text-sm text-slate-700">
                          <span className="font-medium">Tools:</span> {resume.skills.tools.join(', ')}
                        </p>
                      )}
                    </div>

                    {/* Education */}
                    {resume.education.length > 0 && (
                      <div className="mt-4">
                        <h2 className="text-lg font-semibold text-primary">Education</h2>
                        {resume.education.map((edu) => (
                          <div key={edu.id} className="mt-2">
                            <p className="font-medium text-slate-900">{edu.level} - {edu.institution}</p>
                            <p className="text-sm text-slate-600">
                              {edu.board} | {edu.yearOfCompletion}
                              {edu.percentage && ` | ${edu.percentage}%`}
                              {edu.cgpa && ` | CGPA: ${edu.cgpa}`}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Projects */}
                    {resume.projects.length > 0 && (
                      <div className="mt-4">
                        <h2 className="text-lg font-semibold text-primary">Projects</h2>
                        {resume.projects.map((proj) => (
                          <div key={proj.id} className="mt-2">
                            <p className="font-medium text-slate-900">{proj.title}</p>
                            <p className="text-sm text-slate-700">{proj.description}</p>
                            <p className="text-xs text-slate-500">
                              Technologies: {proj.technologies.join(', ')} | Duration: {proj.duration}
                            </p>
                            {proj.link && (
                              <p className="text-xs text-primary">Link: {proj.link}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-3 border-t border-slate-200 p-4">
                  <Button variant="outline" onClick={closePreview}>
                    Close
                  </Button>
                  <Button
                    onClick={() => {
                      handleDownloadResume(previewTemplate);
                      closePreview();
                    }}
                    disabled={generating}
                    className="gap-1"
                  >
                    <Download className="h-4 w-4" />
                    {generating ? 'Generating...' : 'Download PDF'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="mt-6 flex justify-between border-t pt-4">
            <Button
              variant="outline"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            {currentIndex < steps.length - 1 && (
              <Button onClick={goNext} className="gap-1">
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
