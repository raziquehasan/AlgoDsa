const express = require('express');
const { body, validationResult } = require('express-validator');
const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
// Use mock service if Judge0 is not available
let judge0Service;
try {
  judge0Service = require('../services/judge0Service');
} catch (error) {
  console.log('⚠️ Judge0 service not available, using mock service');
  judge0Service = require('../services/mockJudge0Service');
}

const router = express.Router();

// Language ID mapping for Judge0
const LANGUAGE_IDS = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  java: 62,       // Java
  cpp: 54,        // C++ (GCC 9.2.0)
  c: 50          // C (GCC 9.2.0)
};

// @route   POST /api/submissions
// @desc    Submit code for a problem
// @access  Private
router.post('/', [
  body('problemId')
    .isMongoId()
    .withMessage('Invalid problem ID'),
  body('code')
    .notEmpty()
    .withMessage('Code is required')
    .isLength({ max: 50000 })
    .withMessage('Code cannot exceed 50,000 characters'),
  body('language')
    .isIn(['javascript', 'python', 'java', 'cpp', 'c'])
    .withMessage('Invalid programming language')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { problemId, code, language } = req.body;

    // Find the problem
    const problem = await Problem.findById(problemId);
    if (!problem || !problem.isActive) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    // Count user's previous submissions for this problem
    const submissionCount = await Submission.countDocuments({
      userId: req.user._id,
      problemId
    });

    // Create submission record
    const submission = new Submission({
      userId: req.user._id,
      problemId,
      code,
      language,
      submissionNumber: submissionCount + 1
    });

    await submission.save();

    // Execute code using Judge0
    try {
      const judge0Response = await judge0Service.executeWithTestCases(code, language, problem.testCases);
      
      // Update submission with results
      submission.status = judge0Response.verdict;
      submission.executionTime = judge0Response.results[0]?.executionTime || 0;
      submission.memoryUsage = judge0Response.results[0]?.memoryUsed || 0;
      submission.testResults = judge0Response.results;
      submission.totalTestCases = judge0Response.totalTests;
      submission.passedTestCases = judge0Response.passedTests;
      submission.errorMessage = judge0Response.results.find(r => r.error)?.error || null;

      // Check if this is the first accepted solution
      if (submission.status === 'Accepted') {
        const previousAccepted = await Submission.findOne({
          userId: req.user._id,
          problemId,
          status: 'Accepted'
        });

        if (!previousAccepted) {
          submission.isFirstAccepted = true;
          submission.xpEarned = problem.xpReward;

          // Update user progress
          await updateUserProgress(req.user._id, problem, submission.xpEarned);
        }
      }

      await submission.save();

      // Update problem statistics
      problem.stats.totalSubmissions += 1;
      if (submission.status === 'Accepted') {
        problem.stats.successfulSubmissions += 1;
      }
      problem.updateAcceptanceRate();
      await problem.save();

      // Return submission result
      const populatedSubmission = await Submission.findById(submission._id)
        .populate('problemId', 'title difficulty topic xpReward');

      res.json({
        message: 'Code submitted successfully',
        submission: populatedSubmission
      });

    } catch (executeError) {
      console.error('Code execution error:', executeError);
      
      // Update submission with error
      submission.status = 'Internal Error';
      submission.errorMessage = 'Code execution failed';
      await submission.save();

      res.status(500).json({
        message: 'Code execution failed',
        submission
      });
    }

  } catch (error) {
    console.error('Submit code error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/submissions/test-judge0
// @desc    Test Judge0 API connection
// @access  Private
router.get('/test-judge0', auth, async (req, res) => {
  try {
    const systemInfo = await judge0Service.getSystemInfo();
    const supportedLanguages = judge0Service.getSupportedLanguages();
    
    res.json({
      message: 'Judge0 API connection successful',
      systemInfo,
      supportedLanguages,
      apiStatus: 'Connected'
    });
  } catch (error) {
    console.error('Judge0 test error:', error);
    res.status(500).json({
      message: 'Judge0 API connection failed',
      error: error.message,
      apiStatus: 'Disconnected'
    });
  }
});

// @route   POST /api/submissions/run-code
// @desc    Run code without saving submission (for testing)
// @access  Private
router.post('/run-code', [
  body('code')
    .notEmpty()
    .withMessage('Code is required'),
  body('language')
    .isIn(['javascript', 'python', 'java', 'cpp', 'c'])
    .withMessage('Invalid programming language'),
  body('input')
    .optional()
    .isString()
    .withMessage('Input must be a string')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { code, language, input = '' } = req.body;

    // Create a simple test case for code execution
    const testCases = [{
      input: input,
      expectedOutput: '' // No expected output for simple run
    }];

    const result = await judge0Service.executeWithTestCases(code, language, testCases);
    
    res.json({
      message: 'Code executed successfully',
      result: result.results[0], // Return first (and only) result
      executionTime: result.results[0]?.executionTime,
      memoryUsed: result.results[0]?.memoryUsed,
      output: result.results[0]?.actualOutput,
      status: result.results[0]?.status,
      stderr: result.results[0]?.stderr
    });

  } catch (error) {
    console.error('Run code error:', error);
    res.status(500).json({
      message: 'Code execution failed',
      error: error.message
    });
  }
});

// Update user progress after successful submission
async function updateUserProgress(userId, problem, xpEarned) {
  const user = await User.findById(userId);
  
  // Add XP and update level
  user.addXP(xpEarned);
  
  // Update stats
  user.stats.solvedProblems += 1;
  user.stats.successfulSubmissions += 1;
  user.stats.lastSolvedDate = new Date();
  
  // Update topic mastery (simplified calculation)
  const topicKey = problem.topic;
  if (user.progress.topicMastery[topicKey] !== undefined) {
    user.progress.topicMastery[topicKey] = Math.min(
      user.progress.topicMastery[topicKey] + 10,
      100
    );
  }
  
  // Add to solved problems
  user.solvedProblems.push({
    problemId: problem._id,
    language: problem.language,
    solvedAt: new Date()
  });
  
  // Update accuracy rate
  user.updateAccuracy();
  
  // Check for badges (simplified)
  checkAndAwardBadges(user, problem);
  
  await user.save();
}

// Check and award badges
function checkAndAwardBadges(user, problem) {
  const badges = [];
  
  // First problem badge
  if (user.stats.solvedProblems === 1) {
    badges.push({
      name: 'First Steps',
      description: 'Solved your first problem',
      icon: '🎯'
    });
  }
  
  // Milestone badges
  const milestones = [10, 25, 50, 100, 250, 500];
  milestones.forEach(milestone => {
    if (user.stats.solvedProblems === milestone) {
      badges.push({
        name: `${milestone} Problems`,
        description: `Solved ${milestone} problems`,
        icon: '🏆'
      });
    }
  });
  
  // Topic mastery badges
  Object.entries(user.progress.topicMastery).forEach(([topic, mastery]) => {
    if (mastery >= 100) {
      const existingBadge = user.progress.badges.find(
        badge => badge.name === `${topic} Master`
      );
      
      if (!existingBadge) {
        badges.push({
          name: `${topic} Master`,
          description: `Mastered ${topic} topic`,
          icon: '🎓'
        });
      }
    }
  });
  
  // Add new badges
  badges.forEach(badge => {
    user.progress.badges.push(badge);
  });
}

// @route   GET /api/submissions/user/:userId
// @desc    Get user's submissions
// @access  Private
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20, status, language, problemId } = req.query;

    // Check if user can access these submissions
    if (userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const filter = { userId };
    if (status) filter.status = status;
    if (language) filter.language = language;
    if (problemId) filter.problemId = problemId;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const submissions = await Submission.find(filter)
      .populate('problemId', 'title difficulty topic slug')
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
    console.error('Get user submissions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/submissions/:id
// @desc    Get submission details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('userId', 'username')
      .populate('problemId', 'title difficulty topic slug');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check if user can access this submission
    if (submission.userId._id.toString() !== req.user._id.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      message: 'Submission retrieved successfully',
      submission
    });

  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
