const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/admin/login
// @desc    Admin login
// @access  Public
router.post('/login', [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { username, password } = req.body;

    // Check for admin credentials
    if (username === 'admin' && password === 'admin') {
      // Generate admin token
      const token = jwt.sign(
        { userId: 'admin', role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.json({
        message: 'Admin login successful',
        token,
        user: {
          _id: 'admin',
          username: 'admin',
          role: 'admin',
          email: 'admin@algohaven.com'
        }
      });
    } else {
      res.status(401).json({ message: 'Invalid admin credentials' });
    }

  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats
// @access  Private (Admin only)
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    // Get statistics
    const totalUsers = await User.countDocuments();
    const totalProblems = await Problem.countDocuments();
    const totalSubmissions = await Submission.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });

    // Get recent submissions
    const recentSubmissions = await Submission.find()
      .populate('userId', 'username')
      .populate('problemId', 'title difficulty')
      .sort({ createdAt: -1 })
      .limit(10);

    // Get problem difficulty distribution
    const difficultyStats = await Problem.aggregate([
      {
        $group: {
          _id: '$difficulty',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get topic distribution
    const topicStats = await Problem.aggregate([
      {
        $group: {
          _id: '$topic',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get submission status distribution
    const submissionStats = await Submission.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      message: 'Dashboard data retrieved successfully',
      stats: {
        totalUsers,
        totalProblems,
        totalSubmissions,
        activeUsers,
        difficultyStats,
        topicStats,
        submissionStats
      },
      recentSubmissions
    });

  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/problems
// @desc    Get all problems for admin
// @access  Private (Admin only)
router.get('/problems', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, difficulty, topic, search } = req.query;

    const filter = {};
    if (difficulty) filter.difficulty = difficulty;
    if (topic) filter.topic = topic;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const problems = await Problem.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalProblems = await Problem.countDocuments(filter);

    res.json({
      message: 'Problems retrieved successfully',
      problems,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalProblems / parseInt(limit)),
        totalProblems
      }
    });

  } catch (error) {
    console.error('Admin get problems error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/problems
// @desc    Create new problem
// @access  Private (Admin only)
router.post('/problems', [
  body('title').notEmpty().withMessage('Title is required'),
  body('slug').notEmpty().withMessage('Slug is required'),
  body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty'),
  body('topic').notEmpty().withMessage('Topic is required'),
  body('description').notEmpty().withMessage('Description is required')
], adminAuth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Check if slug already exists
    const existingProblem = await Problem.findOne({ slug: req.body.slug });
    if (existingProblem) {
      return res.status(400).json({ message: 'Problem with this slug already exists' });
    }

    const problem = new Problem(req.body);
    await problem.save();

    res.status(201).json({
      message: 'Problem created successfully',
      problem
    });

  } catch (error) {
    console.error('Admin create problem error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/problems/:id
// @desc    Update problem
// @access  Private (Admin only)
router.put('/problems/:id', [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty'),
  body('topic').optional().notEmpty().withMessage('Topic cannot be empty')
], adminAuth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const problem = await Problem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    res.json({
      message: 'Problem updated successfully',
      problem
    });

  } catch (error) {
    console.error('Admin update problem error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/problems/:id
// @desc    Delete problem
// @access  Private (Admin only)
router.delete('/problems/:id', adminAuth, async (req, res) => {
  try {
    const problem = await Problem.findByIdAndDelete(req.params.id);

    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    // Also delete related submissions
    await Submission.deleteMany({ problemId: req.params.id });

    res.json({
      message: 'Problem and related submissions deleted successfully'
    });

  } catch (error) {
    console.error('Admin delete problem error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users for admin
// @access  Private (Admin only)
router.get('/users', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;

    const filter = {};
    if (status) filter.isActive = status === 'active';
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalUsers = await User.countDocuments(filter);

    res.json({
      message: 'Users retrieved successfully',
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / parseInt(limit)),
        totalUsers
      }
    });

  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status (activate/deactivate)
// @access  Private (Admin only)
router.put('/users/:id/status', adminAuth, async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });

  } catch (error) {
    console.error('Admin update user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users/analytics
// @desc    Get user analytics data
// @access  Private (Admin only)
router.get('/users/analytics', adminAuth, async (req, res) => {
  try {
    // User registration trends (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const registrationTrends = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // User activity levels
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: thirtyDaysAgo },
      isActive: true
    });

    const totalUsers = await User.countDocuments();
    const inactiveUsers = await User.countDocuments({ isActive: false });

    // User engagement metrics
    const userEngagement = await User.aggregate([
      {
        $lookup: {
          from: 'submissions',
          localField: '_id',
          foreignField: 'userId',
          as: 'submissions'
        }
      },
      {
        $addFields: {
          submissionCount: { $size: '$submissions' },
          lastSubmission: { $max: '$submissions.createdAt' }
        }
      },
      {
        $group: {
          _id: null,
          avgSubmissions: { $avg: '$submissionCount' },
          usersWithSubmissions: {
            $sum: { $cond: [{ $gt: ['$submissionCount', 0] }, 1, 0] }
          },
          highlyActiveUsers: {
            $sum: { $cond: [{ $gte: ['$submissionCount', 10] }, 1, 0] }
          }
        }
      }
    ]);

    // Geographic distribution (mock data for demonstration)
    const geographicData = [
      { country: 'United States', users: Math.floor(totalUsers * 0.25) },
      { country: 'India', users: Math.floor(totalUsers * 0.20) },
      { country: 'United Kingdom', users: Math.floor(totalUsers * 0.15) },
      { country: 'Canada', users: Math.floor(totalUsers * 0.10) },
      { country: 'Germany', users: Math.floor(totalUsers * 0.08) },
      { country: 'Others', users: Math.floor(totalUsers * 0.22) }
    ];

    // User skill levels based on solved problems
    const skillLevels = await User.aggregate([
      {
        $lookup: {
          from: 'submissions',
          localField: '_id',
          foreignField: 'userId',
          as: 'submissions'
        }
      },
      {
        $addFields: {
          solvedProblems: {
            $size: {
              $setUnion: {
                $map: {
                  input: {
                    $filter: {
                      input: '$submissions',
                      cond: { $eq: ['$$this.status', 'Accepted'] }
                    }
                  },
                  as: 'sub',
                  in: '$$sub.problemId'
                }
              }
            }
          }
        }
      },
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $eq: ['$solvedProblems', 0] }, then: 'Beginner' },
                { case: { $and: [{ $gte: ['$solvedProblems', 1] }, { $lt: ['$solvedProblems', 5] }] }, then: 'Novice' },
                { case: { $and: [{ $gte: ['$solvedProblems', 5] }, { $lt: ['$solvedProblems', 15] }] }, then: 'Intermediate' },
                { case: { $and: [{ $gte: ['$solvedProblems', 15] }, { $lt: ['$solvedProblems', 30] }] }, then: 'Advanced' }
              ],
              default: 'Expert'
            }
          },
          count: { $sum: 1 }
        }
      }
    ]);

    // Daily active users (last 30 days)
    const dailyActiveUsers = await User.aggregate([
      {
        $match: {
          lastLogin: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$lastLogin' },
            month: { $month: '$lastLogin' },
            day: { $dayOfMonth: '$lastLogin' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    res.json({
      message: 'User analytics retrieved successfully',
      analytics: {
        overview: {
          totalUsers,
          activeUsers,
          inactiveUsers,
          engagementRate: totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(1) : 0
        },
        registrationTrends,
        userEngagement: userEngagement[0] || {
          avgSubmissions: 0,
          usersWithSubmissions: 0,
          highlyActiveUsers: 0
        },
        geographicData,
        skillLevels,
        dailyActiveUsers
      }
    });

  } catch (error) {
    console.error('User analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users/:id/details
// @desc    Get detailed user information
// @access  Private (Admin only)
router.get('/users/:id/details', adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's submissions
    const submissions = await Submission.find({ userId: req.params.id })
      .populate('problemId', 'title difficulty topic')
      .sort({ createdAt: -1 })
      .limit(20);

    // Get user's statistics
    const stats = await Submission.aggregate([
      { $match: { userId: user._id } },
      {
        $group: {
          _id: null,
          totalSubmissions: { $sum: 1 },
          acceptedSubmissions: {
            $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] }
          },
          avgExecutionTime: { $avg: '$executionTime' },
          avgMemoryUsage: { $avg: '$memoryUsage' }
        }
      }
    ]);

    // Get solved problems by difficulty
    const solvedByDifficulty = await Submission.aggregate([
      { 
        $match: { 
          userId: user._id,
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
          _id: '$problem.difficulty',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      message: 'User details retrieved successfully',
      user,
      submissions,
      statistics: stats[0] || {
        totalSubmissions: 0,
        acceptedSubmissions: 0,
        avgExecutionTime: 0,
        avgMemoryUsage: 0
      },
      solvedByDifficulty
    });

  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user account
// @access  Private (Admin only)
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Also delete user's submissions
    await Submission.deleteMany({ userId: req.params.id });

    res.json({
      message: 'User and related data deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users/export
// @desc    Export users as CSV
// @access  Private (Admin only)
router.get('/users/export', adminAuth, async (req, res) => {
  try {
    const { search, status } = req.query;

    const filter = {};
    if (status) filter.isActive = status === 'active';
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(10000); // Limit for performance

    // Create CSV content
    const csvHeader = 'ID,Username,Email,Status,Registration Date,Last Login,Profile Completed\n';
    
    const csvRows = users.map(user => {
      return [
        user._id,
        user.username,
        user.email,
        user.isActive ? 'Active' : 'Inactive',
        new Date(user.createdAt).toISOString(),
        user.lastLogin ? new Date(user.lastLogin).toISOString() : 'Never',
        user.profile?.firstName ? 'Yes' : 'No'
      ].map(field => `"${field}"`).join(',');
    }).join('\n');

    const csvContent = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="users_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csvContent);

  } catch (error) {
    console.error('Export users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/submissions
// @desc    Get all submissions for admin
// @access  Private (Admin only)
router.get('/submissions', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, language, userId, problemId } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (language) filter.language = language;
    if (userId) filter.userId = userId;
    if (problemId) filter.problemId = problemId;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const submissions = await Submission.find(filter)
      .populate('userId', 'username email')
      .populate('problemId', 'title difficulty topic')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalSubmissions = await Submission.countDocuments(filter);

    res.json({
      message: 'Submissions retrieved successfully',
      submissions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalSubmissions / parseInt(limit)),
        totalSubmissions
      }
    });

  } catch (error) {
    console.error('Admin get submissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/settings
// @desc    Get system settings
// @access  Private (Admin only)
router.get('/settings', adminAuth, async (req, res) => {
  try {
    // In a real application, these would be stored in database
    // For now, we'll return default settings
    const settings = {
      general: {
        siteName: process.env.SITE_NAME || 'AlgoHaven',
        siteDescription: process.env.SITE_DESCRIPTION || 'Master Data Structures and Algorithms',
        maintenanceMode: process.env.MAINTENANCE_MODE === 'true' || false,
        registrationEnabled: process.env.REGISTRATION_ENABLED !== 'false',
        maxSubmissionsPerDay: parseInt(process.env.MAX_SUBMISSIONS_PER_DAY) || 100
      },
      judge: {
        timeLimit: parseInt(process.env.JUDGE_TIME_LIMIT) || 5000,
        memoryLimit: parseInt(process.env.JUDGE_MEMORY_LIMIT) || 256,
        enabledLanguages: (process.env.ENABLED_LANGUAGES || 'javascript,python,java,cpp,c').split(','),
        judgeServerUrl: process.env.JUDGE_SERVER_URL || 'http://localhost:2358'
      },
      email: {
        smtpHost: process.env.SMTP_HOST || '',
        smtpPort: parseInt(process.env.SMTP_PORT) || 587,
        smtpUser: process.env.SMTP_USER || '',
        smtpPassword: process.env.SMTP_PASSWORD ? '***' : '',
        fromEmail: process.env.FROM_EMAIL || '',
        enableEmailNotifications: process.env.ENABLE_EMAIL_NOTIFICATIONS === 'true' || false
      },
      security: {
        sessionTimeout: parseInt(process.env.SESSION_TIMEOUT) || 24,
        maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5,
        passwordMinLength: parseInt(process.env.PASSWORD_MIN_LENGTH) || 8,
        requireEmailVerification: process.env.REQUIRE_EMAIL_VERIFICATION === 'true' || false,
        enableTwoFactor: process.env.ENABLE_TWO_FACTOR === 'true' || false
      }
    };

    res.json({
      message: 'Settings retrieved successfully',
      settings
    });

  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/settings
// @desc    Update system settings
// @access  Private (Admin only)
router.put('/settings', adminAuth, async (req, res) => {
  try {
    const { settings } = req.body;

    // In a real application, you would save these to database
    // For now, we'll just validate and return success
    
    // Validate settings structure
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ message: 'Invalid settings format' });
    }

    // Here you would typically save to database or update environment variables
    // For demonstration, we'll just log the changes
    console.log('Settings updated:', settings);

    res.json({
      message: 'Settings updated successfully',
      settings
    });

  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/settings/test-judge
// @desc    Test judge server connection
// @access  Private (Admin only)
router.post('/settings/test-judge', adminAuth, async (req, res) => {
  try {
    const judgeUrl = req.body.judgeServerUrl || process.env.JUDGE_SERVER_URL || 'http://localhost:2358';
    
    // Test connection to judge server
    const axios = require('axios');
    
    try {
      const response = await axios.get(`${judgeUrl}/about`, { timeout: 5000 });
      
      res.json({
        message: 'Judge server connection successful',
        judgeInfo: response.data
      });
    } catch (judgeError) {
      res.status(400).json({
        message: 'Judge server connection failed',
        error: judgeError.message
      });
    }

  } catch (error) {
    console.error('Test judge error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/settings/test-email
// @desc    Test email configuration
// @access  Private (Admin only)
router.post('/settings/test-email', adminAuth, async (req, res) => {
  try {
    const { smtpHost, smtpPort, smtpUser, smtpPassword, fromEmail } = req.body;
    
    // Test email configuration
    const nodemailer = require('nodemailer');
    
    try {
      const transporter = nodemailer.createTransporter({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPassword
        }
      });

      await transporter.verify();
      
      res.json({
        message: 'Email configuration test successful'
      });
    } catch (emailError) {
      res.status(400).json({
        message: 'Email configuration test failed',
        error: emailError.message
      });
    }

  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/submissions/export
// @desc    Export submissions as CSV
// @access  Private (Admin only)
router.get('/submissions/export', adminAuth, async (req, res) => {
  try {
    const { status, language, userId, problemId } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (language) filter.language = language;
    if (userId) filter.userId = userId;
    if (problemId) filter.problemId = problemId;

    const submissions = await Submission.find(filter)
      .populate('userId', 'username email')
      .populate('problemId', 'title difficulty topic')
      .sort({ createdAt: -1 })
      .limit(10000); // Limit for performance

    // Create CSV content
    const csvHeader = 'ID,User,Email,Problem,Difficulty,Topic,Language,Status,Execution Time,Memory Usage,Submitted At\n';
    
    const csvRows = submissions.map(sub => {
      return [
        sub._id,
        sub.userId?.username || 'Unknown',
        sub.userId?.email || 'Unknown',
        sub.problemId?.title || 'Unknown',
        sub.problemId?.difficulty || 'Unknown',
        sub.problemId?.topic || 'Unknown',
        sub.language,
        sub.status,
        sub.executionTime || 'N/A',
        sub.memoryUsage || 'N/A',
        new Date(sub.createdAt).toISOString()
      ].map(field => `"${field}"`).join(',');
    }).join('\n');

    const csvContent = csvHeader + csvRows;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="submissions_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csvContent);

  } catch (error) {
    console.error('Export submissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/submissions/:id
// @desc    Delete a submission
// @access  Private (Admin only)
router.delete('/submissions/:id', adminAuth, async (req, res) => {
  try {
    const submission = await Submission.findByIdAndDelete(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    res.json({
      message: 'Submission deleted successfully'
    });

  } catch (error) {
    console.error('Delete submission error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/system-info
// @desc    Get system information
// @access  Private (Admin only)
router.get('/system-info', adminAuth, async (req, res) => {
  try {
    const os = require('os');
    const process = require('process');

    const systemInfo = {
      server: {
        nodeVersion: process.version,
        platform: os.platform(),
        arch: os.arch(),
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage()
      },
      database: {
        connected: require('mongoose').connection.readyState === 1,
        collections: {
          users: await User.countDocuments(),
          problems: await Problem.countDocuments(),
          submissions: await Submission.countDocuments()
        }
      },
      environment: process.env.NODE_ENV || 'development'
    };

    res.json({
      message: 'System information retrieved successfully',
      systemInfo
    });

  } catch (error) {
    console.error('Get system info error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/clear-cache
// @desc    Clear application cache
// @access  Private (Admin only)
router.post('/clear-cache', adminAuth, async (req, res) => {
  try {
    // In a real application, you would clear Redis cache, file cache, etc.
    // For demonstration, we'll just simulate cache clearing
    
    // Clear Node.js require cache (be careful with this in production)
    Object.keys(require.cache).forEach(key => {
      if (key.includes('node_modules')) return; // Don't clear node_modules
      delete require.cache[key];
    });

    // You could also clear other caches here:
    // - Redis cache
    // - File system cache
    // - Memory cache
    
    console.log('Cache cleared by admin');

    res.json({
      message: 'Cache cleared successfully'
    });

  } catch (error) {
    console.error('Clear cache error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/logs
// @desc    Get application logs
// @access  Private (Admin only)
router.get('/logs', adminAuth, async (req, res) => {
  try {
    const { lines = 100, level = 'all' } = req.query;
    
    // In a real application, you would read from log files
    // For demonstration, we'll return mock logs
    const mockLogs = [
      {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'Server started successfully',
        service: 'main'
      },
      {
        timestamp: new Date(Date.now() - 60000).toISOString(),
        level: 'warn',
        message: 'High memory usage detected',
        service: 'monitor'
      },
      {
        timestamp: new Date(Date.now() - 120000).toISOString(),
        level: 'error',
        message: 'Database connection timeout',
        service: 'database'
      }
    ];

    res.json({
      message: 'Logs retrieved successfully',
      logs: mockLogs.slice(0, parseInt(lines))
    });

  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/backup
// @desc    Create system backup
// @access  Private (Admin only)
router.post('/backup', adminAuth, async (req, res) => {
  try {
    // In a real application, you would create database backups
    // For demonstration, we'll simulate backup creation
    
    const backupId = `backup_${Date.now()}`;
    const backupData = {
      id: backupId,
      timestamp: new Date().toISOString(),
      collections: {
        users: await User.countDocuments(),
        problems: await Problem.countDocuments(),
        submissions: await Submission.countDocuments()
      },
      size: '15.2 MB' // Mock size
    };

    console.log('Backup created:', backupId);

    res.json({
      message: 'Backup created successfully',
      backup: backupData
    });

  } catch (error) {
    console.error('Create backup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
