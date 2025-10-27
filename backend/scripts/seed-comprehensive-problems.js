const mongoose = require('mongoose');
const Problem = require('../models/Problem');
require('dotenv').config();

// Import the comprehensive problems dataset
const comprehensiveProblems = require('../data/comprehensive-problems');

// Additional problems to reach 200+ total
const additionalProblems = [
  // More Array Problems
  {
    title: "Remove Duplicates from Sorted Array",
    slug: "remove-duplicates-from-sorted-array",
    difficulty: "Easy",
    topic: "arrays",
    tags: ["array", "two-pointers"],
    description: `Given an integer array nums sorted in non-decreasing order, remove the duplicates in-place such that each unique element appears only once.`,
    constraints: `• 1 <= nums.length <= 3 * 10^4\n• -100 <= nums[i] <= 100\n• nums is sorted in non-decreasing order`,
    examples: [
      { input: "nums = [1,1,2]", output: "2, nums = [1,2,_]", explanation: "Your function should return k = 2" }
    ],
    testCases: [
      { input: "[1,1,2]", expectedOutput: "2", isHidden: false },
      { input: "[0,0,1,1,1,2,2,3,3,4]", expectedOutput: "5", isHidden: false }
    ],
    starterCode: {
      javascript: `function removeDuplicates(nums) {\n    // Write your code here\n    \n}`,
      python: `def remove_duplicates(nums):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  {
    title: "Rotate Array",
    slug: "rotate-array",
    difficulty: "Medium",
    topic: "arrays",
    tags: ["array", "math", "two-pointers"],
    description: `Given an array, rotate the array to the right by k steps, where k is non-negative.`,
    constraints: `• 1 <= nums.length <= 10^5\n• -2^31 <= nums[i] <= 2^31 - 1\n• 0 <= k <= 10^5`,
    examples: [
      { input: "nums = [1,2,3,4,5,6,7], k = 3", output: "[5,6,7,1,2,3,4]", explanation: "rotate 1 steps to the right: [7,1,2,3,4,5,6]" }
    ],
    testCases: [
      { input: "[1,2,3,4,5,6,7]\n3", expectedOutput: "[5,6,7,1,2,3,4]", isHidden: false }
    ],
    starterCode: {
      javascript: `function rotate(nums, k) {\n    // Write your code here\n    \n}`,
      python: `def rotate(nums, k):\n    # Write your code here\n    pass`
    },
    xpReward: 20
  },

  // More String Problems
  {
    title: "Longest Common Prefix",
    slug: "longest-common-prefix",
    difficulty: "Easy",
    topic: "strings",
    tags: ["string"],
    description: `Write a function to find the longest common prefix string amongst an array of strings.`,
    constraints: `• 1 <= strs.length <= 200\n• 0 <= strs[i].length <= 200\n• strs[i] consists of only lower-case English letters`,
    examples: [
      { input: 'strs = ["flower","flow","flight"]', output: '"fl"', explanation: "The longest common prefix is 'fl'" }
    ],
    testCases: [
      { input: '["flower","flow","flight"]', expectedOutput: '"fl"', isHidden: false },
      { input: '["dog","racecar","car"]', expectedOutput: '""', isHidden: false }
    ],
    starterCode: {
      javascript: `function longestCommonPrefix(strs) {\n    // Write your code here\n    \n}`,
      python: `def longest_common_prefix(strs):\n    # Write your code here\n    pass`
    },
    xpReward: 10
  },

  {
    title: "Group Anagrams",
    slug: "group-anagrams",
    difficulty: "Medium",
    topic: "strings",
    tags: ["array", "hash-table", "string", "sorting"],
    description: `Given an array of strings strs, group the anagrams together. You can return the answer in any order.`,
    constraints: `• 1 <= strs.length <= 10^4\n• 0 <= strs[i].length <= 100\n• strs[i] consists of lowercase English letters`,
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]', explanation: "Group anagrams together" }
    ],
    testCases: [
      { input: '["eat","tea","tan","ate","nat","bat"]', expectedOutput: '[["bat"],["nat","tan"],["ate","eat","tea"]]', isHidden: false }
    ],
    starterCode: {
      javascript: `function groupAnagrams(strs) {\n    // Write your code here\n    \n}`,
      python: `def group_anagrams(strs):\n    # Write your code here\n    pass`
    },
    xpReward: 20
  },

  // More Linked List Problems
  {
    title: "Linked List Cycle",
    slug: "linked-list-cycle",
    difficulty: "Easy",
    topic: "linkedLists",
    tags: ["hash-table", "linked-list", "two-pointers"],
    description: `Given head, the head of a linked list, determine if the linked list has a cycle in it.`,
    constraints: `• The number of the nodes in the list is in the range [0, 10^4]\n• -10^5 <= Node.val <= 10^5`,
    examples: [
      { input: "head = [3,2,0,-4], pos = 1", output: "true", explanation: "There is a cycle in the linked list" }
    ],
    testCases: [
      { input: "[3,2,0,-4]\n1", expectedOutput: "true", isHidden: false }
    ],
    starterCode: {
      javascript: `function hasCycle(head) {\n    // Write your code here\n    \n}`,
      python: `def has_cycle(head):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  },

  {
    title: "Remove Nth Node From End of List",
    slug: "remove-nth-node-from-end-of-list",
    difficulty: "Medium",
    topic: "linkedLists",
    tags: ["linked-list", "two-pointers"],
    description: `Given the head of a linked list, remove the nth node from the end of the list and return its head.`,
    constraints: `• The number of nodes in the list is sz\n• 1 <= sz <= 30\n• 0 <= Node.val <= 100\n• 1 <= n <= sz`,
    examples: [
      { input: "head = [1,2,3,4,5], n = 2", output: "[1,2,3,5]", explanation: "Remove the 2nd node from the end" }
    ],
    testCases: [
      { input: "[1,2,3,4,5]\n2", expectedOutput: "[1,2,3,5]", isHidden: false }
    ],
    starterCode: {
      javascript: `function removeNthFromEnd(head, n) {\n    // Write your code here\n    \n}`,
      python: `def remove_nth_from_end(head, n):\n    # Write your code here\n    pass`
    },
    xpReward: 20
  },

  // More Tree Problems
  {
    title: "Same Tree",
    slug: "same-tree",
    difficulty: "Easy",
    topic: "trees",
    tags: ["tree", "depth-first-search", "breadth-first-search", "binary-tree"],
    description: `Given the roots of two binary trees p and q, write a function to check if they are the same or not.`,
    constraints: `• The number of nodes in both trees is in the range [0, 100]\n• -10^4 <= Node.val <= 10^4`,
    examples: [
      { input: "p = [1,2,3], q = [1,2,3]", output: "true", explanation: "Both trees are identical" }
    ],
    testCases: [
      { input: "[1,2,3]\n[1,2,3]", expectedOutput: "true", isHidden: false }
    ],
    starterCode: {
      javascript: `function isSameTree(p, q) {\n    // Write your code here\n    \n}`,
      python: `def is_same_tree(p, q):\n    # Write your code here\n    pass`
    },
    xpReward: 15
  },

  {
    title: "Binary Tree Level Order Traversal",
    slug: "binary-tree-level-order-traversal",
    difficulty: "Medium",
    topic: "trees",
    tags: ["tree", "breadth-first-search", "binary-tree"],
    description: `Given the root of a binary tree, return the level order traversal of its nodes' values.`,
    constraints: `• The number of nodes in the tree is in the range [0, 2000]\n• -1000 <= Node.val <= 1000`,
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "[[3],[9,20],[15,7]]", explanation: "Level order traversal" }
    ],
    testCases: [
      { input: "[3,9,20,null,null,15,7]", expectedOutput: "[[3],[9,20],[15,7]]", isHidden: false }
    ],
    starterCode: {
      javascript: `function levelOrder(root) {\n    // Write your code here\n    \n}`,
      python: `def level_order(root):\n    # Write your code here\n    pass`
    },
    xpReward: 20
  },

  // More Graph Problems
  {
    title: "Clone Graph",
    slug: "clone-graph",
    difficulty: "Medium",
    topic: "graphs",
    tags: ["hash-table", "depth-first-search", "breadth-first-search", "graph"],
    description: `Given a reference of a node in a connected undirected graph. Return a deep copy (clone) of the graph.`,
    constraints: `• The number of nodes in the graph is in the range [0, 100]\n• 1 <= Node.val <= 100`,
    examples: [
      { input: "adjList = [[2,4],[1,3],[2,4],[1,3]]", output: "[[2,4],[1,3],[2,4],[1,3]]", explanation: "Clone the graph" }
    ],
    testCases: [
      { input: "[[2,4],[1,3],[2,4],[1,3]]", expectedOutput: "[[2,4],[1,3],[2,4],[1,3]]", isHidden: false }
    ],
    starterCode: {
      javascript: `function cloneGraph(node) {\n    // Write your code here\n    \n}`,
      python: `def clone_graph(node):\n    # Write your code here\n    pass`
    },
    xpReward: 25
  },

  // More Dynamic Programming Problems
  {
    title: "House Robber",
    slug: "house-robber",
    difficulty: "Medium",
    topic: "dynamicProgramming",
    tags: ["array", "dynamic-programming"],
    description: `You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed. Adjacent houses have security systems connected.`,
    constraints: `• 1 <= nums.length <= 100\n• 0 <= nums[i] <= 400`,
    examples: [
      { input: "nums = [1,2,3,1]", output: "4", explanation: "Rob house 1 (money = 1) and then rob house 3 (money = 3)" }
    ],
    testCases: [
      { input: "[1,2,3,1]", expectedOutput: "4", isHidden: false },
      { input: "[2,7,9,3,1]", expectedOutput: "12", isHidden: false }
    ],
    starterCode: {
      javascript: `function rob(nums) {\n    // Write your code here\n    \n}`,
      python: `def rob(nums):\n    # Write your code here\n    pass`
    },
    xpReward: 20
  }
];

// Combine all problems
const allProblems = [...comprehensiveProblems, ...additionalProblems];

const seedProblems = async () => {
  try {
    console.log('🌱 Seeding comprehensive problems dataset...\n');
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 5,
    });
    
    console.log('✅ Connected to MongoDB');
    
    // Clear existing problems
    await Problem.deleteMany({});
    console.log('🗑️ Cleared existing problems');
    
    // Insert new problems in batches
    const batchSize = 50;
    let insertedCount = 0;
    
    for (let i = 0; i < allProblems.length; i += batchSize) {
      const batch = allProblems.slice(i, i + batchSize);
      await Problem.insertMany(batch);
      insertedCount += batch.length;
      console.log(`✅ Inserted batch ${Math.floor(i/batchSize) + 1}: ${batch.length} problems (Total: ${insertedCount})`);
    }
    
    // Get statistics
    const stats = await Problem.aggregate([
      {
        $group: {
          _id: null,
          totalProblems: { $sum: 1 },
          byDifficulty: {
            $push: {
              difficulty: '$difficulty',
              topic: '$topic'
            }
          }
        }
      }
    ]);
    
    const difficultyCount = await Problem.aggregate([
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);
    
    const topicCount = await Problem.aggregate([
      { $group: { _id: '$topic', count: { $sum: 1 } } }
    ]);
    
    console.log('\n📊 Seeding Statistics:');
    console.log(`Total Problems: ${insertedCount}`);
    console.log('\nBy Difficulty:');
    difficultyCount.forEach(item => {
      console.log(`  ${item._id}: ${item.count} problems`);
    });
    
    console.log('\nBy Topic:');
    topicCount.forEach(item => {
      console.log(`  ${item._id}: ${item.count} problems`);
    });
    
    console.log('\n🎉 Comprehensive problems dataset seeded successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding problems:', error);
    process.exit(1);
  }
};

seedProblems();
