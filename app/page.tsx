'use client';

import { useAuth } from '@clerk/nextjs';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Shield, Code, Lock, Mail, Key, CheckCircle, 
  AlertCircle, FileCode, GitBranch, Layers, 
  ArrowRight, ExternalLink, Github, BookOpen,
  Eye, EyeOff, UserCheck, KeyRound, Users,
  Smartphone, Fingerprint, Building2, Globe,
  Zap, UserPlus, ShieldCheck, Database
} from 'lucide-react';

export default function Home() {
  const { isSignedIn } = useAuth();

  const implementedFeatures = [
    {
      icon: Mail,
      title: 'Email/Password Authentication',
      status: 'demo',
      details: [
        'Sign-up with email verification',
        'Sign-in with session management',
        'Password strength indicator (zxcvbn)',
        'Breach detection warnings',
        'Form validation'
      ]
    },
    {
      icon: Globe,
      title: 'Social OAuth Providers',
      status: 'available',
      details: [
        'Google, GitHub, Microsoft',
        'Facebook, Twitter, LinkedIn',
        'Discord, Slack, Spotify',
        'Apple Sign-In',
        '20+ OAuth providers total'
      ]
    },
    {
      icon: Smartphone,
      title: 'Multi-Factor Authentication',
      status: 'available',
      details: [
        'TOTP (Authenticator apps)',
        'SMS verification',
        'Email-based MFA',
        'Backup codes',
        'QR code setup'
      ]
    },
    {
      icon: Zap,
      title: 'Passwordless Authentication',
      status: 'available',
      details: [
        'Magic links via email',
        'One-Time Passwords (OTP)',
        'Custom redirect URLs',
        'Configurable expiration',
        'SMS-based codes'
      ]
    },
    {
      icon: Fingerprint,
      title: 'WebAuthn/Passkeys',
      status: 'available',
      details: [
        'FIDO2 compliant',
        'Face ID, Touch ID support',
        'Windows Hello integration',
        'YubiKey support',
        'Cross-platform auth'
      ]
    },
    {
      icon: Building2,
      title: 'Organization Management',
      status: 'available',
      details: [
        'Multi-tenant architecture',
        'Role-based access control',
        'Team workspaces',
        'Member invitations',
        'Domain verification'
      ]
    },
    {
      icon: ShieldCheck,
      title: 'Enterprise SSO',
      status: 'available',
      details: [
        'SAML 2.0 support',
        'Azure AD, Okta, Google Workspace',
        'Custom SAML providers',
        'OIDC/OAuth flows',
        'Attribute mapping'
      ]
    },
    {
      icon: Users,
      title: 'User Management',
      status: 'available',
      details: [
        'Profile management',
        'Custom metadata',
        'Bulk operations',
        'User impersonation',
        'Activity tracking'
      ]
    },
    {
      icon: Database,
      title: 'Advanced Features',
      status: 'available',
      details: [
        'Webhooks & events',
        'Audit logging',
        'Device management',
        'Geographic anomaly detection',
        'Compliance (GDPR, CCPA)'
      ]
    }
  ];

  const codeStructure = [
    { name: 'app/sign-up/page.tsx', description: 'Sign-up with password validation' },
    { name: 'app/sign-in/page.tsx', description: 'Sign-in with error handling' },
    { name: 'app/forgot-password/page.tsx', description: 'Password recovery flow' },
    { name: 'app/reset-password/page.tsx', description: 'Password reset with strength check' },
    { name: 'app/dashboard/page.tsx', description: 'Protected dashboard' },
    { name: 'middleware.ts', description: 'Route protection' },
  ];

  const apiEndpoints = [
    { method: 'POST', path: '/api/v1/auth/signup', description: 'Create new user account' },
    { method: 'POST', path: '/api/v1/auth/login', description: 'Authenticate user' },
    { method: 'POST', path: '/api/v1/auth/magic-link', description: 'Send magic link' },
    { method: 'POST', path: '/api/v1/auth/oauth/google', description: 'Google OAuth' },
    { method: 'POST', path: '/api/v1/mfa/setup', description: 'Setup MFA' },
    { method: 'POST', path: '/api/v1/mfa/verify', description: 'Verify MFA code' },
    { method: 'POST', path: '/api/v1/passkeys/register', description: 'Register passkey' },
    { method: 'GET', path: '/api/v1/organizations', description: 'List organizations' },
    { method: 'POST', path: '/api/v1/sso/saml/init', description: 'Initialize SAML SSO' },
    { method: 'GET', path: '/api/v1/users/me', description: 'Get current user' },
    { method: 'POST', path: '/api/v1/webhooks/clerk', description: 'Webhook receiver' },
    { method: 'GET', path: '/api/v1/audit/logs', description: 'Get audit logs' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-purple-400" />
              <div>
                <span className="text-xl font-bold text-white">Clerk Auth Demo</span>
                <span className="text-xs text-gray-400 block">FastAPI + Next.js Implementation</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Link 
                href="https://github.com/ma-za-kpe" 
                target="_blank"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <Github className="w-5 h-5" />
              </Link>
              <Link 
                href="https://clerk.com/docs" 
                target="_blank"
                className="text-gray-400 hover:text-white transition-colors"
              >
                <BookOpen className="w-5 h-5" />
              </Link>
              {isSignedIn ? (
                <Link 
                  href="/dashboard" 
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                >
                  Dashboard
                </Link>
              ) : (
                <div className="flex gap-2">
                  <Link 
                    href="/sign-in" 
                    className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link 
                    href="/sign-up" 
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                  >
                    Try Demo
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-12 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300 text-sm">
                <Code className="w-4 h-4" />
                <span>Test the Power of Clerk Authentication</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-green-300 text-xs">
                <CheckCircle className="w-3 h-3" />
                <span>Live Demo - Try Every Feature</span>
              </div>
            </div>
            
            <h1 className="text-5xl sm:text-6xl font-bold mb-6">
              <span className="text-white">Comprehensive Authentication</span>
              <br />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                with Clerk & FastAPI
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              A complete implementation demonstrating 20+ authentication features from the FastAPI Blueprint.
              Email/Password, Social OAuth, MFA, Passwordless, WebAuthn, Enterprise SSO, and more.
            </p>

            <div className="flex gap-4 justify-center mb-8">
              <Link
                href="/sign-up"
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-all flex items-center gap-2"
              >
                Test Sign-up Flow
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/auth-features"
                className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold hover:opacity-90 transition-all flex items-center gap-2"
              >
                Try All Features
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#implementation"
                className="px-8 py-3 bg-white/10 backdrop-blur border border-white/20 text-white rounded-lg font-semibold hover:bg-white/20 transition-all"
              >
                View Code
              </Link>
            </div>

            <div className="inline-flex items-center gap-6 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                100% Open Source
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                Production Ready
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                TypeScript + Python
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implemented Features */}
      <section id="implementation" className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-3xl font-bold text-center mb-6">
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Authentication Features
              </span>
            </h2>
            
            {/* Status Legend */}
            <div className="flex justify-center gap-6 mb-8">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full" />
                </div>
                <span className="text-sm text-gray-400">Demo UI - Frontend demonstration only</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center animate-pulse">
                  <div className="w-2 h-2 bg-white rounded-full" />
                </div>
                <span className="text-sm text-gray-400">API Ready - Backend endpoints available</span>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {implementedFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                  className={`bg-black/30 backdrop-blur border rounded-xl p-6 ${
                    feature.status === 'demo' 
                      ? 'border-blue-500/30'
                      : feature.status === 'completed' 
                      ? 'border-green-500/30' 
                      : 'border-white/10'
                  }`}
                >
                  <div className="relative">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        feature.status === 'demo'
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                          : feature.status === 'completed'
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                          : 'bg-gradient-to-r from-purple-500 to-pink-500'
                      }`}>
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-lg font-semibold">{feature.title}</h3>
                          <div className="flex items-center gap-2">
                            {feature.status === 'demo' && (
                              <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                <div className="w-3 h-3 bg-white rounded-full" />
                              </div>
                            )}
                            {feature.status === 'completed' && (
                              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                <CheckCircle className="w-4 h-4 text-white" />
                              </div>
                            )}
                            {feature.status === 'available' && (
                              <div className="w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center animate-pulse">
                                <div className="w-2 h-2 bg-white rounded-full" />
                              </div>
                            )}
                          </div>
                        </div>
                        <ul className="space-y-1 mb-3">
                          {feature.details.slice(0, 4).map((detail, i) => (
                            <li key={i} className="flex items-start gap-2 text-gray-400 text-xs">
                              <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0 mt-0.5" />
                              <span>{detail}</span>
                            </li>
                          ))}
                          {feature.details.length > 4 && (
                            <li className="text-gray-500 text-xs pl-5">
                              +{feature.details.length - 4} more features
                            </li>
                          )}
                        </ul>
                        <div className="flex items-center justify-between">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            feature.status === 'demo'
                              ? 'bg-blue-500/20 text-blue-400'
                              : feature.status === 'completed' 
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-purple-500/20 text-purple-400'
                          }`}>
                            {feature.status === 'demo' ? '◎ Demo UI' : feature.status === 'completed' ? '✓ Implemented' : '◉ API Ready'}
                          </span>
                          {feature.status === 'demo' && (
                            <Link 
                              href="/sign-up" 
                              className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                            >
                              Try Demo →
                            </Link>
                          )}
                          {feature.status === 'available' && (
                            <Link 
                              href={
                                feature.title === 'Multi-Factor Authentication' ? '/mfa' :
                                feature.title === 'WebAuthn/Passkeys' ? '/passkeys' :
                                feature.title === 'Organization Management' ? '/organizations' :
                                feature.title === 'Enterprise SSO' ? '/sso' :
                                '/auth-features'
                              }
                              className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
                            >
                              Explore →
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Code Structure */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Project Structure</h2>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Frontend Files */}
            <div className="bg-black/30 backdrop-blur border border-white/10 rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <FileCode className="w-5 h-5 text-purple-400" />
                Frontend Implementation
              </h3>
              <div className="space-y-2">
                {codeStructure.map((file, index) => (
                  <div key={index} className="flex items-center justify-between py-2 px-3 bg-white/5 rounded-lg">
                    <code className="text-sm text-purple-300">{file.name}</code>
                    <span className="text-xs text-gray-500">{file.description}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* API Endpoints */}
            <div className="bg-black/30 backdrop-blur border border-white/10 rounded-xl p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-purple-400" />
                API Endpoints (FastAPI)
              </h3>
              <div className="space-y-2">
                {apiEndpoints.map((endpoint, index) => (
                  <div key={index} className="flex items-center gap-3 py-2 px-3 bg-white/5 rounded-lg">
                    <span className={`text-xs font-mono px-2 py-1 rounded ${
                      endpoint.method === 'POST' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {endpoint.method}
                    </span>
                    <code className="text-sm text-gray-300 flex-1">{endpoint.path}</code>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Test Flows */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-center mb-8">Test the Authentication Flows</h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <Link href="/sign-up" className="group">
                <div className="bg-black/40 border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition-all">
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                    <UserCheck className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">1. Sign Up</h3>
                  <p className="text-gray-400 text-sm mb-4">
                    Create account with password validation and email verification
                  </p>
                  <span className="text-purple-400 text-sm group-hover:text-purple-300 flex items-center gap-1">
                    Try it now <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>

              <Link href="/sign-in" className="group">
                <div className="bg-black/40 border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition-all">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                    <Lock className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">2. Sign In</h3>
                  <p className="text-gray-400 text-sm mb-4">
                    Authenticate with error handling and session management
                  </p>
                  <span className="text-purple-400 text-sm group-hover:text-purple-300 flex items-center gap-1">
                    Try it now <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>

              <Link href="/forgot-password" className="group">
                <div className="bg-black/40 border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition-all">
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
                    <Key className="w-6 h-6 text-green-400" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">3. Reset Password</h3>
                  <p className="text-gray-400 text-sm mb-4">
                    Password recovery with secure token validation
                  </p>
                  <span className="text-purple-400 text-sm group-hover:text-purple-300 flex items-center gap-1">
                    Try it now <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-400 mb-4">
            This is an educational demonstration of comprehensive authentication features
            from the FastAPI Clerk Auth Blueprint. Showcasing 20+ authentication methods and enterprise features.
          </p>
          <div className="flex justify-center gap-6 text-sm">
            <a href="https://github.com/ma-za-kpe" target="_blank" className="text-gray-500 hover:text-white transition-colors flex items-center gap-1">
              <Github className="w-4 h-4" />
              View Source Code
            </a>
            <a href="https://clerk.com/docs" target="_blank" className="text-gray-500 hover:text-white transition-colors">
              Clerk Documentation
            </a>
            <a href="/api/docs" className="text-gray-500 hover:text-white transition-colors">
              FastAPI Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}