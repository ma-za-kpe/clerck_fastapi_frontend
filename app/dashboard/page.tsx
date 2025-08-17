'use client';

import { useUser } from '@clerk/nextjs';
import { redirect } from 'next/navigation';
import { useEffect, useState } from 'react';
import LogoutButton from '@/components/LogoutButton';
import { Shield, User, Mail, Calendar, CheckCircle, XCircle, AlertCircle, RefreshCw, Building } from 'lucide-react';
import useApi from '@/hooks/useApi';

export default function DashboardPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const api = useApi();
  const [backendUser, setBackendUser] = useState<any>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Only try to sync if user is signed in
    // Don't automatically sync to avoid constant 401 errors
    // User can manually trigger sync if needed
    if (isSignedIn && user) {
      // Optional: Try to sync once, but don't keep retrying on failure
      // syncWithBackend();
    }
  }, [isSignedIn, user]);

  const syncWithBackend = async () => {
    setSyncStatus('syncing');
    setError(null);
    
    try {
      // First sync with backend (validates Clerk token and gets user info)
      const syncResult = await api.auth.syncWithBackend();
      console.log('Backend sync successful:', syncResult);
      
      // Then get full user details from backend
      const userDetails = await api.auth.me();
      setBackendUser(userDetails);
      setSyncStatus('synced');
    } catch (err: any) {
      // Don't log errors to console to avoid cluttering
      // console.error('Backend sync failed:', err);
      // Just show a simple message, backend sync is optional
      setError('Backend sync unavailable');
      setSyncStatus('idle');
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-violet-900 to-pink-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!isSignedIn) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-violet-900 to-pink-900">
      {/* Navigation */}
      <nav className="bg-black/20 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-purple-400" />
              <span className="text-xl font-bold text-white">SecureAuth</span>
            </div>
            <div className="flex items-center gap-4">
              {/* Backend Sync Status */}
              <div className="flex items-center gap-2">
                {syncStatus === 'syncing' && (
                  <>
                    <RefreshCw className="w-4 h-4 text-yellow-400 animate-spin" />
                    <span className="text-sm text-yellow-400">Syncing...</span>
                  </>
                )}
                {syncStatus === 'synced' && (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-green-400">Backend Connected</span>
                  </>
                )}
                {syncStatus === 'error' && (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-400" />
                    <span className="text-sm text-red-400">Backend Error</span>
                  </>
                )}
              </div>
              {/* Profile Link */}
          <a
            href="/profile"
            className="flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-all"
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </a>
          
          {/* Password Security Link */}
          <a
            href="/password-security"
            className="flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-all"
          >
            <Shield className="w-4 h-4" />
            <span>Security</span>
          </a>
          
          {/* Organizations Link */}
          <a
            href="/organizations"
            className="flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-all"
          >
            <Building className="w-4 h-4" />
            <span>Organizations</span>
          </a>
          
          {/* Admin Link */}
          {(user?.publicMetadata?.role === 'admin' || user?.unsafeMetadata?.isAdmin || user?.privateMetadata?.is_admin) && (
            <a
              href="/admin"
              className="flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-all"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Panel</span>
            </a>
          )}
          <LogoutButton />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-4 bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400">{error}</span>
              <button
                onClick={syncWithBackend}
                className="ml-auto text-sm text-red-400 hover:text-red-300 underline"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to Your Dashboard!</h1>
          <p className="text-gray-400 mb-8">You've successfully authenticated using our secure system.</p>

          {/* User Info Cards */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-purple-400" />
                </div>
                <h2 className="text-lg font-semibold">Profile Information</h2>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-400">Name</p>
                <p className="text-white font-medium">
                  {user?.firstName} {user?.lastName}
                </p>
                {backendUser && (
                  <>
                    <p className="text-sm text-gray-400 mt-3">Username</p>
                    <p className="text-white font-medium">{backendUser.username || 'N/A'}</p>
                  </>
                )}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-blue-400" />
                </div>
                <h2 className="text-lg font-semibold">Email</h2>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-400">Primary Email</p>
                <p className="text-white font-medium">{user?.primaryEmailAddress?.emailAddress}</p>
                <div className="flex items-center gap-2 mt-2">
                  {user?.primaryEmailAddress?.verification?.status === 'verified' ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-500">Verified</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-yellow-500" />
                      <span className="text-xs text-yellow-500">Unverified</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-green-400" />
                </div>
                <h2 className="text-lg font-semibold">Account</h2>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-400">Member Since</p>
                <p className="text-white font-medium">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </p>
                <p className="text-sm text-gray-400 mt-3">User ID</p>
                <p className="text-xs text-gray-500 font-mono truncate">{user?.id}</p>
              </div>
            </div>
          </div>

          {/* Backend Features Status */}
          {backendUser && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4">Backend Features</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Two-Factor Auth</span>
                    {backendUser.two_factor_enabled ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Email Verified</span>
                    {backendUser.email_verified ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Phone Verified</span>
                    {backendUser.phone_verified ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                </div>
                {backendUser.organization_id && (
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Organization</span>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Security Features */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Security Features Active</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>Email Verification</span>
              </div>
              <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>Password Strength Validation</span>
              </div>
              <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>Breach Detection</span>
              </div>
              <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>Secure Session Management</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}