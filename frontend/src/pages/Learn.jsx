import React from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Code, 
  Play, 
  CheckCircle, 
  Clock,
  Users,
  Star,
  ArrowRight
} from 'lucide-react';
import Button from '../components/ui/Button';

const Learn = () => {
  const topics = [
    {
      id: 'arrays',
      title: 'Arrays & Strings',
      description: 'Master the fundamentals of arrays and string manipulation',
      difficulty: 'Beginner',
      duration: '2-3 hours',
      lessons: 8,
      problems: 25,
      completed: false,
      icon: '📊',
      color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
    },
    {
      id: 'linked-lists',
      title: 'Linked Lists',
      description: 'Understand pointers and dynamic data structures',
      difficulty: 'Beginner',
      duration: '1-2 hours',
      lessons: 6,
      problems: 15,
      completed: false,
      icon: '🔗',
      color: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
    },
    {
      id: 'stacks-queues',
      title: 'Stacks & Queues',
      description: 'Learn LIFO and FIFO data structures and their applications',
      difficulty: 'Beginner',
      duration: '1-2 hours',
      lessons: 5,
      problems: 12,
      completed: false,
      icon: '📚',
      color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
    },
    {
      id: 'trees',
      title: 'Trees & Binary Trees',
      description: 'Explore hierarchical data structures and tree traversals',
      difficulty: 'Intermediate',
      duration: '3-4 hours',
      lessons: 10,
      problems: 30,
      completed: false,
      icon: '🌳',
      color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
    },
    {
      id: 'graphs',
      title: 'Graphs',
      description: 'Master graph algorithms including BFS, DFS, and shortest paths',
      difficulty: 'Intermediate',
      duration: '4-5 hours',
      lessons: 12,
      problems: 35,
      completed: false,
      icon: '🕸️',
      color: 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
    },
    {
      id: 'recursion',
      title: 'Recursion',
      description: 'Think recursively and solve problems with elegant solutions',
      difficulty: 'Intermediate',
      duration: '2-3 hours',
      lessons: 7,
      problems: 20,
      completed: false,
      icon: '🔄',
      color: 'bg-indigo-100 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
    },
    {
      id: 'dynamic-programming',
      title: 'Dynamic Programming',
      description: 'Optimize recursive solutions with memoization and tabulation',
      difficulty: 'Advanced',
      duration: '5-6 hours',
      lessons: 15,
      problems: 40,
      completed: false,
      icon: '⚡',
      color: 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
    },
    {
      id: 'sorting-searching',
      title: 'Sorting & Searching',
      description: 'Learn efficient algorithms for organizing and finding data',
      difficulty: 'Intermediate',
      duration: '3-4 hours',
      lessons: 9,
      problems: 25,
      completed: false,
      icon: '🔍',
      color: 'bg-teal-100 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400'
    }
  ];

  const learningPaths = [
    {
      title: 'Complete Beginner',
      description: 'Start from scratch and build a solid foundation',
      topics: ['arrays', 'linked-lists', 'stacks-queues'],
      duration: '4-7 hours',
      difficulty: 'Beginner'
    },
    {
      title: 'Interview Preparation',
      description: 'Focus on the most commonly asked interview topics',
      topics: ['arrays', 'trees', 'graphs', 'dynamic-programming'],
      duration: '12-18 hours',
      difficulty: 'Intermediate'
    },
    {
      title: 'Algorithm Master',
      description: 'Complete comprehensive coverage of all DSA topics',
      topics: ['arrays', 'linked-lists', 'stacks-queues', 'trees', 'graphs', 'recursion', 'dynamic-programming', 'sorting-searching'],
      duration: '20-30 hours',
      difficulty: 'Advanced'
    }
  ];

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner':
        return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20';
      case 'Intermediate':
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20';
      case 'Advanced':
        return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
      default:
        return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/20';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Learn Data Structures & Algorithms
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Master DSA concepts with interactive tutorials, visual explanations, 
            and hands-on coding exercises designed for all skill levels.
          </p>
        </div>

        {/* Learning Paths */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-8">Recommended Learning Paths</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {learningPaths.map((path, index) => (
              <div key={index} className="bg-card rounded-lg border border-border p-6 hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-semibold text-card-foreground mb-2">
                  {path.title}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {path.description}
                </p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="w-4 h-4 mr-2" />
                    {path.duration}
                  </div>
                  <div className="flex items-center text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(path.difficulty)}`}>
                      {path.difficulty}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-card-foreground mb-2">
                    Includes {path.topics.length} topics:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {path.topics.slice(0, 3).map((topicId) => {
                      const topic = topics.find(t => t.id === topicId);
                      return (
                        <span key={topicId} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                          {topic?.title}
                        </span>
                      );
                    })}
                    {path.topics.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{path.topics.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <Button className="w-full">
                  Start Learning Path
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* All Topics */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">All Topics</h2>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <BookOpen className="w-4 h-4 mr-1" />
                Interactive Lessons
              </div>
              <div className="flex items-center">
                <Code className="w-4 h-4 mr-1" />
                Coding Exercises
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topics.map((topic) => (
              <div key={topic.id} className="bg-card rounded-lg border border-border p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${topic.color}`}>
                    <span className="text-2xl">{topic.icon}</span>
                  </div>
                  {topic.completed && (
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  )}
                </div>

                <h3 className="text-xl font-semibold text-card-foreground mb-2">
                  {topic.title}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {topic.description}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Difficulty:</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(topic.difficulty)}`}>
                      {topic.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Duration:</span>
                    <span>{topic.duration}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Lessons:</span>
                    <span>{topic.lessons}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Problems:</span>
                    <span>{topic.problems}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button className="flex-1" size="sm">
                    <Play className="w-4 h-4 mr-2" />
                    Start Learning
                  </Button>
                  <Link to={`/problems?topic=${topic.id}`}>
                    <Button variant="outline" size="sm">
                      <Code className="w-4 h-4 mr-2" />
                      Practice
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="mt-16 bg-muted/50 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">
            Why Learn with AlgoHaven?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Interactive Learning
              </h3>
              <p className="text-muted-foreground">
                Learn through visual explanations, step-by-step tutorials, 
                and interactive code examples.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Community Support
              </h3>
              <p className="text-muted-foreground">
                Join a community of learners, ask questions, and get help 
                from experienced developers.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Progress Tracking
              </h3>
              <p className="text-muted-foreground">
                Track your learning progress, earn achievements, and see 
                your improvement over time.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Learn;
