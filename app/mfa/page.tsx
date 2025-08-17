'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Smartphone, Mail, MessageSquare, Shield, Copy, 
  CheckCircle, AlertCircle, ArrowLeft, QrCode,
  Key, RefreshCw, Download, Lock
} from 'lucide-react';
import Link from 'next/link';
import QRCode from 'qrcode';

export default function MFASetupPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<'totp' | 'sms' | 'email'>('totp');
  const [setupStep, setSetupStep] = useState<'select' | 'setup' | 'verify' | 'complete'>('select');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
    }
  }, [isLoaded, user, router]);

  const generateMockTOTP = async () => {
    // In production, this would come from the backend
    const secret = 'JBSWY3DPEHPK3PXP'; // Mock secret
    const otpauthUrl = `otpauth://totp/ClerkAuth:${user?.primaryEmailAddress?.emailAddress}?secret=${secret}&issuer=ClerkAuth`;
    
    try {
      const qrDataUrl = await QRCode.toDataURL(otpauthUrl);
      setQrCodeUrl(qrDataUrl);
      setSecretKey(secret);
    } catch (err) {
      console.error('Error generating QR code:', err);
    }
  };

  const generateBackupCodes = () => {
    // Mock backup codes - in production, these would come from the backend
    const codes = Array.from({ length: 10 }, () => 
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );
    setBackupCodes(codes);
  };

  const handleMethodSelect = async (method: 'totp' | 'sms' | 'email') => {
    setSelectedMethod(method);
    setSetupStep('setup');
    setError('');

    if (method === 'totp') {
      await generateMockTOTP();
    }
  };

  const handleSetupSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      if (selectedMethod === 'sms' && !phoneNumber) {
        throw new Error('Phone number is required');
      }

      setSetupStep('verify');
    } catch (err: any) {
      setError(err.message || 'Setup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async () => {
    setLoading(true);
    setError('');

    try {
      if (!verificationCode || verificationCode.length !== 6) {
        throw new Error('Please enter a valid 6-digit code');
      }

      // Simulate verification
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      generateBackupCodes();
      setSetupStep('complete');
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const downloadBackupCodes = () => {
    const content = `Backup Codes for ${user?.primaryEmailAddress?.emailAddress}\n\n` +
      'Keep these codes in a safe place. Each code can only be used once.\n\n' +
      backupCodes.join('\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-codes.txt';
    a.click();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  if (!isLoaded || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link 
              href="/dashboard"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Shield className="w-6 h-6 text-purple-400" />
              Multi-Factor Authentication Setup
            </h1>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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

        {/* Method Selection */}
        {setupStep === 'select' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-2">Choose Your MFA Method</h2>
            <p className="text-gray-400 mb-8">
              Add an extra layer of security to your account by enabling multi-factor authentication.
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              <button
                onClick={() => handleMethodSelect('totp')}
                className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition-all text-left"
              >
                <Smartphone className="w-8 h-8 text-purple-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Authenticator App</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Use apps like Google Authenticator or Authy
                </p>
                <span className="text-green-400 text-xs">Recommended</span>
              </button>

              <button
                onClick={() => handleMethodSelect('sms')}
                className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition-all text-left"
              >
                <MessageSquare className="w-8 h-8 text-blue-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">SMS Text Message</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Receive codes via SMS to your phone
                </p>
                <span className="text-yellow-400 text-xs">Less secure</span>
              </button>

              <button
                onClick={() => handleMethodSelect('email')}
                className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition-all text-left"
              >
                <Mail className="w-8 h-8 text-green-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Email Code</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Receive codes to your email address
                </p>
                <span className="text-blue-400 text-xs">Convenient</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* TOTP Setup */}
        {setupStep === 'setup' && selectedMethod === 'totp' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <h2 className="text-2xl font-bold mb-6">Set Up Authenticator App</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-4">1. Scan QR Code</h3>
                <div className="bg-white p-4 rounded-xl mb-4">
                  {qrCodeUrl && (
                    <img src={qrCodeUrl} alt="QR Code" className="w-full" />
                  )}
                </div>
                <p className="text-gray-400 text-sm">
                  Scan this QR code with your authenticator app
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">2. Or Enter Code Manually</h3>
                <div className="bg-white/10 border border-white/20 rounded-lg p-4 mb-4">
                  <code className="text-sm font-mono break-all">{secretKey}</code>
                  <button
                    onClick={() => copyToClipboard(secretKey)}
                    className="mt-2 flex items-center gap-2 text-purple-400 hover:text-purple-300 text-sm"
                  >
                    <Copy className="w-4 h-4" />
                    Copy
                  </button>
                </div>
                <p className="text-gray-400 text-sm mb-6">
                  Can't scan? Enter this code in your authenticator app
                </p>

                <h3 className="text-lg font-semibold mb-4">3. Verify Setup</h3>
                <button
                  onClick={handleSetupSubmit}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Continue to Verification'}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* SMS Setup */}
        {setupStep === 'setup' && selectedMethod === 'sms' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md mx-auto"
          >
            <h2 className="text-2xl font-bold mb-6">Set Up SMS Authentication</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-yellow-400 text-sm">
                  ⚠️ SMS authentication is less secure than authenticator apps. Consider using TOTP instead.
                </p>
              </div>

              <button
                onClick={handleSetupSubmit}
                disabled={loading || !phoneNumber}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Sending Code...' : 'Send Verification Code'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Email Setup */}
        {setupStep === 'setup' && selectedMethod === 'email' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md mx-auto"
          >
            <h2 className="text-2xl font-bold mb-6">Set Up Email Authentication</h2>
            
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-2">Verification codes will be sent to:</p>
                <p className="font-semibold">{user.primaryEmailAddress?.emailAddress}</p>
              </div>

              <button
                onClick={handleSetupSubmit}
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Sending Code...' : 'Send Verification Code'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Verification Step */}
        {setupStep === 'verify' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 max-w-md mx-auto"
          >
            <h2 className="text-2xl font-bold mb-6">Enter Verification Code</h2>
            
            <p className="text-gray-400 mb-6">
              {selectedMethod === 'totp' && 'Enter the 6-digit code from your authenticator app'}
              {selectedMethod === 'sms' && `Enter the code we sent to ${phoneNumber}`}
              {selectedMethod === 'email' && `Enter the code we sent to ${user.primaryEmailAddress?.emailAddress}`}
            </p>

            <div className="space-y-4">
              <input
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors text-center text-2xl font-mono tracking-widest"
                placeholder="000000"
                maxLength={6}
              />

              <button
                onClick={handleVerification}
                disabled={loading || verificationCode.length !== 6}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify & Enable MFA'}
              </button>

              <button
                onClick={() => setSetupStep('setup')}
                className="w-full py-2 text-gray-400 hover:text-white transition-colors text-sm"
              >
                Didn't receive a code? Try again
              </button>
            </div>
          </motion.div>
        )}

        {/* Success & Backup Codes */}
        {setupStep === 'complete' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
          >
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-2">MFA Successfully Enabled!</h2>
              <p className="text-gray-400">
                Your account is now protected with multi-factor authentication
              </p>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Key className="w-5 h-5 text-yellow-400" />
                Save Your Backup Codes
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                Store these codes in a safe place. You can use them to access your account if you lose your authentication device.
              </p>
              
              <div className="grid grid-cols-2 gap-2 mb-4">
                {backupCodes.map((code, index) => (
                  <div key={index} className="bg-black/40 px-3 py-2 rounded font-mono text-sm">
                    {code}
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={downloadBackupCodes}
                  className="flex-1 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Codes
                </button>
                <button
                  onClick={() => copyToClipboard(backupCodes.join('\n'))}
                  className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copy All
                </button>
              </div>
            </div>

            <Link
              href="/dashboard"
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Lock className="w-5 h-5" />
              Go to Secure Dashboard
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}