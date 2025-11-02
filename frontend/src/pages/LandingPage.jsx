import { Link } from 'react-router-dom';
import {
  Workflow,
  Zap,
  Shield,
  Globe,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Play,
} from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      icon: Workflow,
      title: 'Visual Workflow Builder',
      description: 'Create complex automation workflows with an intuitive drag-and-drop interface',
    },
    {
      icon: Zap,
      title: 'Powered by n8n',
      description: 'Enterprise-grade workflow automation with 200+ integrations',
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Bank-level security with 99.9% uptime guarantee',
    },
    {
      icon: Globe,
      title: 'Cloud Hosting',
      description: 'Fully managed infrastructure with global CDN',
    },
    {
      icon: TrendingUp,
      title: 'Real-time Analytics',
      description: 'Track performance and optimize your workflows',
    },
    {
      icon: CheckCircle,
      title: 'Error Handling',
      description: 'Advanced error detection and automatic recovery',
    },
  ];

  const plans = [
    {
      name: 'Free Trial',
      price: '$0',
      period: '14 days',
      features: [
        '5 Active Workflows',
        '1,000 Executions/month',
        'Basic Integrations',
        'Email Support',
      ],
    },
    {
      name: 'Pro',
      price: '$29',
      period: '/month',
      features: [
        'Unlimited Workflows',
        '10,000 Executions/month',
        'All Integrations',
        'Priority Support',
        'Advanced Analytics',
        'Custom Webhooks',
      ],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '$99',
      period: '/month',
      features: [
        'Everything in Pro',
        'Unlimited Executions',
        'Dedicated Support',
        'SLA Guarantee',
        'Custom Integrations',
        'On-premise Option',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <div className="flex items-center">
              <Workflow className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">WorkflowSaaS</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-gray-700 hover:text-gray-900 font-medium">
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
              >
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center animate-fade-in">
            <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl">
              Automate Your Workflow
              <span className="block text-primary-600">Like Never Before</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
              Build powerful automation workflows with our visual editor. Connect your apps,
              automate tasks, and boost productivity with enterprise-grade n8n integration.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Link to="/register" className="btn btn-primary text-lg px-8 py-3 flex items-center gap-2">
                Start Free Trial
                <ArrowRight className="h-5 w-5" />
              </Link>
              <button className="btn btn-secondary text-lg px-8 py-3 flex items-center gap-2">
                <Play className="h-5 w-5" />
                Watch Demo
              </button>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              No credit card required • 14-day free trial • Cancel anytime
            </p>
          </div>

          {/* Hero Image */}
          <div className="mt-20 animate-slide-up">
            <div className="relative mx-auto max-w-5xl rounded-2xl shadow-2xl border-8 border-white overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <div className="text-white text-center">
                  <Workflow className="h-32 w-32 mx-auto mb-4 opacity-80" />
                  <p className="text-xl font-medium">Visual Workflow Editor</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">
              Everything You Need to Automate
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Professional features for teams of all sizes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="card hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="h-12 w-12 rounded-lg bg-primary-100 flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900">
              Simple, Transparent Pricing
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Start free, upgrade as you grow
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`card ${
                  plan.popular
                    ? 'border-2 border-primary-600 shadow-xl scale-105'
                    : ''
                }`}
              >
                {plan.popular && (
                  <span className="inline-block bg-primary-600 text-white text-xs font-semibold px-3 py-1 rounded-full mb-4">
                    Most Popular
                  </span>
                )}
                <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                <div className="mt-4 flex items-baseline">
                  <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                  <span className="ml-2 text-gray-600">{plan.period}</span>
                </div>
                <ul className="mt-8 space-y-4">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`mt-8 w-full btn ${
                    plan.popular ? 'btn-primary' : 'btn-secondary'
                  } text-center block`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Transform Your Workflow?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of teams automating their processes with WorkflowSaaS
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-primary-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors"
          >
            Start Your Free Trial
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Workflow className="h-8 w-8 text-primary-400" />
              <span className="ml-2 text-xl font-bold">WorkflowSaaS</span>
            </div>
            <p className="text-gray-400">
              © 2024 WorkflowSaaS. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
