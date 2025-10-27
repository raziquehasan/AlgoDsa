import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Medal, 
  Award, 
  TrendingUp, 
  Users,
  Calendar,
  Target,
  Zap
} from 'lucide-react';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatRelativeTime } from '../lib/utils';
import axios from 'axios';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeframe, setTimeframe] = useState('all');
  const [pagination, setPagination] = useState({});

  const timeframes = [
    { value: 'all', label: 'All Time' },
    { value: 'year', label: 'This Year' },
    { value: 'month', label: 'This Month' },
    { value: 'week', label: 'This Week' }
  ];

  useEffect(() => {
    fetchLeaderboard();
  }, [timeframe]);

  const fetchLeaderboard = async (page = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`/users/leaderboard?timeframe=${timeframe}&page=${page}&limit=50`);
      setLeaderboard(response.data.leaderboard);
      setPagination(response.data.pagination);
    } catch (err) {
      setError('Failed to load leaderboard');
      console.error('Leaderboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankBadge = (rank) => {
    if (rank <= 3) {
      const colors = {
        1: 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white',
        2: 'bg-gradient-to-r from-gray-300 to-gray-500 text-white',
        3: 'bg-gradient-to-r from-amber-400 to-amber-600 text-white'
      };
      return colors[rank];
    }
    return 'bg-muted text-muted-foreground';
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={() => fetchLeaderboard()}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            🏆 Leaderboard
          </h1>
          <p className="text-xl text-muted-foreground">
            See how you rank among the AlgoHaven community
          </p>
        </div>

        {/* Timeframe Filter */}
        <div className="flex justify-center mb-8">
          <div className="bg-muted p-1 rounded-lg">
            {timeframes.map((tf) => (
              <Button
                key={tf.value}
                variant={timeframe === tf.value ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setTimeframe(tf.value)}
                className="mx-1"
              >
                {tf.label}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            {leaderboard.length >= 3 && (
              <div className="mb-12">
                <div className="flex items-end justify-center space-x-8">
                  {/* Second Place */}
                  <div className="text-center">
                    <div className="bg-card rounded-lg border border-border p-6 mb-4 transform hover:scale-105 transition-transform">
                      <div className="w-20 h-20 bg-gradient-to-br from-gray-300 to-gray-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                        {leaderboard[1]?.username?.[0]?.toUpperCase()}
                      </div>
                      <h3 className="font-semibold text-card-foreground mb-1">
                        {leaderboard[1]?.username}
                      </h3>
                      <div className="flex items-center justify-center text-sm text-muted-foreground mb-2">
                        <Zap className="w-4 h-4 mr-1" />
                        {leaderboard[1]?.progress?.xpPoints || 0} XP
                      </div>
                      <div className="flex items-center justify-center text-sm text-muted-foreground">
                        <Target className="w-4 h-4 mr-1" />
                        {leaderboard[1]?.stats?.solvedProblems || 0} solved
                      </div>
                    </div>
                    <div className="w-16 h-20 bg-gradient-to-t from-gray-300 to-gray-400 rounded-t-lg mx-auto flex items-center justify-center">
                      <span className="text-white font-bold text-lg">2</span>
                    </div>
                  </div>

                  {/* First Place */}
                  <div className="text-center">
                    <div className="bg-card rounded-lg border border-border p-8 mb-4 transform hover:scale-105 transition-transform shadow-lg">
                      <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-3xl font-bold">
                        {leaderboard[0]?.username?.[0]?.toUpperCase()}
                      </div>
                      <h3 className="text-lg font-bold text-card-foreground mb-1">
                        {leaderboard[0]?.username}
                      </h3>
                      <div className="flex items-center justify-center text-sm text-muted-foreground mb-2">
                        <Zap className="w-4 h-4 mr-1" />
                        {leaderboard[0]?.progress?.xpPoints || 0} XP
                      </div>
                      <div className="flex items-center justify-center text-sm text-muted-foreground">
                        <Target className="w-4 h-4 mr-1" />
                        {leaderboard[0]?.stats?.solvedProblems || 0} solved
                      </div>
                    </div>
                    <div className="w-16 h-24 bg-gradient-to-t from-yellow-400 to-yellow-500 rounded-t-lg mx-auto flex items-center justify-center">
                      <span className="text-white font-bold text-xl">1</span>
                    </div>
                  </div>

                  {/* Third Place */}
                  <div className="text-center">
                    <div className="bg-card rounded-lg border border-border p-6 mb-4 transform hover:scale-105 transition-transform">
                      <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                        {leaderboard[2]?.username?.[0]?.toUpperCase()}
                      </div>
                      <h3 className="font-semibold text-card-foreground mb-1">
                        {leaderboard[2]?.username}
                      </h3>
                      <div className="flex items-center justify-center text-sm text-muted-foreground mb-2">
                        <Zap className="w-4 h-4 mr-1" />
                        {leaderboard[2]?.progress?.xpPoints || 0} XP
                      </div>
                      <div className="flex items-center justify-center text-sm text-muted-foreground">
                        <Target className="w-4 h-4 mr-1" />
                        {leaderboard[2]?.stats?.solvedProblems || 0} solved
                      </div>
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-t from-amber-400 to-amber-500 rounded-t-lg mx-auto flex items-center justify-center">
                      <span className="text-white font-bold">3</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Full Leaderboard */}
            <div className="bg-card rounded-lg border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="text-xl font-semibold text-card-foreground flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Rankings
                </h2>
              </div>

              <div className="divide-y divide-border">
                {leaderboard.map((user, index) => (
                  <div key={user._id} className="px-6 py-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankBadge(user.rank)}`}>
                          {user.rank <= 3 ? getRankIcon(user.rank) : user.rank}
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium">
                            {user.username?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-medium text-card-foreground">
                              {user.profile?.firstName && user.profile?.lastName 
                                ? `${user.profile.firstName} ${user.profile.lastName}`
                                : user.username
                              }
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              @{user.username}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-8 text-sm">
                        <div className="text-center">
                          <div className="flex items-center text-muted-foreground mb-1">
                            <Zap className="w-4 h-4 mr-1" />
                            XP Points
                          </div>
                          <div className="font-semibold text-card-foreground">
                            {user.progress?.xpPoints?.toLocaleString() || 0}
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="flex items-center text-muted-foreground mb-1">
                            <Target className="w-4 h-4 mr-1" />
                            Problems
                          </div>
                          <div className="font-semibold text-card-foreground">
                            {user.stats?.solvedProblems || 0}
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="flex items-center text-muted-foreground mb-1">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            Accuracy
                          </div>
                          <div className="font-semibold text-card-foreground">
                            {user.stats?.accuracyRate || 0}%
                          </div>
                        </div>

                        <div className="text-center">
                          <div className="flex items-center text-muted-foreground mb-1">
                            <Calendar className="w-4 h-4 mr-1" />
                            Last Active
                          </div>
                          <div className="font-semibold text-card-foreground">
                            {formatRelativeTime(user.lastLogin)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center space-x-2">
                <Button
                  variant="outline"
                  disabled={pagination.currentPage === 1}
                  onClick={() => fetchLeaderboard(pagination.currentPage - 1)}
                >
                  Previous
                </Button>
                
                <div className="flex items-center space-x-1">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <Button
                        key={page}
                        variant={page === pagination.currentPage ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => fetchLeaderboard(page)}
                      >
                        {page}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  disabled={pagination.currentPage === pagination.totalPages}
                  onClick={() => fetchLeaderboard(pagination.currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            )}

            {/* Stats */}
            <div className="mt-12 text-center text-muted-foreground">
              <p>
                Showing {leaderboard.length} of {pagination.totalUsers?.toLocaleString()} active users
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
