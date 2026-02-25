import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, AlertCircle, ArrowRight, RotateCcw, Trophy } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Button, Progress, Badge } from '../components/ui';
import { useJobs } from '../contexts';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  category: 'DSA' | 'Aptitude' | 'System Design' | 'Communication';
}

const questions: Question[] = [
  {
    id: 1,
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(n²)"],
    correctAnswer: 1,
    category: "DSA"
  },
  {
    id: 2,
    question: "Which data structure uses LIFO (Last In First Out) principle?",
    options: ["Queue", "Stack", "Array", "Linked List"],
    correctAnswer: 1,
    category: "DSA"
  },
  {
    id: 3,
    question: "If 20% of a number is 40, what is the number?",
    options: ["100", "200", "400", "800"],
    correctAnswer: 1,
    category: "Aptitude"
  },
  {
    id: 4,
    question: "Which HTTP status code indicates a successful request?",
    options: ["200", "404", "500", "301"],
    correctAnswer: 0,
    category: "System Design"
  },
  {
    id: 5,
    question: "What is the primary purpose of a load balancer?",
    options: [
      "To store data",
      "To distribute traffic across multiple servers",
      "To encrypt data",
      "To cache responses"
    ],
    correctAnswer: 1,
    category: "System Design"
  }
];

const TEST_DURATION = 300; // 5 minutes in seconds

export function TestPage() {
  const navigate = useNavigate();
  const { recordActivity, updatePlacementScore, data } = useJobs();
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION);
  const [testState, setTestState] = useState<'intro' | 'running' | 'completed'>('intro');
  const [score, setScore] = useState(0);

  useEffect(() => {
    recordActivity('/test', 'view');
  }, [recordActivity]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startTest = () => {
    setTestState('running');
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setTimeLeft(TEST_DURATION);
    setScore(0);
  };

  const completeTest = useCallback(() => {
    let correctCount = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });
    
    const finalScore = Math.round((correctCount / questions.length) * 100);
    setScore(finalScore);
    setTestState('completed');
    
    // Update placement score - Practice Completion component
    const practiceBonus = Math.min(20, correctCount * 4); // Max 20 points per test
    
    updatePlacementScore({
      breakdown: {
        ...data.placementScore.breakdown,
        practiceCompletion: Math.min(100, data.placementScore.breakdown.practiceCompletion + practiceBonus),
      }
    });
    
    // Save test history for score calculation
    const testHistory = JSON.parse(localStorage.getItem('testHistory') || '[]');
    testHistory.push({ date: new Date().toISOString(), score: finalScore });
    localStorage.setItem('testHistory', JSON.stringify(testHistory.slice(-10))); // Keep last 10
  }, [selectedAnswers, data.placementScore.breakdown, updatePlacementScore]);

  // Strict Timer effect - runs every 100ms for accuracy
  useEffect(() => {
    if (testState !== 'running') return;
    
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, TEST_DURATION - elapsed);
      
      setTimeLeft(remaining);
      
      if (remaining <= 0) {
        completeTest();
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [testState, completeTest]);

  // Warning when time is running low
  const getTimeWarning = () => {
    if (timeLeft <= 30) return { text: 'CRITICAL', color: 'text-red-600 bg-red-100 animate-pulse' };
    if (timeLeft <= 60) return { text: 'WARNING', color: 'text-orange-600 bg-orange-100' };
    if (timeLeft <= 120) return { text: 'HURRY', color: 'text-amber-600 bg-amber-100' };
    return null;
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questions[currentQuestion].id]: answerIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      completeTest();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const getScoreMessage = () => {
    if (score >= 80) return { message: 'Excellent!', color: 'text-green-600', icon: Trophy };
    if (score >= 60) return { message: 'Good job!', color: 'text-amber-600', icon: CheckCircle };
    return { message: 'Keep practicing!', color: 'text-red-600', icon: AlertCircle };
  };

  if (testState === 'intro') {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Placement Readiness Test</h2>
          <p className="text-slate-600 mt-2">
            Test your skills with 5 MCQ questions in 5 minutes
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <Clock className="h-5 w-5 text-blue-600" />
                <span className="text-sm text-blue-800">
                  <strong>Duration:</strong> 5 minutes (300 seconds)
                </span>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm text-green-800">
                  <strong>Questions:</strong> 5 MCQ questions
                </span>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                <span className="text-sm text-amber-800">
                  <strong>Categories:</strong> DSA, Aptitude, System Design
                </span>
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="font-medium text-slate-900 mb-2">Test Rules:</h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  <li>• Answer all 5 questions within 5 minutes</li>
                  <li>• You can navigate between questions</li>
                  <li>• Test will auto-submit when time runs out</li>
                  <li>• Scores will update your readiness profile</li>
                </ul>
              </div>

              <Button onClick={startTest} className="w-full gap-2 mt-4">
                Start Test
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (testState === 'completed') {
    const { message, color, icon: Icon } = getScoreMessage();
    const correctAnswers = questions.filter(q => selectedAnswers[q.id] === q.correctAnswer).length;

    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Test Completed!</h2>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <div className={`inline-flex items-center justify-center h-20 w-20 rounded-full bg-slate-100`}>
                <Icon className={`h-10 w-10 ${color}`} />
              </div>
              
              <div>
                <p className={`text-4xl font-bold ${color}`}>{score}%</p>
                <p className="text-lg font-medium text-slate-700 mt-1">{message}</p>
                <p className="text-sm text-slate-500">
                  You got {correctAnswers} out of {questions.length} questions correct
                </p>
              </div>

              <div className="border-t pt-4 mt-4">
                <h3 className="font-medium text-slate-900 mb-3">Question Review:</h3>
                <div className="space-y-2">
                  {questions.map((q, idx) => (
                    <div key={q.id} className="flex items-center gap-3 text-sm">
                      {selectedAnswers[q.id] === q.correctAnswer ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span className="flex-1 text-left">Question {idx + 1}</span>
                      <Badge variant="secondary" className="text-xs">{q.category}</Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={startTest} variant="outline" className="flex-1 gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Retake Test
                </Button>
                <Button onClick={() => navigate('/dashboard')} className="flex-1 gap-2">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Running test state
  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const isAnswered = selectedAnswers[currentQ.id] !== undefined;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header with strict timer */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Question {currentQuestion + 1} of {questions.length}</h2>
          <p className="text-sm text-slate-500">{currentQ.category}</p>
        </div>
        <div className="flex items-center gap-3">
          {getTimeWarning() && (
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getTimeWarning()?.color}`}>
              {getTimeWarning()?.text}
            </span>
          )}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 ${
            timeLeft <= 30 ? 'bg-red-100 text-red-700 border-red-300 animate-pulse' : 
            timeLeft <= 60 ? 'bg-orange-100 text-orange-700 border-orange-300' :
            'bg-slate-100 text-slate-700 border-slate-300'
          }`}>
            <Clock className="h-5 w-5" />
            <span className="font-mono font-bold text-lg">{formatTime(timeLeft)}</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <Progress value={progress} className="h-2" />

      {/* Question Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg leading-relaxed">{currentQ.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {currentQ.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswerSelect(idx)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                selectedAnswers[currentQ.id] === idx
                  ? 'border-primary bg-primary-50'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-medium ${
                  selectedAnswers[currentQ.id] === idx
                    ? 'bg-primary text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-slate-700">{option}</span>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>
        
        <div className="flex gap-2">
          {currentQuestion === questions.length - 1 ? (
            <Button onClick={completeTest} disabled={!isAnswered}>
              Submit Test
            </Button>
          ) : (
            <Button onClick={handleNext} disabled={!isAnswered}>
              Next
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </div>

      {/* Question Navigator */}
      <div className="flex justify-center gap-2 pt-4">
        {questions.map((q, idx) => (
          <button
            key={q.id}
            onClick={() => setCurrentQuestion(idx)}
            className={`h-8 w-8 rounded-full text-sm font-medium transition-colors ${
              currentQuestion === idx
                ? 'bg-primary text-white'
                : selectedAnswers[q.id] !== undefined
                ? 'bg-green-100 text-green-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {idx + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
