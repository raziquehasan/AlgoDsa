import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Trophy, 
  Target, 
  Clock, 
  TrendingUp, 
  BookOpen, 
  Code, 
  Star,
  Calendar,
  Award,
  Zap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatRelativeTime, getDifficultyColor, getStatusColor } from '../lib/utils';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/users/dashboard');
      setDashboardData(response.data.dashboard);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={fetchDashboardData}>Try Again</Button>
        </div>
      </div>
    );
  }

  const { user: userData, recentSubmissions, topicPerformance, streakInfo } = dashboardData;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, {userData.profile?.firstName || userData.username}! 👋
          </h1>
          <p className="text-muted-foreground mt-2">
            Here's your learning progress and recent activity
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Trophy className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Problems Solved</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {userData.stats?.solvedProblems || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Accuracy Rate</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {userData.stats?.accuracyRate || 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {streakInfo?.currentStreak || 0} days
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Star className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">XP Points</p>
                <p className="text-2xl font-bold text-card-foreground">
                  {userData.progress?.xpPoints || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Activity */}
            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-card-foreground">Recent Submissions</h2>
                <Link to="/submissions">
                  <Button variant="outline" size="sm">View All</Button>
                </Link>
              </div>

              {recentSubmissions?.length > 0 ? (
                <div className="space-y-4">
                  {recentSubmissions.map((submission) => (
                    <div key={submission._id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(submission.status)}`}>
                          {submission.status}
                        </div>
                        <div>
                          <Link 
                            to={`/problems/${submission.problemId?.slug}`}
                            className="font-medium text-card-foreground hover:text-primary"
                          >
                            {submission.problemId?.title}
                          </Link>
                          <p className="text-sm text-muted-foreground">
                            {submission.language} • {formatRelativeTime(submission.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(submission.problemId?.difficulty)}`}>
                        {submission.problemId?.difficulty}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Code className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No submissions yet</p>
                  <Link to="/problems">
                    <Button>Start Solving Problems</Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Topic Performance */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">Topic Performance</h2>
              
              {topicPerformance?.length > 0 ? (
                <div className="space-y-4">
                  {topicPerformance.slice(0, 5).map((topic) => (
                    <div key={topic.topic} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-card-foreground capitalize">
                          {topic.topic.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {topic.uniqueProblemsSolved} problems • {Math.round(topic.successRate)}% success
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(topic.successRate, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Start solving problems to see your performance</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">Quick Actions</h2>
              <div className="space-y-4">
                <Link to="/problems" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <Code className="w-4 h-4 mr-2" />
                    Solve Problems
                  </Button>
                </Link>
                <Link to="/learn" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Learn Concepts
                  </Button>
                </Link>
                <Link to="/leaderboard" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <Trophy className="w-4 h-4 mr-2" />
                    View Leaderboard
                  </Button>
                </Link>
              </div>
            </div>

            {/* Achievements */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">Recent Badges</h2>
              
              {userData.progress?.badges?.length > 0 ? (
                <div className="space-y-3">
                  {userData.progress.badges.slice(-3).map((badge, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                      <div className="text-2xl">{badge.icon}</div>
                      <div>
                        <p className="font-medium text-card-foreground">{badge.name}</p>
                        <p className="text-sm text-muted-foreground">{badge.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-sm">
                    Solve problems to earn your first badge!
                  </p>
                </div>
              )}
            </div>

            {/* Study Streak */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">Study Streak</h2>
              
              <div className="text-center">
                <div className="text-4xl mb-2">🔥</div>
                <p className="text-2xl font-bold text-card-foreground mb-1">
                  {streakInfo?.currentStreak || 0} Days
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Longest: {streakInfo?.longestStreak || 0} days
                </p>
                
                {streakInfo?.currentStreak === 0 ? (
                  <Link to="/problems">
                    <Button size="sm" className="w-full">
                      <Zap className="w-4 h-4 mr-2" />
                      Start Your Streak
                    </Button>
                  </Link>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Keep it up! Solve a problem today to maintain your streak.
                  </p>
                )}
              </div>
            </div>

            {/* Level Progress */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">Level Progress</h2>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-2">
                  Level {userData.progress?.level || 1}
                </div>
                <div className="w-full bg-muted rounded-full h-3 mb-2">
                  <div 
                    className="bg-primary h-3 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${Math.min(((userData.progress?.xpPoints || 0) % 100), 100)}%` 
                    }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {(userData.progress?.xpPoints || 0) % 100} / 100 XP to next level
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
