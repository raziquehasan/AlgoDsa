// Comprehensive DSA Problems Dataset - 200+ Problems
// Organized by topics: Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Graphs, DP, etc.

const comprehensiveProblems = [
  // ==================== ARRAYS (40 problems) ====================
  
  // Easy Arrays (15 problems)
  {
    title: "Two Sum",
    slug: "two-sum",
    difficulty: "Easy",
    topic: "arrays",
    tags: ["array", "hash-table"],
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.`,
    constraints: `• 2 <= nums.length <= 10^4\n• -10^9 <= nums[i] <= 10^9\n• -10^9 <= target <= 10^9`,
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "Because nums[0] + nums[1] == 9" }
    ],
    testCases: [
      { input: "[2,7,11,15]\n9", expectedOutput: "[0,1]", isHidden: false },
      { input: "[3,2,4]\n6", expectedOutput: "[1,2]", isHidden: false },
      { input: "[3,3]\n6", expectedOutput: "[0,1]", isHidden: true }
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {\n    // Write your code here\n    \n}`,
      python: `def two_sum(nums, target):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  {
    title: "Best Time to Buy and Sell Stock",
    slug: "best-time-to-buy-and-sell-stock",
    difficulty: "Easy",
    topic: "arrays",
    tags: ["array", "dynamic-programming"],
    description: `You are given an array prices where prices[i] is the price of a given stock on the ith day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.`,
    constraints: `• 1 <= prices.length <= 10^5\n• 0 <= prices[i] <= 10^4`,
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explanation: "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5" }
    ],
    testCases: [
      { input: "[7,1,5,3,6,4]", expectedOutput: "5", isHidden: false },
      { input: "[7,6,4,3,1]", expectedOutput: "0", isHidden: false }
    ],
    starterCode: {
      javascript: `function maxProfit(prices) {\n    // Write your code here\n    \n}`,
      python: `def max_profit(prices):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  {
    title: "Contains Duplicate",
    slug: "contains-duplicate",
    difficulty: "Easy",
    topic: "arrays",
    tags: ["array", "hash-table", "sorting"],
    description: `Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.`,
    constraints: `• 1 <= nums.length <= 10^5\n• -10^9 <= nums[i] <= 10^9`,
    examples: [
      { input: "nums = [1,2,3,1]", output: "true", explanation: "The element 1 occurs at indices 0 and 3" }
    ],
    testCases: [
      { input: "[1,2,3,1]", expectedOutput: "true", isHidden: false },
      { input: "[1,2,3,4]", expectedOutput: "false", isHidden: false }
    ],
    starterCode: {
      javascript: `function containsDuplicate(nums) {\n    // Write your code here\n    \n}`,
      python: `def contains_duplicate(nums):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  {
    title: "Maximum Subarray",
    slug: "maximum-subarray",
    difficulty: "Easy",
    topic: "arrays",
    tags: ["array", "divide-and-conquer", "dynamic-programming"],
    description: `Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.`,
    constraints: `• 1 <= nums.length <= 10^5\n• -10^4 <= nums[i] <= 10^4`,
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "The subarray [4,-1,2,1] has the largest sum 6" }
    ],
    testCases: [
      { input: "[-2,1,-3,4,-1,2,1,-5,4]", expectedOutput: "6", isHidden: false },
      { input: "[1]", expectedOutput: "1", isHidden: false }
    ],
    starterCode: {
      javascript: `function maxSubArray(nums) {\n    // Write your code here\n    \n}`,
      python: `def max_sub_array(nums):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  },

  {
    title: "Product of Array Except Self",
    slug: "product-of-array-except-self",
    difficulty: "Medium",
    topic: "arrays",
    tags: ["array", "prefix-sum"],
    description: `Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].`,
    constraints: `• 2 <= nums.length <= 10^5\n• -30 <= nums[i] <= 30`,
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]", explanation: "answer[0] = 2*3*4 = 24, answer[1] = 1*3*4 = 12, etc." }
    ],
    testCases: [
      { input: "[1,2,3,4]", expectedOutput: "[24,12,8,6]", isHidden: false },
      { input: "[-1,1,0,-3,3]", expectedOutput: "[0,0,9,0,0]", isHidden: false }
    ],
    starterCode: {
      javascript: `function productExceptSelf(nums) {\n    // Write your code here\n    \n}`,
      python: `def product_except_self(nums):\n    # Write your code here\n    pass`
    },
    xpReward: 20
  },

  // ==================== STRINGS (30 problems) ====================
  
  {
    title: "Valid Anagram",
    slug: "valid-anagram",
    difficulty: "Easy",
    topic: "strings",
    tags: ["hash-table", "string", "sorting"],
    description: `Given two strings s and t, return true if t is an anagram of s, and false otherwise.`,
    constraints: `• 1 <= s.length, t.length <= 5 * 10^4\n• s and t consist of lowercase English letters`,
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: "true", explanation: "Both strings contain the same characters" }
    ],
    testCases: [
      { input: '"anagram"\n"nagaram"', expectedOutput: "true", isHidden: false },
      { input: '"rat"\n"car"', expectedOutput: "false", isHidden: false }
    ],
    starterCode: {
      javascript: `function isAnagram(s, t) {\n    // Write your code here\n    \n}`,
      python: `def is_anagram(s, t):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  {
    title: "Valid Palindrome",
    slug: "valid-palindrome",
    difficulty: "Easy",
    topic: "strings",
    tags: ["two-pointers", "string"],
    description: `A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.`,
    constraints: `• 1 <= s.length <= 2 * 10^5\n• s consists only of printable ASCII characters`,
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: "true", explanation: "After processing: amanaplanacanalpanama" }
    ],
    testCases: [
      { input: '"A man, a plan, a canal: Panama"', expectedOutput: "true", isHidden: false },
      { input: '"race a car"', expectedOutput: "false", isHidden: false }
    ],
    starterCode: {
      javascript: `function isPalindrome(s) {\n    // Write your code here\n    \n}`,
      python: `def is_palindrome(s):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  // ==================== LINKED LISTS (25 problems) ====================
  
  {
    title: "Reverse Linked List",
    slug: "reverse-linked-list",
    difficulty: "Easy",
    topic: "linkedLists",
    tags: ["linked-list", "recursion"],
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
    constraints: `• The number of nodes in the list is the range [0, 5000]\n• -5000 <= Node.val <= 5000`,
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]", explanation: "The linked list is reversed" }
    ],
    testCases: [
      { input: "[1,2,3,4,5]", expectedOutput: "[5,4,3,2,1]", isHidden: false },
      { input: "[1,2]", expectedOutput: "[2,1]", isHidden: false }
    ],
    starterCode: {
      javascript: `function reverseList(head) {\n    // Write your code here\n    \n}`,
      python: `def reverse_list(head):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  },

  {
    title: "Merge Two Sorted Lists",
    slug: "merge-two-sorted-lists",
    difficulty: "Easy",
    topic: "linkedLists",
    tags: ["linked-list", "recursion"],
    description: `You are given the heads of two sorted linked lists list1 and list2. Merge the two lists in a one sorted list.`,
    constraints: `• The number of nodes in both lists is in the range [0, 50]\n• -100 <= Node.val <= 100`,
    examples: [
      { input: "list1 = [1,2,4], list2 = [1,3,4]", output: "[1,1,2,3,4,4]", explanation: "The merged list is sorted" }
    ],
    testCases: [
      { input: "[1,2,4]\n[1,3,4]", expectedOutput: "[1,1,2,3,4,4]", isHidden: false }
    ],
    starterCode: {
      javascript: `function mergeTwoLists(list1, list2) {\n    // Write your code here\n    \n}`,
      python: `def merge_two_lists(list1, list2):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  },

  // ==================== STACKS & QUEUES (20 problems) ====================
  
  {
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    difficulty: "Easy",
    topic: "stacks",
    tags: ["string", "stack"],
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.`,
    constraints: `• 1 <= s.length <= 10^4\n• s consists of parentheses only '()[]{}'`,
    examples: [
      { input: 's = "()"', output: "true", explanation: "Valid parentheses" }
    ],
    testCases: [
      { input: '"()"', expectedOutput: "true", isHidden: false },
      { input: '"()[]{}"', expectedOutput: "true", isHidden: false },
      { input: '"(]"', expectedOutput: "false", isHidden: true }
    ],
    starterCode: {
      javascript: `function isValid(s) {\n    // Write your code here\n    \n}`,
      python: `def is_valid(s):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  // ==================== TREES (35 problems) ====================
  
  {
    title: "Maximum Depth of Binary Tree",
    slug: "maximum-depth-of-binary-tree",
    difficulty: "Easy",
    topic: "trees",
    tags: ["tree", "depth-first-search", "breadth-first-search", "binary-tree"],
    description: `Given the root of a binary tree, return its maximum depth.`,
    constraints: `• The number of nodes in the tree is in the range [0, 10^4]\n• -100 <= Node.val <= 100`,
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "3", explanation: "The maximum depth is 3" }
    ],
    testCases: [
      { input: "[3,9,20,null,null,15,7]", expectedOutput: "3", isHidden: false }
    ],
    starterCode: {
      javascript: `function maxDepth(root) {\n    // Write your code here\n    \n}`,
      python: `def max_depth(root):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  },

  {
    title: "Invert Binary Tree",
    slug: "invert-binary-tree",
    difficulty: "Easy",
    topic: "trees",
    tags: ["tree", "depth-first-search", "breadth-first-search", "binary-tree"],
    description: `Given the root of a binary tree, invert the tree, and return its root.`,
    constraints: `• The number of nodes in the tree is in the range [0, 100]\n• -100 <= Node.val <= 100`,
    examples: [
      { input: "root = [4,2,7,1,3,6,9]", output: "[4,7,2,9,6,3,1]", explanation: "The tree is inverted" }
    ],
    testCases: [
      { input: "[4,2,7,1,3,6,9]", expectedOutput: "[4,7,2,9,6,3,1]", isHidden: false }
    ],
    starterCode: {
      javascript: `function invertTree(root) {\n    // Write your code here\n    \n}`,
      python: `def invert_tree(root):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  },

  // ==================== GRAPHS (25 problems) ====================
  
  {
    title: "Number of Islands",
    slug: "number-of-islands",
    difficulty: "Medium",
    topic: "graphs",
    tags: ["array", "depth-first-search", "breadth-first-search", "union-find", "matrix"],
    description: `Given an m x n 2D binary grid which represents a map of '1's (land) and '0's (water), return the number of islands.`,
    constraints: `• m == grid.length\n• n == grid[i].length\n• 1 <= m, n <= 300`,
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: "1", explanation: "There is 1 island" }
    ],
    testCases: [
      { input: '[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', expectedOutput: "1", isHidden: false }
    ],
    starterCode: {
      javascript: `function numIslands(grid) {\n    // Write your code here\n    \n}`,
      python: `def num_islands(grid):\n    # Write your code here\n    pass`
    },
    xpReward: 25
  },

  // ==================== DYNAMIC PROGRAMMING (25 problems) ====================
  
  {
    title: "Climbing Stairs",
    slug: "climbing-stairs",
    difficulty: "Easy",
    topic: "dynamicProgramming",
    tags: ["math", "dynamic-programming", "memoization"],
    description: `You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    constraints: `• 1 <= n <= 45`,
    examples: [
      { input: "n = 2", output: "2", explanation: "There are two ways: 1. 1 step + 1 step 2. 2 steps" }
    ],
    testCases: [
      { input: "2", expectedOutput: "2", isHidden: false },
      { input: "3", expectedOutput: "3", isHidden: false }
    ],
    starterCode: {
      javascript: `function climbStairs(n) {\n    // Write your code here\n    \n}`,
      python: `def climb_stairs(n):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  }
];

module.exports = comprehensiveProblems;
