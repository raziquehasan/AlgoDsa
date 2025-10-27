import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  Code, 
  TrendingUp, 
  Activity,
  PieChart,
  BarChart3,
  Calendar
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import adminAxios from '../../utils/adminAxios';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentSubmissions, setRecentSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await adminAxios.get('/admin/dashboard');
      
      setStats(response.data.stats);
      setRecentSubmissions(response.data.recentSubmissions);
    } catch (error) {
      console.error('Dashboard error details:', {
        status: error.response?.status,
        message: error.response?.data?.message,
        data: error.response?.data
      });
      
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, change }) => (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
          {change && (
            <p className={`text-sm mt-1 ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change > 0 ? '+' : ''}{change}% from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  const DifficultyChart = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center">
          <PieChart className="w-5 h-5 mr-2" />
          Problems by Difficulty
        </h3>
        <div className="space-y-3">
          {data.map((item, index) => {
            const percentage = ((item.count / total) * 100).toFixed(1);
            const colors = ['bg-green-500', 'bg-yellow-500', 'bg-red-500'];
            
            return (
              <div key={item._id} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full ${colors[index]} mr-3`}></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {item._id}
                  </span>
                </div>
                <div className="flex items-center">
                  <span className="text-sm text-slate-600 dark:text-slate-400 mr-2">
                    {item.count}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-500">
                    ({percentage}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const TopicChart = ({ data }) => (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center">
        <BarChart3 className="w-5 h-5 mr-2" />
        Problems by Topic
      </h3>
      <div className="space-y-3">
        {data.slice(0, 6).map((item, index) => {
          const maxCount = Math.max(...data.map(d => d.count));
          const width = (item.count / maxCount) * 100;
          
          return (
            <div key={item._id} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">
                  {item._id}
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  {item.count}
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${width}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const RecentSubmissions = ({ submissions }) => (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center">
        <Activity className="w-5 h-5 mr-2" />
        Recent Submissions
      </h3>
      <div className="space-y-3">
        {submissions.map((submission) => (
          <div key={submission._id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                <Code className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {submission.userId?.username || 'Unknown User'}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {submission.problemId?.title || 'Unknown Problem'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                submission.status === 'Accepted' 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
              }`}>
                {submission.status}
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                {new Date(submission.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Overview of your AlgoHaven platform
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={Users}
            color="bg-blue-500"
            change={12}
          />
          <StatCard
            title="Total Problems"
            value={stats?.totalProblems || 0}
            icon={FileText}
            color="bg-green-500"
            change={8}
          />
          <StatCard
            title="Total Submissions"
            value={stats?.totalSubmissions || 0}
            icon={Code}
            color="bg-purple-500"
            change={25}
          />
          <StatCard
            title="Active Users"
            value={stats?.activeUsers || 0}
            icon={TrendingUp}
            color="bg-orange-500"
            change={5}
          />
        </div>

        {/* Charts and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Difficulty Distribution */}
          {stats?.difficultyStats && (
            <DifficultyChart data={stats.difficultyStats} />
          )}

          {/* Topic Distribution */}
          {stats?.topicStats && (
            <TopicChart data={stats.topicStats} />
          )}

          {/* Recent Submissions */}
          <RecentSubmissions submissions={recentSubmissions} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
