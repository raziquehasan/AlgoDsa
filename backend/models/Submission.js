const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  code: {
    type: String,
    required: [true, 'Code is required']
  },
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'python', 'java', 'cpp', 'c']
  },
  status: {
    type: String,
    required: true,
    enum: [
      'Pending',
      'Accepted',
      'Wrong Answer',
      'Time Limit Exceeded',
      'Memory Limit Exceeded',
      'Runtime Error',
      'Compilation Error',
      'Internal Error'
    ],
    default: 'Pending'
  },
  executionTime: {
    type: Number, // in milliseconds
    default: 0
  },
  memoryUsage: {
    type: Number, // in KB
    default: 0
  },
  testResults: [{
    testCaseId: String,
    input: String,
    expectedOutput: String,
    actualOutput: String,
    status: {
      type: String,
      enum: ['Passed', 'Failed', 'Error']
    },
    executionTime: Number,
    memoryUsage: Number,
    errorMessage: String
  }],
  totalTestCases: {
    type: Number,
    default: 0
  },
  passedTestCases: {
    type: Number,
    default: 0
  },
  errorMessage: String,
  judge0Token: String, // For tracking Judge0 submission
  xpEarned: {
    type: Number,
    default: 0
  },
  isFirstAccepted: {
    type: Boolean,
    default: false
  },
  submissionNumber: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true
});

// Index for efficient queries
submissionSchema.index({ userId: 1, problemId: 1 });
submissionSchema.index({ userId: 1, createdAt: -1 });
submissionSchema.index({ problemId: 1, status: 1 });

// Calculate success rate for user
submissionSchema.statics.getUserSuccessRate = async function(userId) {
  const result = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalSubmissions: { $sum: 1 },
        acceptedSubmissions: {
          $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] }
        }
      }
    }
  ]);

  if (result.length === 0) return { successRate: 0, totalSubmissions: 0 };

  const { totalSubmissions, acceptedSubmissions } = result[0];
  const successRate = totalSubmissions > 0 ? (acceptedSubmissions / totalSubmissions) * 100 : 0;

  return { successRate: Math.round(successRate), totalSubmissions };
};

// Get user's recent submissions
submissionSchema.statics.getRecentSubmissions = function(userId, limit = 10) {
  return this.find({ userId })
    .populate('problemId', 'title difficulty topic')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Get problem statistics
submissionSchema.statics.getProblemStats = async function(problemId) {
  const result = await this.aggregate([
    { $match: { problemId: mongoose.Types.ObjectId(problemId) } },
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

  if (result.length === 0) {
    return {
      totalSubmissions: 0,
      acceptanceRate: 0,
      avgExecutionTime: 0,
      avgMemoryUsage: 0
    };
  }

  const stats = result[0];
  return {
    totalSubmissions: stats.totalSubmissions,
    acceptanceRate: stats.totalSubmissions > 0 
      ? Math.round((stats.acceptedSubmissions / stats.totalSubmissions) * 100)
      : 0,
    avgExecutionTime: Math.round(stats.avgExecutionTime || 0),
    avgMemoryUsage: Math.round(stats.avgMemoryUsage || 0)
  };
};

// Get user's topic-wise performance
submissionSchema.statics.getTopicPerformance = async function(userId) {
  const result = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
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
        _id: '$problem.topic',
        totalSubmissions: { $sum: 1 },
        acceptedSubmissions: {
          $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] }
        },
        uniqueProblems: { $addToSet: '$problemId' }
      }
    },
    {
      $project: {
        topic: '$_id',
        totalSubmissions: 1,
        acceptedSubmissions: 1,
        uniqueProblemsSolved: { $size: '$uniqueProblems' },
        successRate: {
          $cond: [
            { $gt: ['$totalSubmissions', 0] },
            { $multiply: [{ $divide: ['$acceptedSubmissions', '$totalSubmissions'] }, 100] },
            0
          ]
        }
      }
    }
  ]);

  return result;
};

module.exports = mongoose.model('Submission', submissionSchema);
