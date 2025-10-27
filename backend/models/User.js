const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [20, 'Username cannot exceed 20 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  profile: {
    firstName: {
      type: String,
      trim: true,
      maxlength: [30, 'First name cannot exceed 30 characters']
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: [30, 'Last name cannot exceed 30 characters']
    },
    avatar: {
      type: String,
      default: ''
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters']
    },
    preferredLanguage: {
      type: String,
      enum: ['javascript', 'python', 'java', 'cpp', 'c'],
      default: 'javascript'
    },
    location: {
      type: String,
      maxlength: [100, 'Location cannot exceed 100 characters']
    },
    website: {
      type: String,
      maxlength: [200, 'Website URL cannot exceed 200 characters']
    }
  },
  stats: {
    totalProblems: {
      type: Number,
      default: 0
    },
    solvedProblems: {
      type: Number,
      default: 0
    },
    accuracyRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    totalSubmissions: {
      type: Number,
      default: 0
    },
    successfulSubmissions: {
      type: Number,
      default: 0
    },
    currentStreak: {
      type: Number,
      default: 0
    },
    longestStreak: {
      type: Number,
      default: 0
    },
    lastSolvedDate: {
      type: Date
    }
  },
  progress: {
    xpPoints: {
      type: Number,
      default: 0
    },
    level: {
      type: Number,
      default: 1
    },
    badges: [{
      name: String,
      description: String,
      icon: String,
      earnedAt: {
        type: Date,
        default: Date.now
      }
    }],
    topicMastery: {
      arrays: { type: Number, default: 0, min: 0, max: 100 },
      strings: { type: Number, default: 0, min: 0, max: 100 },
      linkedLists: { type: Number, default: 0, min: 0, max: 100 },
      stacks: { type: Number, default: 0, min: 0, max: 100 },
      queues: { type: Number, default: 0, min: 0, max: 100 },
      trees: { type: Number, default: 0, min: 0, max: 100 },
      graphs: { type: Number, default: 0, min: 0, max: 100 },
      recursion: { type: Number, default: 0, min: 0, max: 100 },
      dynamicProgramming: { type: Number, default: 0, min: 0, max: 100 },
      sorting: { type: Number, default: 0, min: 0, max: 100 },
      searching: { type: Number, default: 0, min: 0, max: 100 }
    }
  },
  solvedProblems: [{
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem'
    },
    solvedAt: {
      type: Date,
      default: Date.now
    },
    language: String,
    attempts: {
      type: Number,
      default: 1
    }
  }],
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system'
    },
    emailNotifications: {
      type: Boolean,
      default: true
    },
    dailyReminders: {
      type: Boolean,
      default: false
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Calculate user level based on XP
userSchema.methods.calculateLevel = function() {
  const xp = this.progress.xpPoints;
  return Math.floor(Math.sqrt(xp / 100)) + 1;
};

// Update accuracy rate
userSchema.methods.updateAccuracy = function() {
  if (this.stats.totalSubmissions === 0) {
    this.stats.accuracyRate = 0;
  } else {
    this.stats.accuracyRate = Math.round(
      (this.stats.successfulSubmissions / this.stats.totalSubmissions) * 100
    );
  }
};

// Add XP points and update level
userSchema.methods.addXP = function(points) {
  this.progress.xpPoints += points;
  this.progress.level = this.calculateLevel();
};

module.exports = mongoose.model('User', userSchema);
