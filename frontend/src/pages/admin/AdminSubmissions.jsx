import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  Code,
  User,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import adminAxios from '../../utils/adminAxios';

const AdminSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    language: '',
    problemId: '',
    userId: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalSubmissions: 0
  });
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showCodeModal, setShowCodeModal] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, [filters, pagination.currentPage]);

  const fetchSubmissions = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.currentPage,
        limit: 20,
        ...filters
      });

      const response = await adminAxios.get(`/admin/submissions?${params}`);
      
      setSubmissions(response.data.submissions);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Submissions error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      
      toast.error('Failed to fetch submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Accepted': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'Wrong Answer': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'Time Limit Exceeded': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'Memory Limit Exceeded': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'Runtime Error': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'Compilation Error': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400';
      case 'Pending': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Accepted': return <CheckCircle className="w-4 h-4" />;
      case 'Wrong Answer': return <XCircle className="w-4 h-4" />;
      case 'Time Limit Exceeded': return <Clock className="w-4 h-4" />;
      case 'Memory Limit Exceeded': return <AlertCircle className="w-4 h-4" />;
      case 'Runtime Error': return <XCircle className="w-4 h-4" />;
      case 'Compilation Error': return <XCircle className="w-4 h-4" />;
      case 'Pending': return <Clock className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const formatExecutionTime = (time) => {
    if (!time) return 'N/A';
    return `${time}ms`;
  };

  const formatMemoryUsage = (memory) => {
    if (!memory) return 'N/A';
    return `${(memory / 1024).toFixed(2)} MB`;
  };

  const handleViewCode = (submission) => {
    setSelectedSubmission(submission);
    setShowCodeModal(true);
  };

  const exportSubmissions = async () => {
    try {
      const params = new URLSearchParams(filters);
      const response = await adminAxios.get(`/admin/submissions/export?${params}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `submissions_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Submissions exported successfully');
    } catch (error) {
      toast.error('Failed to export submissions');
      console.error('Export error:', error);
    }
  };

  const handleDeleteSubmission = async (submissionId) => {
    if (!window.confirm('Are you sure you want to delete this submission? This action cannot be undone.')) {
      return;
    }

    try {
      await adminAxios.delete(`/admin/submissions/${submissionId}`);
      toast.success('Submission deleted successfully');
      fetchSubmissions(); // Refresh the list
    } catch (error) {
      toast.error('Failed to delete submission');
      console.error('Delete error:', error);
    }
  };

  const SubmissionRow = ({ submission }) => (
    <tr className="border-b border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50">
      <td className="px-6 py-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
            <Code className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="font-medium text-slate-900 dark:text-white">
              {submission.userId?.username || 'Unknown User'}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              ID: {submission._id.slice(-8)}
            </p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <div>
          <p className="font-medium text-slate-900 dark:text-white">
            {submission.problemId?.title || 'Unknown Problem'}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {submission.problemId?.slug}
          </p>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center">
          <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(submission.status)}`}>
            {getStatusIcon(submission.status)}
            <span className="ml-1">{submission.status}</span>
          </span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300">
          {submission.language}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          <p>Time: {formatExecutionTime(submission.executionTime)}</p>
          <p>Memory: {formatMemoryUsage(submission.memoryUsage)}</p>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          <p>{new Date(submission.createdAt).toLocaleDateString()}</p>
          <p>{new Date(submission.createdAt).toLocaleTimeString()}</p>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleViewCode(submission)}
            className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
            title="View Code"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteSubmission(submission._id)}
            className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
            title="Delete Submission"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );

  const CodeModal = () => (
    showCodeModal && selectedSubmission && (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowCodeModal(false)}></div>
          
          <div className="inline-block w-full max-w-4xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-slate-800 shadow-xl rounded-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-slate-900 dark:text-white">
                Submission Code - {selectedSubmission.problemId?.title}
              </h3>
              <button
                onClick={() => setShowCodeModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="mb-4 p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-slate-600 dark:text-slate-400">User:</span>
                  <span className="ml-2 text-slate-900 dark:text-white">{selectedSubmission.userId?.username}</span>
                </div>
                <div>
                  <span className="font-medium text-slate-600 dark:text-slate-400">Language:</span>
                  <span className="ml-2 text-slate-900 dark:text-white">{selectedSubmission.language}</span>
                </div>
                <div>
                  <span className="font-medium text-slate-600 dark:text-slate-400">Status:</span>
                  <span className={`ml-2 inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedSubmission.status)}`}>
                    {selectedSubmission.status}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-slate-600 dark:text-slate-400">Submitted:</span>
                  <span className="ml-2 text-slate-900 dark:text-white">
                    {new Date(selectedSubmission.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-sm text-slate-100">
                <code>{selectedSubmission.code}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    )
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Submissions Management
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Monitor and manage all user submissions
            </p>
          </div>
          <Button
            onClick={exportSubmissions}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by user or problem..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="Accepted">Accepted</option>
              <option value="Wrong Answer">Wrong Answer</option>
              <option value="Time Limit Exceeded">Time Limit Exceeded</option>
              <option value="Memory Limit Exceeded">Memory Limit Exceeded</option>
              <option value="Runtime Error">Runtime Error</option>
              <option value="Compilation Error">Compilation Error</option>
              <option value="Pending">Pending</option>
            </select>

            <select
              value={filters.language}
              onChange={(e) => handleFilterChange('language', e.target.value)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            >
              <option value="">All Languages</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
            </select>

            <input
              type="text"
              placeholder="Problem ID..."
              value={filters.problemId}
              onChange={(e) => handleFilterChange('problemId', e.target.value)}
              className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />

            <Button
              onClick={() => {
                setFilters({ search: '', status: '', language: '', problemId: '', userId: '' });
                setPagination(prev => ({ ...prev, currentPage: 1 }));
              }}
              variant="outline"
            >
              <Filter className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Submissions Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Problem
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Language
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Performance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Submitted
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <SubmissionRow key={submission._id} submission={submission} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Showing {((pagination.currentPage - 1) * 20) + 1} to {Math.min(pagination.currentPage * 20, pagination.totalSubmissions)} of {pagination.totalSubmissions} submissions
                </p>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
                    disabled={pagination.currentPage === 1}
                    variant="outline"
                    size="sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  <Button
                    onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
                    disabled={pagination.currentPage === pagination.totalPages}
                    variant="outline"
                    size="sm"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Code Modal */}
        <CodeModal />
      </div>
    </div>
  );
};

export default AdminSubmissions;
