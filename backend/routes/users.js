const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const Submission = require('../models/Submission');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads/avatars');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for profile photo upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `avatar-${req.user._id}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Check file type
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// @route   GET /api/users/profile
// @desc    Get current user's profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('solvedProblems.problemId', 'title difficulty topic slug');

    res.json({
      message: 'Profile retrieved successfully',
      user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  body('profile.firstName')
    .optional()
    .isLength({ max: 30 })
    .withMessage('First name cannot exceed 30 characters'),
  body('profile.lastName')
    .optional()
    .isLength({ max: 30 })
    .withMessage('Last name cannot exceed 30 characters'),
  body('profile.bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),
  body('profile.preferredLanguage')
    .optional()
    .isIn(['javascript', 'python', 'java', 'cpp', 'c'])
    .withMessage('Invalid preferred language'),
  body('profile.location')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Location cannot exceed 100 characters'),
  body('profile.website')
    .optional()
    .isURL()
    .withMessage('Please provide a valid website URL')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { profile, preferences } = req.body;

    const user = await User.findById(req.user._id);
    
    // Update profile fields
    if (profile) {
      Object.keys(profile).forEach(key => {
        if (profile[key] !== undefined) {
          user.profile[key] = profile[key];
        }
      });
    }

    // Update preferences
    if (preferences) {
      Object.keys(preferences).forEach(key => {
        if (preferences[key] !== undefined) {
          user.preferences[key] = preferences[key];
        }
      });
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/upload-avatar
// @desc    Upload profile photo
// @access  Private
router.post('/upload-avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    
    // Delete old avatar if exists
    if (user.profile.avatar) {
      const oldAvatarPath = path.join(__dirname, '../uploads/avatars', path.basename(user.profile.avatar));
      if (fs.existsSync(oldAvatarPath)) {
        fs.unlinkSync(oldAvatarPath);
      }
    }

    // Update user avatar path
    user.profile.avatar = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    res.json({
      message: 'Profile photo uploaded successfully',
      avatarUrl: user.profile.avatar
    });

  } catch (error) {
    console.error('Upload avatar error:', error);
    
    // Delete uploaded file if error occurs
    if (req.file) {
      const filePath = path.join(__dirname, '../uploads/avatars', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user with basic stats
    const user = await User.findById(userId).select('-password');

    // Get recent submissions
    const recentSubmissions = await Submission.getRecentSubmissions(userId, 5);

    // Get topic-wise performance
    const topicPerformance = await Submission.getTopicPerformance(userId);

    // Get submission statistics over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyStats = await Submission.aggregate([
      {
        $match: {
          userId: userId,
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          totalSubmissions: { $sum: 1 },
          acceptedSubmissions: {
            $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Get language usage statistics
    const languageStats = await Submission.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: '$language',
          count: { $sum: 1 },
          accepted: {
            $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Calculate streak information
    const streakInfo = await calculateStreak(userId);

    res.json({
      message: 'Dashboard data retrieved successfully',
      dashboard: {
        user,
        recentSubmissions,
        topicPerformance,
        dailyStats,
        languageStats,
        streakInfo
      }
    });

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Calculate user's current and longest streak
async function calculateStreak(userId) {
  const submissions = await Submission.find({
    userId,
    status: 'Accepted'
  })
  .sort({ createdAt: -1 })
  .select('createdAt problemId');

  if (submissions.length === 0) {
    return { currentStreak: 0, longestStreak: 0, lastSolvedDate: null };
  }

  // Group by date and get unique problems per day
  const dailySolves = {};
  submissions.forEach(sub => {
    const date = sub.createdAt.toISOString().split('T')[0];
    if (!dailySolves[date]) {
      dailySolves[date] = new Set();
    }
    dailySolves[date].add(sub.problemId.toString());
  });

  const solveDates = Object.keys(dailySolves).sort().reverse();
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Calculate current streak
  for (let i = 0; i < solveDates.length; i++) {
    const date = solveDates[i];
    
    if (i === 0) {
      if (date === today || date === yesterday) {
        currentStreak = 1;
        tempStreak = 1;
      } else {
        break;
      }
    } else {
      const prevDate = new Date(solveDates[i - 1]);
      const currentDate = new Date(date);
      const dayDiff = (prevDate - currentDate) / (1000 * 60 * 60 * 24);
      
      if (dayDiff === 1) {
        currentStreak++;
        tempStreak++;
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  tempStreak = 0;
  for (let i = 0; i < solveDates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prevDate = new Date(solveDates[i - 1]);
      const currentDate = new Date(solveDates[i]);
      const dayDiff = (prevDate - currentDate) / (1000 * 60 * 60 * 24);
      
      if (dayDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  return {
    currentStreak,
    longestStreak,
    lastSolvedDate: submissions[0].createdAt
  };
}

// @route   GET /api/users/leaderboard
// @desc    Get leaderboard
// @access  Public
router.get('/leaderboard', async (req, res) => {
  try {
    const { page = 1, limit = 50, timeframe = 'all' } = req.query;

    let matchStage = { isActive: true };
    
    // Add timeframe filter if specified
    if (timeframe !== 'all') {
      const now = new Date();
      let startDate;
      
      switch (timeframe) {
        case 'week':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'month':
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
        case 'year':
          startDate = new Date(now.setFullYear(now.getFullYear() - 1));
          break;
      }
      
      if (startDate) {
        matchStage.lastLogin = { $gte: startDate };
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const leaderboard = await User.aggregate([
      { $match: matchStage },
      {
        $project: {
          username: 1,
          'profile.firstName': 1,
          'profile.lastName': 1,
          'profile.avatar': 1,
          'stats.solvedProblems': 1,
          'stats.accuracyRate': 1,
          'progress.xpPoints': 1,
          'progress.level': 1,
          lastLogin: 1
        }
      },
      { $sort: { 'progress.xpPoints': -1, 'stats.solvedProblems': -1 } },
      { $skip: skip },
      { $limit: parseInt(limit) }
    ]);

    // Add rank to each user
    const rankedLeaderboard = leaderboard.map((user, index) => ({
      ...user,
      rank: skip + index + 1
    }));

    const totalUsers = await User.countDocuments(matchStage);

    res.json({
      message: 'Leaderboard retrieved successfully',
      leaderboard: rankedLeaderboard,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / parseInt(limit)),
        totalUsers
      }
    });

  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/:username
// @desc    Get public user profile
// @access  Public
router.get('/:username', async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username, isActive: true })
      .select('-password -email')
      .populate('solvedProblems.problemId', 'title difficulty topic slug');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's recent accepted submissions
    const recentSolutions = await Submission.find({
      userId: user._id,
      status: 'Accepted'
    })
    .populate('problemId', 'title difficulty topic slug')
    .sort({ createdAt: -1 })
    .limit(10);

    // Get topic performance
    const topicPerformance = await Submission.getTopicPerformance(user._id);

    res.json({
      message: 'User profile retrieved successfully',
      profile: {
        user,
        recentSolutions,
        topicPerformance
      }
    });

  } catch (error) {
    console.error('Get public profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
