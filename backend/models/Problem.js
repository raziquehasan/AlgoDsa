const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema({
  input: {
    type: String,
    required: true
  },
  expectedOutput: {
    type: String,
    required: true
  },
  isHidden: {
    type: Boolean,
    default: false
  },
  explanation: String
});

const codeExampleSchema = new mongoose.Schema({
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'python', 'java', 'cpp', 'c']
  },
  code: {
    type: String,
    required: true
  },
  explanation: String
});

const hintSchema = new mongoose.Schema({
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  content: {
    type: String,
    required: true
  },
  codeSnippet: String
});

const problemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Problem title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Problem description is required']
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard']
  },
  topic: {
    type: String,
    required: true,
    enum: [
      'arrays', 'strings', 'linkedLists', 'stacks', 'queues',
      'trees', 'graphs', 'recursion', 'dynamicProgramming',
      'sorting', 'searching', 'math', 'greedy', 'backtracking'
    ]
  },
  tags: [{
    type: String,
    trim: true
  }],
  constraints: {
    type: String,
    required: true
  },
  examples: [{
    input: String,
    output: String,
    explanation: String
  }],
  testCases: [testCaseSchema],
  codeExamples: [codeExampleSchema],
  hints: [hintSchema],
  starterCode: {
    javascript: String,
    python: String,
    java: String,
    cpp: String,
    c: String
  },
  solution: {
    approach: String,
    timeComplexity: String,
    spaceComplexity: String,
    code: {
      javascript: String,
      python: String,
      java: String,
      cpp: String,
      c: String
    }
  },
  stats: {
    totalSubmissions: {
      type: Number,
      default: 0
    },
    successfulSubmissions: {
      type: Number,
      default: 0
    },
    acceptanceRate: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalRatings: {
      type: Number,
      default: 0
    }
  },
  xpReward: {
    type: Number,
    default: function() {
      const difficultyPoints = {
        'Easy': 10,
        'Medium': 25,
        'Hard': 50
      };
      return difficultyPoints[this.difficulty] || 10;
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create slug from title
problemSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }
  next();
});

// Update acceptance rate
problemSchema.methods.updateAcceptanceRate = function() {
  if (this.stats.totalSubmissions === 0) {
    this.stats.acceptanceRate = 0;
  } else {
    this.stats.acceptanceRate = Math.round(
      (this.stats.successfulSubmissions / this.stats.totalSubmissions) * 100
    );
  }
};

// Add rating
problemSchema.methods.addRating = function(rating) {
  const currentTotal = this.stats.averageRating * this.stats.totalRatings;
  this.stats.totalRatings += 1;
  this.stats.averageRating = (currentTotal + rating) / this.stats.totalRatings;
};

// Get problems by difficulty and topic
problemSchema.statics.getByFilters = function(filters = {}) {
  const query = { isActive: true };
  
  if (filters.difficulty) {
    query.difficulty = filters.difficulty;
  }
  
  if (filters.topic) {
    query.topic = filters.topic;
  }
  
  if (filters.tags && filters.tags.length > 0) {
    query.tags = { $in: filters.tags };
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Problem', problemSchema);
