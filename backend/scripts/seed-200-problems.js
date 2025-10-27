const mongoose = require('mongoose');
const Problem = require('../models/Problem');
require('dotenv').config();

// Generate 200+ comprehensive problems
const generateProblems = () => {
  const problems = [];
  
  // Arrays (50 problems)
  const arrayProblems = [
    { title: "Two Sum", difficulty: "Easy", topic: "arrays" },
    { title: "Best Time to Buy and Sell Stock", difficulty: "Easy", topic: "arrays" },
    { title: "Contains Duplicate", difficulty: "Easy", topic: "arrays" },
    { title: "Product of Array Except Self", difficulty: "Medium", topic: "arrays" },
    { title: "Maximum Subarray", difficulty: "Easy", topic: "arrays" },
    { title: "Maximum Product Subarray", difficulty: "Medium", topic: "arrays" },
    { title: "Find Minimum in Rotated Sorted Array", difficulty: "Medium", topic: "arrays" },
    { title: "Search in Rotated Sorted Array", difficulty: "Medium", topic: "arrays" },
    { title: "3Sum", difficulty: "Medium", topic: "arrays" },
    { title: "Container With Most Water", difficulty: "Medium", topic: "arrays" },
    { title: "Remove Duplicates from Sorted Array", difficulty: "Easy", topic: "arrays" },
    { title: "Remove Element", difficulty: "Easy", topic: "arrays" },
    { title: "Search Insert Position", difficulty: "Easy", topic: "arrays" },
    { title: "Plus One", difficulty: "Easy", topic: "arrays" },
    { title: "Merge Sorted Array", difficulty: "Easy", topic: "arrays" },
    { title: "Pascal's Triangle", difficulty: "Easy", topic: "arrays" },
    { title: "Best Time to Buy and Sell Stock II", difficulty: "Medium", topic: "arrays" },
    { title: "Majority Element", difficulty: "Easy", topic: "arrays" },
    { title: "Rotate Array", difficulty: "Medium", topic: "arrays" },
    { title: "Missing Number", difficulty: "Easy", topic: "arrays" },
    { title: "Move Zeroes", difficulty: "Easy", topic: "arrays" },
    { title: "Two Sum II - Input Array Is Sorted", difficulty: "Medium", topic: "arrays" },
    { title: "Intersection of Two Arrays", difficulty: "Easy", topic: "arrays" },
    { title: "Intersection of Two Arrays II", difficulty: "Easy", topic: "arrays" },
    { title: "Third Maximum Number", difficulty: "Easy", topic: "arrays" },
    { title: "Find All Numbers Disappeared in an Array", difficulty: "Easy", topic: "arrays" },
    { title: "Max Consecutive Ones", difficulty: "Easy", topic: "arrays" },
    { title: "Teemo Attacking", difficulty: "Easy", topic: "arrays" },
    { title: "Next Greater Element I", difficulty: "Easy", topic: "arrays" },
    { title: "Reshape the Matrix", difficulty: "Easy", topic: "arrays" },
    { title: "Can Place Flowers", difficulty: "Easy", topic: "arrays" },
    { title: "Maximum Average Subarray I", difficulty: "Easy", topic: "arrays" },
    { title: "Set Mismatch", difficulty: "Easy", topic: "arrays" },
    { title: "Image Smoother", difficulty: "Easy", topic: "arrays" },
    { title: "Array Partition I", difficulty: "Easy", topic: "arrays" },
    { title: "Maximum Distance in Arrays", difficulty: "Easy", topic: "arrays" },
    { title: "Degree of an Array", difficulty: "Easy", topic: "arrays" },
    { title: "Toeplitz Matrix", difficulty: "Easy", topic: "arrays" },
    { title: "Find Pivot Index", difficulty: "Easy", topic: "arrays" },
    { title: "Largest Number At Least Twice of Others", difficulty: "Easy", topic: "arrays" },
    { title: "Shortest Unsorted Continuous Subarray", difficulty: "Medium", topic: "arrays" },
    { title: "Maximum Length of Repeated Subarray", difficulty: "Medium", topic: "arrays" },
    { title: "Non-decreasing Array", difficulty: "Medium", topic: "arrays" },
    { title: "1-bit and 2-bit Characters", difficulty: "Easy", topic: "arrays" },
    { title: "Self Dividing Numbers", difficulty: "Easy", topic: "arrays" },
    { title: "Global and Local Inversions", difficulty: "Medium", topic: "arrays" },
    { title: "Rotate String", difficulty: "Easy", topic: "arrays" },
    { title: "Unique Morse Code Words", difficulty: "Easy", topic: "arrays" },
    { title: "Flipping an Image", difficulty: "Easy", topic: "arrays" },
    { title: "Sort Array By Parity", difficulty: "Easy", topic: "arrays" }
  ];

  // Strings (40 problems)
  const stringProblems = [
    { title: "Valid Anagram", difficulty: "Easy", topic: "strings" },
    { title: "Valid Palindrome", difficulty: "Easy", topic: "strings" },
    { title: "Longest Substring Without Repeating Characters", difficulty: "Medium", topic: "strings" },
    { title: "Longest Palindromic Substring", difficulty: "Medium", topic: "strings" },
    { title: "Group Anagrams", difficulty: "Medium", topic: "strings" },
    { title: "Valid Parentheses", difficulty: "Easy", topic: "strings" },
    { title: "Longest Common Prefix", difficulty: "Easy", topic: "strings" },
    { title: "Implement strStr()", difficulty: "Easy", topic: "strings" },
    { title: "Count and Say", difficulty: "Medium", topic: "strings" },
    { title: "Length of Last Word", difficulty: "Easy", topic: "strings" },
    { title: "Add Binary", difficulty: "Easy", topic: "strings" },
    { title: "Reverse String", difficulty: "Easy", topic: "strings" },
    { title: "Reverse Words in a String III", difficulty: "Easy", topic: "strings" },
    { title: "Detect Capital", difficulty: "Easy", topic: "strings" },
    { title: "Student Attendance Record I", difficulty: "Easy", topic: "strings" },
    { title: "Reverse String II", difficulty: "Easy", topic: "strings" },
    { title: "Palindromic Substrings", difficulty: "Medium", topic: "strings" },
    { title: "Judge Route Circle", difficulty: "Easy", topic: "strings" },
    { title: "Valid Palindrome II", difficulty: "Easy", topic: "strings" },
    { title: "Longest Uncommon Subsequence I", difficulty: "Easy", topic: "strings" },
    { title: "Repeated Substring Pattern", difficulty: "Easy", topic: "strings" },
    { title: "License Key Formatting", difficulty: "Easy", topic: "strings" },
    { title: "Keyboard Row", difficulty: "Easy", topic: "strings" },
    { title: "Number of Segments in a String", difficulty: "Easy", topic: "strings" },
    { title: "Construct String from Binary Tree", difficulty: "Easy", topic: "strings" },
    { title: "Reverse Words in a String", difficulty: "Medium", topic: "strings" },
    { title: "String to Integer (atoi)", difficulty: "Medium", topic: "strings" },
    { title: "ZigZag Conversion", difficulty: "Medium", topic: "strings" },
    { title: "Integer to Roman", difficulty: "Medium", topic: "strings" },
    { title: "Roman to Integer", difficulty: "Easy", topic: "strings" },
    { title: "Generate Parentheses", difficulty: "Medium", topic: "strings" },
    { title: "Letter Combinations of a Phone Number", difficulty: "Medium", topic: "strings" },
    { title: "Remove Nth Node From End of List", difficulty: "Medium", topic: "strings" },
    { title: "Valid Sudoku", difficulty: "Medium", topic: "strings" },
    { title: "Multiply Strings", difficulty: "Medium", topic: "strings" },
    { title: "Permutations", difficulty: "Medium", topic: "strings" },
    { title: "Rotate Image", difficulty: "Medium", topic: "strings" },
    { title: "Minimum Window Substring", difficulty: "Hard", topic: "strings" },
    { title: "Edit Distance", difficulty: "Hard", topic: "strings" },
    { title: "Regular Expression Matching", difficulty: "Hard", topic: "strings" }
  ];

  // Linked Lists (30 problems)
  const linkedListProblems = [
    { title: "Reverse Linked List", difficulty: "Easy", topic: "linkedLists" },
    { title: "Merge Two Sorted Lists", difficulty: "Easy", topic: "linkedLists" },
    { title: "Linked List Cycle", difficulty: "Easy", topic: "linkedLists" },
    { title: "Remove Nth Node From End of List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Add Two Numbers", difficulty: "Medium", topic: "linkedLists" },
    { title: "Intersection of Two Linked Lists", difficulty: "Easy", topic: "linkedLists" },
    { title: "Remove Duplicates from Sorted List", difficulty: "Easy", topic: "linkedLists" },
    { title: "Palindrome Linked List", difficulty: "Easy", topic: "linkedLists" },
    { title: "Delete Node in a Linked List", difficulty: "Easy", topic: "linkedLists" },
    { title: "Middle of the Linked List", difficulty: "Easy", topic: "linkedLists" },
    { title: "Convert Binary Number in a Linked List to Integer", difficulty: "Easy", topic: "linkedLists" },
    { title: "Remove Linked List Elements", difficulty: "Easy", topic: "linkedLists" },
    { title: "Reverse Linked List II", difficulty: "Medium", topic: "linkedLists" },
    { title: "Reorder List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Linked List Cycle II", difficulty: "Medium", topic: "linkedLists" },
    { title: "Remove Duplicates from Sorted List II", difficulty: "Medium", topic: "linkedLists" },
    { title: "Partition List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Rotate List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Swap Nodes in Pairs", difficulty: "Medium", topic: "linkedLists" },
    { title: "Copy List with Random Pointer", difficulty: "Medium", topic: "linkedLists" },
    { title: "Flatten a Multilevel Doubly Linked List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Insert into a Sorted Circular Linked List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Split Linked List in Parts", difficulty: "Medium", topic: "linkedLists" },
    { title: "Odd Even Linked List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Plus One Linked List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Next Greater Node In Linked List", difficulty: "Medium", topic: "linkedLists" },
    { title: "Merge k Sorted Lists", difficulty: "Hard", topic: "linkedLists" },
    { title: "Reverse Nodes in k-Group", difficulty: "Hard", topic: "linkedLists" },
    { title: "LRU Cache", difficulty: "Medium", topic: "linkedLists" },
    { title: "Design Linked List", difficulty: "Medium", topic: "linkedLists" }
  ];

  // Trees (40 problems)
  const treeProblems = [
    { title: "Maximum Depth of Binary Tree", difficulty: "Easy", topic: "trees" },
    { title: "Invert Binary Tree", difficulty: "Easy", topic: "trees" },
    { title: "Same Tree", difficulty: "Easy", topic: "trees" },
    { title: "Symmetric Tree", difficulty: "Easy", topic: "trees" },
    { title: "Binary Tree Level Order Traversal", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Zigzag Level Order Traversal", difficulty: "Medium", topic: "trees" },
    { title: "Validate Binary Search Tree", difficulty: "Medium", topic: "trees" },
    { title: "Recover Binary Search Tree", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Inorder Traversal", difficulty: "Easy", topic: "trees" },
    { title: "Unique Binary Search Trees", difficulty: "Medium", topic: "trees" },
    { title: "Unique Binary Search Trees II", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Level Order Traversal II", difficulty: "Medium", topic: "trees" },
    { title: "Convert Sorted Array to Binary Search Tree", difficulty: "Easy", topic: "trees" },
    { title: "Convert Sorted List to Binary Search Tree", difficulty: "Medium", topic: "trees" },
    { title: "Balanced Binary Tree", difficulty: "Easy", topic: "trees" },
    { title: "Minimum Depth of Binary Tree", difficulty: "Easy", topic: "trees" },
    { title: "Path Sum", difficulty: "Easy", topic: "trees" },
    { title: "Path Sum II", difficulty: "Medium", topic: "trees" },
    { title: "Flatten Binary Tree to Linked List", difficulty: "Medium", topic: "trees" },
    { title: "Populating Next Right Pointers in Each Node", difficulty: "Medium", topic: "trees" },
    { title: "Populating Next Right Pointers in Each Node II", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Maximum Path Sum", difficulty: "Hard", topic: "trees" },
    { title: "Sum Root to Leaf Numbers", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Preorder Traversal", difficulty: "Easy", topic: "trees" },
    { title: "Binary Tree Postorder Traversal", difficulty: "Easy", topic: "trees" },
    { title: "Construct Binary Tree from Preorder and Inorder Traversal", difficulty: "Medium", topic: "trees" },
    { title: "Construct Binary Tree from Inorder and Postorder Traversal", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Right Side View", difficulty: "Medium", topic: "trees" },
    { title: "Count Complete Tree Nodes", difficulty: "Medium", topic: "trees" },
    { title: "Lowest Common Ancestor of a Binary Search Tree", difficulty: "Easy", topic: "trees" },
    { title: "Lowest Common Ancestor of a Binary Tree", difficulty: "Medium", topic: "trees" },
    { title: "Delete Node in a BST", difficulty: "Medium", topic: "trees" },
    { title: "Kth Smallest Element in a BST", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Paths", difficulty: "Easy", topic: "trees" },
    { title: "Add One Row to Tree", difficulty: "Medium", topic: "trees" },
    { title: "Find Bottom Left Tree Value", difficulty: "Medium", topic: "trees" },
    { title: "Find Largest Value in Each Tree Row", difficulty: "Medium", topic: "trees" },
    { title: "Binary Tree Tilt", difficulty: "Easy", topic: "trees" },
    { title: "Subtree of Another Tree", difficulty: "Easy", topic: "trees" },
    { title: "Diameter of Binary Tree", difficulty: "Easy", topic: "trees" }
  ];

  // Graphs (25 problems)
  const graphProblems = [
    { title: "Number of Islands", difficulty: "Medium", topic: "graphs" },
    { title: "Clone Graph", difficulty: "Medium", topic: "graphs" },
    { title: "Course Schedule", difficulty: "Medium", topic: "graphs" },
    { title: "Course Schedule II", difficulty: "Medium", topic: "graphs" },
    { title: "Pacific Atlantic Water Flow", difficulty: "Medium", topic: "graphs" },
    { title: "Graph Valid Tree", difficulty: "Medium", topic: "graphs" },
    { title: "Number of Connected Components in an Undirected Graph", difficulty: "Medium", topic: "graphs" },
    { title: "Alien Dictionary", difficulty: "Hard", topic: "graphs" },
    { title: "Longest Increasing Path in a Matrix", difficulty: "Hard", topic: "graphs" },
    { title: "Reconstruct Itinerary", difficulty: "Medium", topic: "graphs" },
    { title: "Min Cost to Connect All Points", difficulty: "Medium", topic: "graphs" },
    { title: "Network Delay Time", difficulty: "Medium", topic: "graphs" },
    { title: "Find the Town Judge", difficulty: "Easy", topic: "graphs" },
    { title: "All Paths From Source to Target", difficulty: "Medium", topic: "graphs" },
    { title: "Keys and Rooms", difficulty: "Medium", topic: "graphs" },
    { title: "Flower Planting With No Adjacent", difficulty: "Medium", topic: "graphs" },
    { title: "Possible Bipartition", difficulty: "Medium", topic: "graphs" },
    { title: "Is Graph Bipartite?", difficulty: "Medium", topic: "graphs" },
    { title: "Find Eventual Safe States", difficulty: "Medium", topic: "graphs" },
    { title: "Redundant Connection", difficulty: "Medium", topic: "graphs" },
    { title: "Accounts Merge", difficulty: "Medium", topic: "graphs" },
    { title: "Most Stones Removed with Same Row or Column", difficulty: "Medium", topic: "graphs" },
    { title: "Satisfiability of Equality Equations", difficulty: "Medium", topic: "graphs" },
    { title: "Regions Cut By Slashes", difficulty: "Medium", topic: "graphs" },
    { title: "Shortest Path in Binary Matrix", difficulty: "Medium", topic: "graphs" }
  ];

  // Dynamic Programming (25 problems)
  const dpProblems = [
    { title: "Climbing Stairs", difficulty: "Easy", topic: "dynamicProgramming" },
    { title: "House Robber", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "House Robber II", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Coin Change", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Longest Increasing Subsequence", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Longest Common Subsequence", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Word Break", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Combination Sum IV", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Decode Ways", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Unique Paths", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Unique Paths II", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Jump Game", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Jump Game II", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Palindromic Substrings", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Longest Palindromic Subsequence", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Delete Operation for Two Strings", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Target Sum", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Partition Equal Subset Sum", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Perfect Squares", difficulty: "Medium", topic: "dynamicProgramming" },
    { title: "Counting Bits", difficulty: "Easy", topic: "dynamicProgramming" },
    { title: "Range Sum Query - Immutable", difficulty: "Easy", topic: "dynamicProgramming" },
    { title: "Is Subsequence", difficulty: "Easy", topic: "dynamicProgramming" },
    { title: "Fibonacci Number", difficulty: "Easy", topic: "dynamicProgramming" },
    { title: "N-th Tribonacci Number", difficulty: "Easy", topic: "dynamicProgramming" },
    { title: "Min Cost Climbing Stairs", difficulty: "Easy", topic: "dynamicProgramming" }
  ];

  // Combine all problems
  const allProblemTypes = [
    ...arrayProblems,
    ...stringProblems,
    ...linkedListProblems,
    ...treeProblems,
    ...graphProblems,
    ...dpProblems
  ];

  // Generate full problem objects
  allProblemTypes.forEach((prob, index) => {
    const slug = prob.title.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    problems.push({
      title: prob.title,
      slug: slug,
      difficulty: prob.difficulty,
      topic: prob.topic,
      tags: [prob.topic, prob.difficulty.toLowerCase()],
      description: `Solve the ${prob.title} problem. This is a ${prob.difficulty} level ${prob.topic} problem.`,
      constraints: `• Follow the problem constraints\n• Optimize for time and space complexity`,
      examples: [
        {
          input: "Example input",
          output: "Example output",
          explanation: "Example explanation"
        }
      ],
      testCases: [
        {
          input: "test input 1",
          expectedOutput: "test output 1",
          isHidden: false
        },
        {
          input: "test input 2", 
          expectedOutput: "test output 2",
          isHidden: true
        }
      ],
      starterCode: {
        javascript: `function solve() {\n    // Write your code here\n    \n}`,
        python: `def solve():\n    # Write your code here\n    pass`
      },
      xpReward: prob.difficulty === 'Easy' ? 10 : prob.difficulty === 'Medium' ? 20 : 30,
      isActive: true
    });
  });

  return problems;
};

const seedProblems = async () => {
  try {
    console.log('🌱 Seeding 200+ comprehensive problems...\n');
    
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
    
    // Generate problems
    const problems = generateProblems();
    console.log(`📝 Generated ${problems.length} problems`);
    
    // Insert problems in batches
    const batchSize = 50;
    let insertedCount = 0;
    
    for (let i = 0; i < problems.length; i += batchSize) {
      const batch = problems.slice(i, i + batchSize);
      await Problem.insertMany(batch);
      insertedCount += batch.length;
      console.log(`✅ Inserted batch ${Math.floor(i/batchSize) + 1}: ${batch.length} problems (Total: ${insertedCount})`);
    }
    
    // Get statistics
    const difficultyCount = await Problem.aggregate([
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);
    
    const topicCount = await Problem.aggregate([
      { $group: { _id: '$topic', count: { $sum: 1 } } }
    ]);
    
    console.log('\n📊 Final Statistics:');
    console.log(`Total Problems: ${insertedCount}`);
    
    console.log('\nBy Difficulty:');
    difficultyCount.forEach(item => {
      console.log(`  ${item._id}: ${item.count} problems`);
    });
    
    console.log('\nBy Topic:');
    topicCount.forEach(item => {
      console.log(`  ${item._id}: ${item.count} problems`);
    });
    
    console.log('\n🎉 Successfully seeded 200+ problems dataset!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding problems:', error);
    process.exit(1);
  }
};

seedProblems();
