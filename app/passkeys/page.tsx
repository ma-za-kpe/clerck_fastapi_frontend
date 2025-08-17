'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Fingerprint, Smartphone, Key, Shield, CheckCircle, 
  AlertCircle, ArrowLeft, Plus, Trash2, Monitor,
  Lock, Zap, ShieldCheck, Info
} from 'lucide-react';
import Link from 'next/link';

interface Passkey {
  id: string;
  name: string;
  createdAt: Date;
  lastUsed?: Date;
  device?: string;
}

export default function PasskeysPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [passkeyName, setPasskeyName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [browserSupport, setBrowserSupport] = useState(true);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
    }

    // Check WebAuthn support
    if (typeof window !== 'undefined') {
      setBrowserSupport(
        window.PublicKeyCredential !== undefined &&
        navigator.credentials !== undefined
      );
    }

    // Load mock passkeys
    loadPasskeys();
  }, [isLoaded, user, router]);

  const loadPasskeys = () => {
    // Mock passkeys - in production, these would come from the backend
    const mockPasskeys: Passkey[] = [
      {
        id: '1',
        name: 'MacBook Pro',
        createdAt: new Date('2024-01-15'),
        lastUsed: new Date('2024-01-20'),
        device: 'Chrome on macOS'
      },
      {
        id: '2',
        name: 'iPhone 14',
        createdAt: new Date('2024-01-10'),
        lastUsed: new Date('2024-01-19'),
        device: 'Safari on iOS'
      }
    ];
    setPasskeys(mockPasskeys);
  };

  const createPasskey = async () => {
    if (!browserSupport) {
      setError('Your browser does not support passkeys');
      return;
    }

    if (!passkeyName.trim()) {
      setError('Please enter a name for your passkey');
      return;
    }

    setIsRegistering(true);
    setError('');
    setSuccess('');

    try {
      // In production, get challenge from backend
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
        challenge,
        rp: {
          name: 'Clerk Auth Demo',
          id: window.location.hostname,
        },
        user: {
          id: new TextEncoder().encode(user?.id || 'user-id'),
          name: user?.primaryEmailAddress?.emailAddress || 'user@example.com',
          displayName: user?.fullName || 'User',
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' }, // ES256
          { alg: -257, type: 'public-key' }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'preferred',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'direct',
      };

      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions,
      });

      if (credential) {
        // In production, send credential to backend for storage
        const newPasskey: Passkey = {
          id: Math.random().toString(36).substr(2, 9),
          name: passkeyName,
          createdAt: new Date(),
          device: navigator.userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop',
        };
        
        setPasskeys([...passkeys, newPasskey]);
        setSuccess('Passkey created successfully!');
        setPasskeyName('');
      }
    } catch (err: any) {
      console.error('Passkey registration error:', err);
      if (err.name === 'NotAllowedError') {
        setError('Passkey creation was cancelled or not allowed');
      } else {
        setError('Failed to create passkey. Please try again.');
      }
    } finally {
      setIsRegistering(false);
    }
  };

  const deletePasskey = async (passkeyId: string) => {
    try {
      // In production, call backend to delete
      setPasskeys(passkeys.filter(p => p.id !== passkeyId));
      setSuccess('Passkey deleted successfully');
    } catch (err) {
      setError('Failed to delete passkey');
    }
  };

  const testPasskeyLogin = async () => {
    if (!browserSupport) {
      setError('Your browser does not support passkeys');
      return;
    }

    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
        challenge,
        timeout: 60000,
        userVerification: 'preferred',
      };

      const credential = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions,
      });

      if (credential) {
        setSuccess('Passkey authentication successful! (Demo only)');
      }
    } catch (err: any) {
      console.error('Passkey authentication error:', err);
      setError('Passkey authentication failed');
    }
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
              <Fingerprint className="w-6 h-6 text-purple-400" />
              Passkeys & WebAuthn
            </h1>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Browser Support Check */}
        {!browserSupport && (
          <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-500" />
            <span className="text-yellow-400">
              Your browser doesn't support passkeys. Please use a modern browser like Chrome, Safari, or Edge.
            </span>
          </div>
        )}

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

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3"
          >
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-green-400">{success}</span>
          </motion.div>
        )}

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-3xl p-8 mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center">
              <Fingerprint className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Passwordless Authentication</h2>
              <p className="text-gray-400">Sign in with a touch, face scan, or security key</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            <div className="bg-black/30 rounded-xl p-4 text-center">
              <ShieldCheck className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Phishing Resistant</h3>
              <p className="text-gray-400 text-xs">Cannot be intercepted or stolen</p>
            </div>
            <div className="bg-black/30 rounded-xl p-4 text-center">
              <Zap className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <h3 className="font-semibold mb-1">Lightning Fast</h3>
              <p className="text-gray-400 text-xs">Sign in instantly with biometrics</p>
            </div>
            <div className="bg-black/30 rounded-xl p-4 text-center">
              <Lock className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <h3 className="font-semibold mb-1">No Passwords</h3>
              <p className="text-gray-400 text-xs">Nothing to remember or type</p>
            </div>
          </div>
        </motion.div>

        {/* Create New Passkey */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8"
        >
          <h3 className="text-xl font-bold mb-4">Create a New Passkey</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Passkey Name</label>
              <input
                type="text"
                value={passkeyName}
                onChange={(e) => setPasskeyName(e.target.value)}
                placeholder="e.g., MacBook Pro, iPhone 14"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                disabled={isRegistering}
              />
              <p className="text-gray-400 text-xs mt-1">
                Give your passkey a name to identify it later
              </p>
            </div>

            <button
              onClick={createPasskey}
              disabled={isRegistering || !browserSupport}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isRegistering ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  Creating Passkey...
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  Create Passkey
                </>
              )}
            </button>

            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-400">
                  <p className="mb-2">Your device will prompt you to:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Use Face ID, Touch ID, or Windows Hello</li>
                    <li>Or insert and tap your security key</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Existing Passkeys */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
        >
          <h3 className="text-xl font-bold mb-4">Your Passkeys</h3>
          
          {passkeys.length > 0 ? (
            <div className="space-y-3">
              {passkeys.map((passkey) => (
                <div
                  key={passkey.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                      {passkey.device?.includes('Mobile') ? (
                        <Smartphone className="w-5 h-5 text-purple-400" />
                      ) : (
                        <Monitor className="w-5 h-5 text-purple-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold">{passkey.name}</h4>
                      <p className="text-gray-400 text-sm">
                        Created {passkey.createdAt.toLocaleDateString()}
                        {passkey.lastUsed && ` • Last used ${passkey.lastUsed.toLocaleDateString()}`}
                      </p>
                      {passkey.device && (
                        <p className="text-gray-500 text-xs">{passkey.device}</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deletePasskey(passkey.id)}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                    title="Delete passkey"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Key className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No passkeys registered yet</p>
              <p className="text-gray-500 text-sm">Create your first passkey above</p>
            </div>
          )}

          {passkeys.length > 0 && (
            <button
              onClick={testPasskeyLogin}
              className="mt-6 w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Fingerprint className="w-5 h-5" />
              Test Passkey Login
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}