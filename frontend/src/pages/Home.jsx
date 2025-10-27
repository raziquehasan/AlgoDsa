import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Code, 
  BookOpen, 
  Trophy, 
  Users, 
  Target, 
  Zap,
  CheckCircle,
  Star,
  TrendingUp
} from 'lucide-react';
import Button from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: BookOpen,
      title: 'Interactive Learning',
      description: 'Master DSA concepts with step-by-step tutorials, visual explanations, and hands-on examples.'
    },
    {
      icon: Code,
      title: 'Multi-Language Practice',
      description: 'Code in JavaScript, Python, Java, C++, and C with real-time execution and feedback.'
    },
    {
      icon: Trophy,
      title: 'Gamified Progress',
      description: 'Earn XP points, unlock badges, and climb the leaderboard as you solve problems.'
    },
    {
      icon: Target,
      title: 'Personalized Recommendations',
      description: 'Get problem suggestions tailored to your skill level and learning progress.'
    },
    {
      icon: TrendingUp,
      title: 'Progress Analytics',
      description: 'Track your performance with detailed analytics and visual progress charts.'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Join a community of learners and compete with developers worldwide.'
    }
  ];

  const stats = [
    { label: 'Problems Available', value: '500+' },
    { label: 'Active Users', value: '10K+' },
    { label: 'Solutions Submitted', value: '100K+' },
    { label: 'Success Rate', value: '85%' }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Software Engineer at Google',
      content: 'AlgoHaven helped me ace my technical interviews. The interactive learning approach made complex algorithms easy to understand.',
      rating: 5
    },
    {
      name: 'Mike Johnson',
      role: 'CS Student',
      content: 'The gamification aspect kept me motivated. I went from struggling with basic arrays to solving dynamic programming problems!',
      rating: 5
    },
    {
      name: 'Priya Patel',
      role: 'Full Stack Developer',
      content: 'Best platform for DSA practice. The multi-language support and real-time feedback are game changers.',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Master{' '}
              <span className="text-primary">Data Structures</span>
              {' '}& Algorithms
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Learn, practice, and excel in DSA with interactive tutorials, 
              real-time coding challenges, and personalized progress tracking.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link to="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto">
                    Go to Dashboard
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg" className="w-full sm:w-auto">
                      Start Learning Free
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="/problems">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto">
                      Browse Problems
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Everything you need to excel in DSA
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From beginner-friendly tutorials to advanced problem-solving, 
              we've got you covered at every step of your journey.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="p-6 rounded-lg border border-border bg-card hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-card-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              How AlgoHaven Works
            </h2>
            <p className="text-xl text-muted-foreground">
              Your journey to DSA mastery in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-4">1. Learn Concepts</h3>
              <p className="text-muted-foreground">
                Start with interactive tutorials that break down complex algorithms 
                into digestible, visual explanations.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Code className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-4">2. Practice Coding</h3>
              <p className="text-muted-foreground">
                Apply your knowledge by solving problems in your preferred 
                programming language with instant feedback.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-4">3. Track Progress</h3>
              <p className="text-muted-foreground">
                Monitor your improvement with detailed analytics, earn badges, 
                and compete on the global leaderboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Loved by developers worldwide
            </h2>
            <p className="text-xl text-muted-foreground">
              See what our community has to say about their AlgoHaven experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="p-6 rounded-lg border border-border bg-card"
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-card-foreground mb-4">
                  "{testimonial.content}"
                </p>
                <div>
                  <div className="font-semibold text-card-foreground">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-primary-foreground mb-4">
            Ready to level up your coding skills?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-8">
            Join thousands of developers who are already mastering DSA with AlgoHaven.
          </p>
          {user ? (
            <Link to="/problems">
              <Button 
                size="lg" 
                variant="secondary"
                className="bg-background text-foreground hover:bg-background/90"
              >
                Start Solving Problems
                <Zap className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          ) : (
            <Link to="/register">
              <Button 
                size="lg" 
                variant="secondary"
                className="bg-background text-foreground hover:bg-background/90"
              >
                Get Started for Free
                <Zap className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
