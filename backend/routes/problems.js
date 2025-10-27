const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Problem = require('../models/Problem');
const Submission = require('../models/Submission');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/problems
// @desc    Get all problems with filtering and pagination
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty'),
  query('topic').optional().isIn([
    'arrays', 'strings', 'linkedLists', 'linked-lists', 'stacks', 'queues',
    'trees', 'graphs', 'recursion', 'dynamicProgramming', 'dynamic-programming',
    'sorting', 'searching', 'math', 'greedy', 'backtracking'
  ]).withMessage('Invalid topic')
], optionalAuth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 20,
      difficulty,
      topic: rawTopic,
      tags,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Normalize topic from kebab-case to camelCase
    const topicMap = {
      'linked-lists': 'linkedLists',
      'dynamic-programming': 'dynamicProgramming'
    };
    const topic = rawTopic ? (topicMap[rawTopic] || rawTopic) : undefined;

    // Build filter object
    const filter = { isActive: true };
    
    if (difficulty) filter.difficulty = difficulty;
    if (topic) filter.topic = topic;
    if (tags) filter.tags = { $in: tags.split(',') };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get problems with pagination
    const problems = await Problem.find(filter)
      .select('title slug difficulty topic tags stats xpReward createdAt')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const totalProblems = await Problem.countDocuments(filter);
    const totalPages = Math.ceil(totalProblems / parseInt(limit));

    // If user is authenticated, add their submission status
    let problemsWithStatus = problems;
    if (req.user) {
      const userSubmissions = await Submission.find({
        userId: req.user._id,
        problemId: { $in: problems.map(p => p._id) },
        status: 'Accepted'
      }).select('problemId');

      const solvedProblemIds = new Set(
        userSubmissions.map(sub => sub.problemId.toString())
      );

      problemsWithStatus = problems.map(problem => ({
        ...problem.toObject(),
        isSolved: solvedProblemIds.has(problem._id.toString())
      }));
    }

    res.json({
      message: 'Problems retrieved successfully',
      problems: problemsWithStatus,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalProblems,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error('Get problems error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/problems/:slug
// @desc    Get single problem by slug
// @access  Public
router.get('/:slug', optionalAuth, async (req, res) => {
  try {
    const { slug } = req.params;

    const problem = await Problem.findOne({ slug, isActive: true });
    
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    // Remove solution from response unless user has solved it
    let problemResponse = problem.toObject();
    let userHasSolved = false;

    if (req.user) {
      const userSubmission = await Submission.findOne({
        userId: req.user._id,
        problemId: problem._id,
        status: 'Accepted'
      });
      userHasSolved = !!userSubmission;

      // Get user's submission history for this problem
      const userSubmissions = await Submission.find({
        userId: req.user._id,
        problemId: problem._id
      })
      .select('status language createdAt executionTime memoryUsage')
      .sort({ createdAt: -1 })
      .limit(10);

      problemResponse.userSubmissions = userSubmissions;
      problemResponse.isSolved = userHasSolved;
    }

    // Hide solution if user hasn't solved the problem
    if (!userHasSolved) {
      delete problemResponse.solution;
    }

    res.json({
      message: 'Problem retrieved successfully',
      problem: problemResponse
    });

  } catch (error) {
    console.error('Get problem error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/problems/:slug/hints
// @desc    Get hints for a problem
// @access  Private
router.get('/:slug/hints', auth, async (req, res) => {
  try {
    const { slug } = req.params;
    const { level } = req.query;

    const problem = await Problem.findOne({ slug, isActive: true })
      .select('hints');
    
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    let hints = problem.hints;
    
    // Filter hints by level if specified
    if (level) {
      hints = hints.filter(hint => hint.level <= parseInt(level));
    }

    // Sort hints by level
    hints.sort((a, b) => a.level - b.level);

    res.json({
      message: 'Hints retrieved successfully',
      hints
    });

  } catch (error) {
    console.error('Get hints error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/problems/:slug/rate
// @desc    Rate a problem
// @access  Private
router.post('/:slug/rate', [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
], auth, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { slug } = req.params;
    const { rating } = req.body;

    const problem = await Problem.findOne({ slug, isActive: true });
    
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    // Check if user has solved this problem
    const userSubmission = await Submission.findOne({
      userId: req.user._id,
      problemId: problem._id,
      status: 'Accepted'
    });

    if (!userSubmission) {
      return res.status(400).json({ 
        message: 'You must solve the problem before rating it' 
      });
    }

    // Add rating to problem
    problem.addRating(rating);
    await problem.save();

    res.json({
      message: 'Rating submitted successfully',
      averageRating: problem.stats.averageRating,
      totalRatings: problem.stats.totalRatings
    });

  } catch (error) {
    console.error('Rate problem error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/problems/stats/overview
// @desc    Get problems overview statistics
// @access  Public
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Problem.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalProblems: { $sum: 1 },
          easyProblems: {
            $sum: { $cond: [{ $eq: ['$difficulty', 'Easy'] }, 1, 0] }
          },
          mediumProblems: {
            $sum: { $cond: [{ $eq: ['$difficulty', 'Medium'] }, 1, 0] }
          },
          hardProblems: {
            $sum: { $cond: [{ $eq: ['$difficulty', 'Hard'] }, 1, 0] }
          }
        }
      }
    ]);

    const topicStats = await Problem.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$topic',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      message: 'Problem statistics retrieved successfully',
      overview: stats[0] || {
        totalProblems: 0,
        easyProblems: 0,
        mediumProblems: 0,
        hardProblems: 0
      },
      topicDistribution: topicStats
    });

  } catch (error) {
    console.error('Get problem stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
