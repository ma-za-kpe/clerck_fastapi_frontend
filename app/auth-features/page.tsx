'use client';

import { useState } from 'react';
import { useSignIn, useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Github, Mail, Smartphone, Fingerprint,
  Chrome, Twitter, Facebook, Linkedin, Apple,
  Zap, Shield, Key, CheckCircle, AlertCircle,
  Users, Building2, Globe
} from 'lucide-react';
import Link from 'next/link';

export default function AuthFeaturesPage() {
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string>('');
  const [selectedFeature, setSelectedFeature] = useState<string>('social');

  // Social OAuth providers
  const socialProviders = [
    { id: 'oauth_google', name: 'Google', icon: Chrome, color: 'hover:bg-blue-600' },
    { id: 'oauth_github', name: 'GitHub', icon: Github, color: 'hover:bg-gray-700' },
    { id: 'oauth_microsoft', name: 'Microsoft', icon: Building2, color: 'hover:bg-blue-700' },
    { id: 'oauth_facebook', name: 'Facebook', icon: Facebook, color: 'hover:bg-blue-800' },
    { id: 'oauth_twitter', name: 'Twitter', icon: Twitter, color: 'hover:bg-sky-600' },
    { id: 'oauth_linkedin', name: 'LinkedIn', icon: Linkedin, color: 'hover:bg-blue-900' },
    { id: 'oauth_apple', name: 'Apple', icon: Apple, color: 'hover:bg-gray-800' },
  ];

  const handleSocialAuth = async (strategy: string) => {
    setLoading(strategy);
    setError('');

    try {
      if (!signIn) throw new Error('Sign-in not initialized');
      
      await signIn.authenticateWithRedirect({
        strategy: strategy as any,
        redirectUrl: '/dashboard',
        redirectUrlComplete: '/dashboard',
      });
    } catch (err: any) {
      console.error('Social auth error:', err);
      setError(err.message || 'Failed to authenticate with provider');
      setLoading(null);
    }
  };

  const handleMagicLink = async (email: string) => {
    setLoading('magic_link');
    setError('');

    try {
      if (!signIn) throw new Error('Sign-in not initialized');
      
      await signIn.create({
        identifier: email,
        strategy: 'email_link',
        redirectUrl: '/dashboard',
      });

      // Show success message
      setSelectedFeature('magic_link_sent');
    } catch (err: any) {
      console.error('Magic link error:', err);
      setError(err.message || 'Failed to send magic link');
    } finally {
      setLoading(null);
    }
  };

  const features = [
    { id: 'social', name: 'Social OAuth', icon: Globe },
    { id: 'magic_link', name: 'Magic Links', icon: Zap },
    { id: 'mfa', name: 'Multi-Factor Auth', icon: Smartphone },
    { id: 'passkeys', name: 'Passkeys', icon: Fingerprint },
    { id: 'enterprise', name: 'Enterprise SSO', icon: Building2 },
    { id: 'organizations', name: 'Organizations', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link 
              href="/"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-xl font-bold text-white">Authentication Features Demo</h1>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Feature Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {features.map((feature) => (
            <button
              key={feature.id}
              onClick={() => setSelectedFeature(feature.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                selectedFeature === feature.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              <feature.icon className="w-4 h-4" />
              {feature.name}
            </button>
          ))}
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="text-red-400">{error}</span>
          </motion.div>
        )}

        {/* Social OAuth */}
        {selectedFeature === 'social' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-2">Social OAuth Authentication</h2>
            <p className="text-gray-400 mb-6">
              Sign in with your favorite social provider. We support 20+ OAuth providers.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {socialProviders.map((provider) => (
                <button
                  key={provider.id}
                  onClick={() => handleSocialAuth(provider.id)}
                  disabled={loading === provider.id}
                  className={`px-6 py-3 bg-white/10 border border-white/20 rounded-lg font-medium transition-all hover:bg-white/20 disabled:opacity-50 flex items-center justify-center gap-3 ${provider.color}`}
                >
                  <provider.icon className="w-5 h-5" />
                  <span>
                    {loading === provider.id ? 'Connecting...' : `Continue with ${provider.name}`}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-8 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-400" />
                How Social OAuth Works
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>• Redirects to provider's secure login page</li>
                <li>• User authenticates with their existing account</li>
                <li>• Provider sends secure token back to our app</li>
                <li>• Account is created or linked automatically</li>
                <li>• No passwords stored in our system</li>
              </ul>
            </div>
          </motion.div>
        )}

        {/* Magic Links */}
        {selectedFeature === 'magic_link' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-2">Magic Link Authentication</h2>
            <p className="text-gray-400 mb-6">
              No password needed! We'll send a secure login link to your email.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const email = (e.target as any).email.value;
                handleMagicLink(email);
              }}
              className="space-y-4 max-w-md"
            >
              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading === 'magic_link'}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading === 'magic_link' ? 'Sending...' : 'Send Magic Link'}
              </button>
            </form>

            <div className="mt-8 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-400" />
                Benefits of Magic Links
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>• No passwords to remember or manage</li>
                <li>• Secure one-time use tokens</li>
                <li>• Works on any device with email access</li>
                <li>• Reduces account takeover risks</li>
                <li>• Great for mobile experiences</li>
              </ul>
            </div>
          </motion.div>
        )}

        {/* Magic Link Sent */}
        {selectedFeature === 'magic_link_sent' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center max-w-md mx-auto"
          >
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Check Your Email!</h2>
            <p className="text-gray-400 mb-6">
              We've sent a magic link to your email. Click the link to sign in instantly.
            </p>
            <button
              onClick={() => setSelectedFeature('magic_link')}
              className="text-purple-400 hover:text-purple-300 transition-colors"
            >
              Send another link
            </button>
          </motion.div>
        )}

        {/* MFA */}
        {selectedFeature === 'mfa' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-2">Multi-Factor Authentication</h2>
            <p className="text-gray-400 mb-6">
              Add an extra layer of security with MFA. Support for TOTP, SMS, and backup codes.
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <Smartphone className="w-8 h-8 text-purple-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Authenticator Apps</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Use Google Authenticator, Authy, or any TOTP-compatible app
                </p>
                <button className="text-purple-400 hover:text-purple-300 text-sm">
                  Setup TOTP →
                </button>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <Mail className="w-8 h-8 text-blue-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">SMS Verification</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Receive verification codes via SMS to your phone
                </p>
                <button className="text-purple-400 hover:text-purple-300 text-sm">
                  Setup SMS →
                </button>
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <p className="text-yellow-400 text-sm">
                ⚠️ MFA significantly increases account security. We recommend enabling it for all users.
              </p>
            </div>
          </motion.div>
        )}

        {/* Passkeys */}
        {selectedFeature === 'passkeys' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-2">WebAuthn / Passkeys</h2>
            <p className="text-gray-400 mb-6">
              The future of authentication. Use biometrics or security keys for passwordless login.
            </p>

            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-4 mb-4">
                <Fingerprint className="w-12 h-12 text-purple-400" />
                <div>
                  <h3 className="text-lg font-semibold">Register a Passkey</h3>
                  <p className="text-gray-400 text-sm">Use Face ID, Touch ID, or Windows Hello</p>
                </div>
              </div>
              <button className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors">
                Create Passkey
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Shield className="w-8 h-8 text-green-400" />
                </div>
                <h4 className="font-semibold mb-1">Phishing Resistant</h4>
                <p className="text-gray-400 text-xs">Cannot be intercepted or replayed</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Key className="w-8 h-8 text-blue-400" />
                </div>
                <h4 className="font-semibold mb-1">No Passwords</h4>
                <p className="text-gray-400 text-xs">Nothing to remember or type</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Zap className="w-8 h-8 text-yellow-400" />
                </div>
                <h4 className="font-semibold mb-1">Fast & Easy</h4>
                <p className="text-gray-400 text-xs">Login with a touch or glance</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Enterprise SSO */}
        {selectedFeature === 'enterprise' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-2">Enterprise SSO</h2>
            <p className="text-gray-400 mb-6">
              SAML 2.0 integration for enterprise identity providers.
            </p>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {['Azure AD', 'Okta', 'Google Workspace', 'OneLogin', 'PingIdentity', 'Custom SAML'].map((provider) => (
                <div key={provider} className="bg-white/5 border border-white/10 rounded-lg p-4 text-center">
                  <Building2 className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                  <p className="font-medium">{provider}</p>
                </div>
              ))}
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h3 className="font-semibold mb-2">Enterprise Benefits</h3>
              <ul className="space-y-1 text-sm text-gray-400">
                <li>• Centralized user management</li>
                <li>• Automatic provisioning/deprovisioning</li>
                <li>• Compliance with corporate policies</li>
                <li>• Seamless integration with existing infrastructure</li>
              </ul>
            </div>
          </motion.div>
        )}

        {/* Organizations */}
        {selectedFeature === 'organizations' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-2">Organization Management</h2>
            <p className="text-gray-400 mb-6">
              Multi-tenant architecture with teams, roles, and permissions.
            </p>

            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Organization Features</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2 text-purple-400">Team Management</h4>
                    <ul className="space-y-1 text-sm text-gray-400">
                      <li>• Create unlimited teams</li>
                      <li>• Invite team members</li>
                      <li>• Manage member roles</li>
                      <li>• Transfer ownership</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2 text-purple-400">Access Control</h4>
                    <ul className="space-y-1 text-sm text-gray-400">
                      <li>• Role-based permissions</li>
                      <li>• Custom roles creation</li>
                      <li>• Resource-level access</li>
                      <li>• Domain verification</li>
                    </ul>
                  </div>
                </div>
              </div>

              <button className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity">
                Create Your First Organization
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}