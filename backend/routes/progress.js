const express = require('express');
const User = require('../models/User');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/progress/overview
// @desc    Get user's learning progress overview
// @access  Private
router.get('/overview', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user's current progress
    const user = await User.findById(userId).select('progress stats');

    // Get total problems by topic
    const topicCounts = await Problem.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$topic',
          total: { $sum: 1 },
          easy: { $sum: { $cond: [{ $eq: ['$difficulty', 'Easy'] }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$difficulty', 'Medium'] }, 1, 0] } },
          hard: { $sum: { $cond: [{ $eq: ['$difficulty', 'Hard'] }, 1, 0] } }
        }
      }
    ]);

    // Get user's solved problems by topic
    const solvedByTopic = await Submission.aggregate([
      {
        $match: {
          userId: userId,
          status: 'Accepted'
        }
      },
      {
        $lookup: {
          from: 'problems',
          localField: 'problemId',
          foreignField: '_id',
          as: 'problem'
        }
      },
      { $unwind: '$problem' },
      {
        $group: {
          _id: {
            topic: '$problem.topic',
            difficulty: '$problem.difficulty'
          },
          count: { $sum: 1 },
          problems: { $addToSet: '$problemId' }
        }
      },
      {
        $group: {
          _id: '$_id.topic',
          total: { $sum: { $size: '$problems' } },
          easy: {
            $sum: {
              $cond: [{ $eq: ['$_id.difficulty', 'Easy'] }, { $size: '$problems' }, 0]
            }
          },
          medium: {
            $sum: {
              $cond: [{ $eq: ['$_id.difficulty', 'Medium'] }, { $size: '$problems' }, 0]
            }
          },
          hard: {
            $sum: {
              $cond: [{ $eq: ['$_id.difficulty', 'Hard'] }, { $size: '$problems' }, 0]
            }
          }
        }
      }
    ]);

    // Combine topic data
    const topicProgress = topicCounts.map(topic => {
      const solved = solvedByTopic.find(s => s._id === topic._id) || {
        total: 0, easy: 0, medium: 0, hard: 0
      };

      return {
        topic: topic._id,
        total: topic.total,
        solved: solved.total,
        progress: topic.total > 0 ? Math.round((solved.total / topic.total) * 100) : 0,
        difficulty: {
          easy: { total: topic.easy, solved: solved.easy },
          medium: { total: topic.medium, solved: solved.medium },
          hard: { total: topic.hard, solved: solved.hard }
        },
        mastery: user.progress.topicMastery[topic._id] || 0
      };
    });

    res.json({
      message: 'Progress overview retrieved successfully',
      progress: {
        overall: {
          xpPoints: user.progress.xpPoints,
          level: user.progress.level,
          solvedProblems: user.stats.solvedProblems,
          accuracyRate: user.stats.accuracyRate,
          currentStreak: user.stats.currentStreak,
          longestStreak: user.stats.longestStreak
        },
        topics: topicProgress,
        badges: user.progress.badges
      }
    });

  } catch (error) {
    console.error('Get progress overview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/progress/recommendations
// @desc    Get personalized problem recommendations
// @access  Private
router.get('/recommendations', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 10 } = req.query;

    // Get user's solved problems
    const solvedProblems = await Submission.find({
      userId,
      status: 'Accepted'
    }).distinct('problemId');

    // Get user's topic performance
    const topicPerformance = await Submission.getTopicPerformance(userId);
    
    // Find weak topics (less than 50% success rate or few problems solved)
    const weakTopics = topicPerformance
      .filter(topic => topic.successRate < 50 || topic.uniqueProblemsSolved < 3)
      .map(topic => topic.topic);

    // Get user's preferred difficulty based on recent submissions
    const recentSubmissions = await Submission.find({ userId })
      .populate('problemId', 'difficulty')
      .sort({ createdAt: -1 })
      .limit(20);

    const difficultyPreference = calculateDifficultyPreference(recentSubmissions);

    // Build recommendation query
    const recommendationQuery = {
      _id: { $nin: solvedProblems },
      isActive: true
    };

    // Prioritize weak topics
    if (weakTopics.length > 0) {
      recommendationQuery.topic = { $in: weakTopics };
    }

    // Get recommendations
    let recommendations = await Problem.find(recommendationQuery)
      .select('title slug difficulty topic tags stats xpReward')
      .sort({ 
        'stats.acceptanceRate': -1, // Easier problems first
        createdAt: -1 
      })
      .limit(parseInt(limit));

    // If not enough recommendations from weak topics, get general recommendations
    if (recommendations.length < parseInt(limit)) {
      const additionalQuery = {
        _id: { 
          $nin: [
            ...solvedProblems, 
            ...recommendations.map(r => r._id)
          ] 
        },
        isActive: true,
        difficulty: difficultyPreference
      };

      const additionalRecs = await Problem.find(additionalQuery)
        .select('title slug difficulty topic tags stats xpReward')
        .sort({ 'stats.acceptanceRate': -1, createdAt: -1 })
        .limit(parseInt(limit) - recommendations.length);

      recommendations = [...recommendations, ...additionalRecs];
    }

    // Add recommendation reasons
    const recommendationsWithReasons = recommendations.map(problem => ({
      ...problem.toObject(),
      recommendationReason: getRecommendationReason(problem, weakTopics, difficultyPreference)
    }));

    res.json({
      message: 'Recommendations retrieved successfully',
      recommendations: recommendationsWithReasons,
      metadata: {
        weakTopics,
        preferredDifficulty: difficultyPreference,
        totalSolved: solvedProblems.length
      }
    });

  } catch (error) {
    console.error('Get recommendations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Calculate user's preferred difficulty based on recent performance
function calculateDifficultyPreference(recentSubmissions) {
  if (recentSubmissions.length === 0) return 'Easy';

  const difficultyCount = { Easy: 0, Medium: 0, Hard: 0 };
  const difficultySuccess = { Easy: 0, Medium: 0, Hard: 0 };

  recentSubmissions.forEach(sub => {
    if (sub.problemId && sub.problemId.difficulty) {
      const difficulty = sub.problemId.difficulty;
      difficultyCount[difficulty]++;
      if (sub.status === 'Accepted') {
        difficultySuccess[difficulty]++;
      }
    }
  });

  // Calculate success rates
  const successRates = {};
  Object.keys(difficultyCount).forEach(difficulty => {
    successRates[difficulty] = difficultyCount[difficulty] > 0 
      ? difficultySuccess[difficulty] / difficultyCount[difficulty]
      : 0;
  });

  // Recommend based on success rate and progression
  if (successRates.Easy > 0.7 && successRates.Medium > 0.5) {
    return 'Medium';
  } else if (successRates.Medium > 0.7 && successRates.Hard > 0.3) {
    return 'Hard';
  } else {
    return 'Easy';
  }
}

// Get recommendation reason
function getRecommendationReason(problem, weakTopics, preferredDifficulty) {
  const reasons = [];

  if (weakTopics.includes(problem.topic)) {
    reasons.push(`Improve your ${problem.topic} skills`);
  }

  if (problem.difficulty === preferredDifficulty) {
    reasons.push(`Matches your current skill level`);
  }

  if (problem.stats.acceptanceRate > 70) {
    reasons.push('High success rate - good for building confidence');
  }

  if (reasons.length === 0) {
    reasons.push('Popular problem in the community');
  }

  return reasons[0]; // Return the first reason
}

// @route   GET /api/progress/streaks
// @desc    Get user's streak information and calendar
// @access  Private
router.get('/streaks', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { year = new Date().getFullYear() } = req.query;

    // Get all accepted submissions for the year
    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31, 23, 59, 59);

    const submissions = await Submission.find({
      userId,
      status: 'Accepted',
      createdAt: { $gte: startOfYear, $lte: endOfYear }
    })
    .select('createdAt problemId')
    .sort({ createdAt: 1 });

    // Create activity calendar
    const activityCalendar = {};
    const dailyProblems = {};

    submissions.forEach(sub => {
      const date = sub.createdAt.toISOString().split('T')[0];
      
      if (!dailyProblems[date]) {
        dailyProblems[date] = new Set();
      }
      dailyProblems[date].add(sub.problemId.toString());
    });

    // Convert to calendar format
    Object.keys(dailyProblems).forEach(date => {
      activityCalendar[date] = {
        count: dailyProblems[date].size,
        level: Math.min(Math.floor(dailyProblems[date].size / 2) + 1, 4) // 1-4 intensity levels
      };
    });

    // Calculate current streak
    const user = await User.findById(userId).select('stats.currentStreak stats.longestStreak');

    res.json({
      message: 'Streak information retrieved successfully',
      streaks: {
        current: user.stats.currentStreak,
        longest: user.stats.longestStreak,
        activityCalendar,
        year: parseInt(year),
        totalActiveDays: Object.keys(activityCalendar).length
      }
    });

  } catch (error) {
    console.error('Get streaks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/progress/analytics
// @desc    Get detailed analytics for user progress
// @access  Private
router.get('/analytics', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { timeframe = '30d' } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate;

    switch (timeframe) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get submissions in timeframe
    const submissions = await Submission.find({
      userId,
      createdAt: { $gte: startDate }
    })
    .populate('problemId', 'difficulty topic')
    .sort({ createdAt: 1 });

    // Analyze submission patterns
    const analytics = {
      totalSubmissions: submissions.length,
      acceptedSubmissions: submissions.filter(s => s.status === 'Accepted').length,
      timeframe,
      dailyActivity: {},
      difficultyBreakdown: { Easy: 0, Medium: 0, Hard: 0 },
      topicBreakdown: {},
      languageUsage: {},
      averageAttempts: 0,
      improvementTrend: []
    };

    // Process submissions
    const dailyStats = {};
    const problemAttempts = {};

    submissions.forEach(sub => {
      const date = sub.createdAt.toISOString().split('T')[0];
      const problemId = sub.problemId._id.toString();

      // Daily activity
      if (!dailyStats[date]) {
        dailyStats[date] = { total: 0, accepted: 0 };
      }
      dailyStats[date].total++;
      if (sub.status === 'Accepted') {
        dailyStats[date].accepted++;
      }

      // Difficulty breakdown
      if (sub.problemId.difficulty) {
        analytics.difficultyBreakdown[sub.problemId.difficulty]++;
      }

      // Topic breakdown
      const topic = sub.problemId.topic;
      analytics.topicBreakdown[topic] = (analytics.topicBreakdown[topic] || 0) + 1;

      // Language usage
      analytics.languageUsage[sub.language] = (analytics.languageUsage[sub.language] || 0) + 1;

      // Track attempts per problem
      if (!problemAttempts[problemId]) {
        problemAttempts[problemId] = 0;
      }
      problemAttempts[problemId]++;
    });

    // Calculate average attempts
    const attemptCounts = Object.values(problemAttempts);
    analytics.averageAttempts = attemptCounts.length > 0 
      ? attemptCounts.reduce((a, b) => a + b, 0) / attemptCounts.length 
      : 0;

    // Format daily activity
    analytics.dailyActivity = dailyStats;

    // Calculate improvement trend (weekly success rate)
    const weeklyTrend = [];
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    
    for (let i = 0; i < 4; i++) {
      const weekStart = new Date(now.getTime() - (i + 1) * msPerWeek);
      const weekEnd = new Date(now.getTime() - i * msPerWeek);
      
      const weekSubmissions = submissions.filter(s => 
        s.createdAt >= weekStart && s.createdAt < weekEnd
      );
      
      const weekAccepted = weekSubmissions.filter(s => s.status === 'Accepted').length;
      const successRate = weekSubmissions.length > 0 
        ? (weekAccepted / weekSubmissions.length) * 100 
        : 0;
      
      weeklyTrend.unshift({
        week: `Week ${4 - i}`,
        successRate: Math.round(successRate),
        totalSubmissions: weekSubmissions.length
      });
    }

    analytics.improvementTrend = weeklyTrend;

    res.json({
      message: 'Analytics retrieved successfully',
      analytics
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
