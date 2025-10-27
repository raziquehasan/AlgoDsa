import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Play, 
  Save, 
  RotateCcw, 
  Lightbulb, 
  CheckCircle, 
  XCircle,
  Clock,
  Zap,
  Eye,
  EyeOff
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getDifficultyColor, getStatusColor, formatExecutionTime, formatMemoryUsage } from '../lib/utils';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProblemDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const { isDark } = useTheme();
  
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [activeTab, setActiveTab] = useState('description');
  const [submission, setSubmission] = useState(null);
  const [hints, setHints] = useState([]);
  const [showHints, setShowHints] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);

  const languages = [
    { value: 'javascript', label: 'JavaScript', extension: 'js' },
    { value: 'python', label: 'Python', extension: 'py' },
    { value: 'java', label: 'Java', extension: 'java' },
    { value: 'cpp', label: 'C++', extension: 'cpp' },
    { value: 'c', label: 'C', extension: 'c' }
  ];

  useEffect(() => {
    fetchProblem();
  }, [slug]);

  useEffect(() => {
    if (problem && problem.starterCode) {
      setCode(problem.starterCode[language] || '// Write your solution here');
    }
  }, [problem, language]);

  const fetchProblem = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/problems/${slug}`);
      setProblem(response.data.problem);
      
      // Set initial language based on user preference or default
      const preferredLang = user?.profile?.preferredLanguage || 'javascript';
      setLanguage(preferredLang);
    } catch (err) {
      console.error('Problem fetch error:', err);
      toast.error('Failed to load problem');
    } finally {
      setLoading(false);
    }
  };

  const fetchHints = async () => {
    try {
      const response = await axios.get(`/problems/${slug}/hints`);
      setHints(response.data.hints);
      setShowHints(true);
    } catch (err) {
      console.error('Hints fetch error:', err);
      toast.error('Failed to load hints');
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Please login to submit solutions');
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code before submitting');
      return;
    }

    try {
      setSubmitting(true);
      const response = await axios.post('/submissions', {
        problemId: problem._id,
        code,
        language
      });

      setSubmission(response.data.submission);
      setActiveTab('results');
      
      if (response.data.submission.status === 'Accepted') {
        toast.success('Solution accepted! 🎉');
      } else {
        toast.error(`Submission failed: ${response.data.submission.status}`);
      }
    } catch (err) {
      console.error('Submission error:', err);
      toast.error('Failed to submit solution');
    } finally {
      setSubmitting(false);
    }
  };

  const resetCode = () => {
    if (problem && problem.starterCode) {
      setCode(problem.starterCode[language] || '// Write your solution here');
    }
  };

  const revealNextHint = () => {
    if (revealedHints < hints.length) {
      setRevealedHints(revealedHints + 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Problem Not Found</h2>
          <p className="text-muted-foreground mb-4">The problem you're looking for doesn't exist.</p>
          <Link to="/problems">
            <Button>Browse Problems</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <Link 
            to="/problems"
            className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Problems
          </Link>
          
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                {problem.isSolved && (
                  <CheckCircle className="w-6 h-6 text-green-500" />
                )}
                <h1 className="text-3xl font-bold text-foreground">{problem.title}</h1>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
                  {problem.difficulty}
                </span>
                <span className="text-muted-foreground">
                  {problem.topic.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <div className="flex items-center text-muted-foreground">
                  <Zap className="w-4 h-4 mr-1" />
                  {problem.xpReward} XP
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
          {/* Left Panel - Problem Description */}
          <div className="bg-card rounded-lg border border-border overflow-hidden flex flex-col">
            {/* Tabs */}
            <div className="border-b border-border">
              <div className="flex">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'description'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Description
                </button>
                <button
                  onClick={() => setActiveTab('submissions')}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'submissions'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Submissions
                </button>
                {submission && (
                  <button
                    onClick={() => setActiveTab('results')}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === 'results'
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Results
                  </button>
                )}
              </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'description' && (
                <div className="space-y-6">
                  {/* Problem Description */}
                  <div>
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <div className="whitespace-pre-wrap text-card-foreground">
                        {problem.description}
                      </div>
                    </div>
                  </div>

                  {/* Examples */}
                  {problem.examples && problem.examples.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-card-foreground mb-3">Examples</h3>
                      <div className="space-y-4">
                        {problem.examples.map((example, index) => (
                          <div key={index} className="bg-muted/50 rounded-lg p-4">
                            <div className="space-y-2">
                              <div>
                                <span className="font-medium text-card-foreground">Input: </span>
                                <code className="bg-muted px-2 py-1 rounded text-sm">
                                  {example.input}
                                </code>
                              </div>
                              <div>
                                <span className="font-medium text-card-foreground">Output: </span>
                                <code className="bg-muted px-2 py-1 rounded text-sm">
                                  {example.output}
                                </code>
                              </div>
                              {example.explanation && (
                                <div>
                                  <span className="font-medium text-card-foreground">Explanation: </span>
                                  <span className="text-muted-foreground">{example.explanation}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Constraints */}
                  {problem.constraints && (
                    <div>
                      <h3 className="text-lg font-semibold text-card-foreground mb-3">Constraints</h3>
                      <div className="bg-muted/50 rounded-lg p-4">
                        <pre className="text-sm text-card-foreground whitespace-pre-wrap">
                          {problem.constraints}
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* Hints */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-card-foreground">Hints</h3>
                      {!showHints ? (
                        <Button variant="outline" size="sm" onClick={fetchHints}>
                          <Lightbulb className="w-4 h-4 mr-2" />
                          Show Hints
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => setShowHints(false)}>
                          <EyeOff className="w-4 h-4 mr-2" />
                          Hide Hints
                        </Button>
                      )}
                    </div>
                    
                    {showHints && (
                      <div className="space-y-3">
                        {hints.slice(0, revealedHints).map((hint, index) => (
                          <div key={index} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                            <div className="flex items-start">
                              <Lightbulb className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-2 mt-0.5" />
                              <div>
                                <div className="font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                                  Hint {index + 1}
                                </div>
                                <div className="text-yellow-700 dark:text-yellow-300">
                                  {hint.content}
                                </div>
                                {hint.codeSnippet && (
                                  <pre className="mt-2 bg-yellow-100 dark:bg-yellow-900/40 p-2 rounded text-sm">
                                    {hint.codeSnippet}
                                  </pre>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {revealedHints < hints.length && (
                          <Button variant="outline" size="sm" onClick={revealNextHint}>
                            <Eye className="w-4 h-4 mr-2" />
                            Reveal Next Hint ({revealedHints + 1}/{hints.length})
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'submissions' && (
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground mb-4">Your Submissions</h3>
                  {problem.userSubmissions && problem.userSubmissions.length > 0 ? (
                    <div className="space-y-3">
                      {problem.userSubmissions.map((sub, index) => (
                        <div key={index} className="bg-muted/50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(sub.status)}`}>
                              {sub.status}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {new Date(sub.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>{sub.language}</span>
                            {sub.executionTime && (
                              <span>{formatExecutionTime(sub.executionTime)}</span>
                            )}
                            {sub.memoryUsage && (
                              <span>{formatMemoryUsage(sub.memoryUsage)}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No submissions yet</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'results' && submission && (
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground mb-4">Submission Results</h3>
                  
                  {/* Overall Status */}
                  <div className="bg-muted/50 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(submission.status)}`}>
                        {submission.status}
                      </span>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        {submission.executionTime && (
                          <span>{formatExecutionTime(submission.executionTime)}</span>
                        )}
                        {submission.memoryUsage && (
                          <span>{formatMemoryUsage(submission.memoryUsage)}</span>
                        )}
                      </div>
                    </div>
                    
                    {submission.passedTestCases !== undefined && (
                      <div className="text-sm text-muted-foreground">
                        Passed {submission.passedTestCases} / {submission.totalTestCases} test cases
                      </div>
                    )}
                  </div>

                  {/* Test Results */}
                  {submission.testResults && submission.testResults.length > 0 && (
                    <div>
                      <h4 className="font-medium text-card-foreground mb-3">Test Cases</h4>
                      <div className="space-y-2">
                        {submission.testResults.map((result, index) => (
                          <div key={index} className="bg-muted/50 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">Test Case {index + 1}</span>
                              <div className="flex items-center">
                                {result.status === 'Passed' ? (
                                  <CheckCircle className="w-4 h-4 text-green-500" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-500" />
                                )}
                              </div>
                            </div>
                            
                            {result.status !== 'Passed' && (
                              <div className="space-y-2 text-sm">
                                <div>
                                  <span className="font-medium">Input: </span>
                                  <code className="bg-muted px-2 py-1 rounded">{result.input}</code>
                                </div>
                                <div>
                                  <span className="font-medium">Expected: </span>
                                  <code className="bg-muted px-2 py-1 rounded">{result.expectedOutput}</code>
                                </div>
                                <div>
                                  <span className="font-medium">Your Output: </span>
                                  <code className="bg-muted px-2 py-1 rounded">{result.actualOutput}</code>
                                </div>
                                {result.errorMessage && (
                                  <div>
                                    <span className="font-medium text-destructive">Error: </span>
                                    <span className="text-destructive">{result.errorMessage}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Code Editor */}
          <div className="bg-card rounded-lg border border-border overflow-hidden flex flex-col">
            {/* Editor Header */}
            <div className="border-b border-border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="px-3 py-2 border border-input bg-background rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {languages.map(lang => (
                      <option key={lang.value} value={lang.value}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={resetCode}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                  <Button 
                    onClick={handleSubmit} 
                    disabled={submitting || !user}
                    size="sm"
                  >
                    {submitting ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Running...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Submit
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Code Editor */}
            <div className="flex-1">
              <Editor
                height="100%"
                language={language === 'cpp' ? 'cpp' : language}
                value={code}
                onChange={(value) => setCode(value || '')}
                theme={isDark ? 'vs-dark' : 'light'}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemDetail;
