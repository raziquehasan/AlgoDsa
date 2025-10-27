const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Problem = require('../models/Problem');

const sampleProblems = [
  {
    title: "Two Sum",
    slug: "two-sum",
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: "Easy",
    topic: "arrays",
    tags: ["array", "hash-table"],
    constraints: `- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9
- Only one valid answer exists.`,
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
        explanation: "Because nums[1] + nums[2] == 6, we return [1, 2]."
      }
    ],
    testCases: [
      {
        input: "[2,7,11,15]\n9",
        expectedOutput: "[0,1]",
        isHidden: false
      },
      {
        input: "[3,2,4]\n6",
        expectedOutput: "[1,2]",
        isHidden: false
      },
      {
        input: "[3,3]\n6",
        expectedOutput: "[0,1]",
        isHidden: true
      }
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
    // Your code here
}`,
      python: `def two_sum(nums, target):
    # Your code here
    pass`,
      java: `public int[] twoSum(int[] nums, int target) {
    // Your code here
}`,
      cpp: `vector<int> twoSum(vector<int>& nums, int target) {
    // Your code here
}`,
      c: `int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    // Your code here
}`
    },
    hints: [
      {
        level: 1,
        content: "Think about what you need to find for each number in the array."
      },
      {
        level: 2,
        content: "For each number x, you need to find if (target - x) exists in the array."
      },
      {
        level: 3,
        content: "Use a hash map to store numbers you've seen and their indices."
      }
    ]
  },
  {
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: "Easy",
    topic: "stacks",
    tags: ["string", "stack"],
    constraints: `- 1 <= s.length <= 10^4
- s consists of parentheses only '()[]{}'.`,
    examples: [
      {
        input: 's = "()"',
        output: "true",
        explanation: "The string contains valid parentheses."
      },
      {
        input: 's = "()[]{}"',
        output: "true",
        explanation: "All brackets are properly matched."
      },
      {
        input: 's = "(]"',
        output: "false",
        explanation: "Brackets are not properly matched."
      }
    ],
    testCases: [
      {
        input: "()",
        expectedOutput: "true",
        isHidden: false
      },
      {
        input: "()[]{}",
        expectedOutput: "true",
        isHidden: false
      },
      {
        input: "(]",
        expectedOutput: "false",
        isHidden: false
      },
      {
        input: "([)]",
        expectedOutput: "false",
        isHidden: true
      }
    ],
    starterCode: {
      javascript: `function isValid(s) {
    // Your code here
}`,
      python: `def is_valid(s):
    # Your code here
    pass`,
      java: `public boolean isValid(String s) {
    // Your code here
}`,
      cpp: `bool isValid(string s) {
    // Your code here
}`,
      c: `bool isValid(char* s) {
    // Your code here
}`
    },
    hints: [
      {
        level: 1,
        content: "Think about the Last In, First Out (LIFO) property."
      },
      {
        level: 2,
        content: "Use a stack data structure to keep track of opening brackets."
      },
      {
        level: 3,
        content: "When you see a closing bracket, check if it matches the most recent opening bracket."
      }
    ]
  },
  {
    title: "Binary Tree Inorder Traversal",
    slug: "binary-tree-inorder-traversal",
    description: `Given the root of a binary tree, return the inorder traversal of its nodes' values.

Inorder traversal visits nodes in the following order: Left subtree, Root, Right subtree.`,
    difficulty: "Easy",
    topic: "trees",
    tags: ["tree", "depth-first-search", "binary-tree"],
    constraints: `- The number of nodes in the tree is in the range [0, 100].
- -100 <= Node.val <= 100`,
    examples: [
      {
        input: "root = [1,null,2,3]",
        output: "[1,3,2]",
        explanation: "Inorder traversal: left -> root -> right"
      },
      {
        input: "root = []",
        output: "[]",
        explanation: "Empty tree returns empty array"
      }
    ],
    testCases: [
      {
        input: "[1,null,2,3]",
        expectedOutput: "[1,3,2]",
        isHidden: false
      },
      {
        input: "[]",
        expectedOutput: "[]",
        isHidden: false
      },
      {
        input: "[1,2,3,4,5]",
        expectedOutput: "[4,2,5,1,3]",
        isHidden: true
      }
    ],
    starterCode: {
      javascript: `function inorderTraversal(root) {
    // Your code here
}`,
      python: `def inorder_traversal(root):
    # Your code here
    pass`,
      java: `public List<Integer> inorderTraversal(TreeNode root) {
    // Your code here
}`,
      cpp: `vector<int> inorderTraversal(TreeNode* root) {
    // Your code here
}`,
      c: `int* inorderTraversal(struct TreeNode* root, int* returnSize) {
    // Your code here
}`
    },
    hints: [
      {
        level: 1,
        content: "Remember the order: Left, Root, Right."
      },
      {
        level: 2,
        content: "You can solve this recursively or iteratively using a stack."
      },
      {
        level: 3,
        content: "For recursive: traverse left, add current value, traverse right."
      }
    ]
  },
  {
    title: "Maximum Subarray",
    slug: "maximum-subarray",
    description: `Given an integer array nums, find the subarray with the largest sum, and return its sum.

A subarray is a contiguous non-empty sequence of elements within an array.`,
    difficulty: "Medium",
    topic: "dynamicProgramming",
    tags: ["array", "divide-and-conquer", "dynamic-programming"],
    constraints: `- 1 <= nums.length <= 10^5
- -10^4 <= nums[i] <= 10^4`,
    examples: [
      {
        input: "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        output: "6",
        explanation: "The subarray [4,-1,2,1] has the largest sum 6."
      },
      {
        input: "nums = [1]",
        output: "1",
        explanation: "The subarray [1] has the largest sum 1."
      }
    ],
    testCases: [
      {
        input: "[-2,1,-3,4,-1,2,1,-5,4]",
        expectedOutput: "6",
        isHidden: false
      },
      {
        input: "[1]",
        expectedOutput: "1",
        isHidden: false
      },
      {
        input: "[5,4,-1,7,8]",
        expectedOutput: "23",
        isHidden: true
      }
    ],
    starterCode: {
      javascript: `function maxSubArray(nums) {
    // Your code here
}`,
      python: `def max_sub_array(nums):
    # Your code here
    pass`,
      java: `public int maxSubArray(int[] nums) {
    // Your code here
}`,
      cpp: `int maxSubArray(vector<int>& nums) {
    // Your code here
}`,
      c: `int maxSubArray(int* nums, int numsSize) {
    // Your code here
}`
    },
    hints: [
      {
        level: 1,
        content: "Think about whether to extend the current subarray or start a new one."
      },
      {
        level: 2,
        content: "This is a classic dynamic programming problem (Kadane's Algorithm)."
      },
      {
        level: 3,
        content: "Keep track of the maximum sum ending at each position."
      }
    ]
  },
  {
    title: "Climbing Stairs",
    slug: "climbing-stairs",
    description: `You are climbing a staircase. It takes n steps to reach the top.

Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    difficulty: "Easy",
    topic: "dynamicProgramming",
    tags: ["math", "dynamic-programming", "memoization"],
    constraints: `- 1 <= n <= 45`,
    examples: [
      {
        input: "n = 2",
        output: "2",
        explanation: "There are two ways to climb to the top: 1+1 or 2."
      },
      {
        input: "n = 3",
        output: "3",
        explanation: "There are three ways: 1+1+1, 1+2, or 2+1."
      }
    ],
    testCases: [
      {
        input: "2",
        expectedOutput: "2",
        isHidden: false
      },
      {
        input: "3",
        expectedOutput: "3",
        isHidden: false
      },
      {
        input: "5",
        expectedOutput: "8",
        isHidden: true
      }
    ],
    starterCode: {
      javascript: `function climbStairs(n) {
    // Your code here
}`,
      python: `def climb_stairs(n):
    # Your code here
    pass`,
      java: `public int climbStairs(int n) {
    // Your code here
}`,
      cpp: `int climbStairs(int n) {
    // Your code here
}`,
      c: `int climbStairs(int n) {
    // Your code here
}`
    },
    hints: [
      {
        level: 1,
        content: "Think about how many ways you can reach step n from the previous steps."
      },
      {
        level: 2,
        content: "To reach step n, you can come from step n-1 or step n-2."
      },
      {
        level: 3,
        content: "This follows the Fibonacci sequence pattern: f(n) = f(n-1) + f(n-2)."
      }
    ]
  }
];

const sampleUsers = [
  {
    username: 'demo',
    email: 'demo@algohaven.com',
    password: 'demo123',
    profile: {
      firstName: 'Demo',
      lastName: 'User',
      bio: 'Demo account for testing AlgoHaven features',
      preferredLanguage: 'javascript'
    },
    stats: {
      solvedProblems: 15,
      accuracyRate: 85,
      totalSubmissions: 25,
      successfulSubmissions: 20,
      currentStreak: 5,
      longestStreak: 12
    },
    progress: {
      xpPoints: 750,
      level: 8,
      badges: [
        {
          name: 'First Steps',
          description: 'Solved your first problem',
          icon: '🎯',
          earnedAt: new Date('2024-01-15')
        },
        {
          name: '10 Problems',
          description: 'Solved 10 problems',
          icon: '🏆',
          earnedAt: new Date('2024-02-01')
        }
      ],
      topicMastery: {
        arrays: 80,
        strings: 70,
        linkedLists: 60,
        stacks: 90,
        queues: 50,
        trees: 40,
        graphs: 20,
        recursion: 65,
        dynamicProgramming: 30,
        sorting: 75,
        searching: 85
      }
    }
  },
  {
    username: 'alice_codes',
    email: 'alice@example.com',
    password: 'password123',
    profile: {
      firstName: 'Alice',
      lastName: 'Johnson',
      bio: 'Software engineer passionate about algorithms',
      preferredLanguage: 'python',
      location: 'San Francisco, CA'
    },
    stats: {
      solvedProblems: 45,
      accuracyRate: 92,
      totalSubmissions: 60,
      successfulSubmissions: 55,
      currentStreak: 12,
      longestStreak: 25
    },
    progress: {
      xpPoints: 2250,
      level: 15,
      badges: [
        {
          name: 'First Steps',
          description: 'Solved your first problem',
          icon: '🎯'
        },
        {
          name: '25 Problems',
          description: 'Solved 25 problems',
          icon: '🏆'
        },
        {
          name: 'Arrays Master',
          description: 'Mastered arrays topic',
          icon: '🎓'
        }
      ],
      topicMastery: {
        arrays: 100,
        strings: 95,
        linkedLists: 85,
        stacks: 90,
        queues: 80,
        trees: 75,
        graphs: 60,
        recursion: 88,
        dynamicProgramming: 70,
        sorting: 95,
        searching: 90
      }
    }
  },
  {
    username: 'bob_dev',
    email: 'bob@example.com',
    password: 'password123',
    profile: {
      firstName: 'Bob',
      lastName: 'Smith',
      bio: 'CS student preparing for interviews',
      preferredLanguage: 'java',
      location: 'New York, NY'
    },
    stats: {
      solvedProblems: 28,
      accuracyRate: 78,
      totalSubmissions: 42,
      successfulSubmissions: 33,
      currentStreak: 3,
      longestStreak: 8
    },
    progress: {
      xpPoints: 1400,
      level: 12,
      badges: [
        {
          name: 'First Steps',
          description: 'Solved your first problem',
          icon: '🎯'
        },
        {
          name: '25 Problems',
          description: 'Solved 25 problems',
          icon: '🏆'
        }
      ],
      topicMastery: {
        arrays: 85,
        strings: 75,
        linkedLists: 70,
        stacks: 80,
        queues: 65,
        trees: 55,
        graphs: 40,
        recursion: 60,
        dynamicProgramming: 45,
        sorting: 80,
        searching: 75
      }
    }
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Problem.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`Created user: ${user.username}`);
    }

    // Create problems
    for (const problemData of sampleProblems) {
      const problem = new Problem(problemData);
      await problem.save();
      console.log(`Created problem: ${problem.title}`);
    }

    console.log('Database seeded successfully!');
    console.log('\nDemo credentials:');
    console.log('Email: demo@algohaven.com');
    console.log('Password: demo123');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
seedDatabase();
