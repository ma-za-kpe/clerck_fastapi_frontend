'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Building2, Shield, Globe, Settings, CheckCircle, 
  AlertCircle, ArrowLeft, Plus, X, Key, Link2,
  Users, Activity, Info, ExternalLink
} from 'lucide-react';
import Link from 'next/link';

interface SSOConnection {
  id: string;
  name: string;
  provider: 'azure' | 'okta' | 'google' | 'onelogin' | 'ping' | 'custom';
  domain: string;
  status: 'active' | 'pending' | 'inactive';
  usersCount: number;
  createdAt: Date;
}

const providerLogos = {
  azure: '🔷',
  okta: '🔵',
  google: '🔴',
  onelogin: '🟢',
  ping: '🟣',
  custom: '⚙️'
};

export default function SSOPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [connections, setConnections] = useState<SSOConnection[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [connectionName, setConnectionName] = useState('');
  const [domain, setDomain] = useState('');
  const [metadata, setMetadata] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
    }
    loadConnections();
  }, [isLoaded, user, router]);

  const loadConnections = () => {
    // Mock SSO connections - in production, these would come from the backend
    const mockConnections: SSOConnection[] = [
      {
        id: '1',
        name: 'Acme Corp Azure AD',
        provider: 'azure',
        domain: 'acme.com',
        status: 'active',
        usersCount: 245,
        createdAt: new Date('2024-01-01')
      },
      {
        id: '2',
        name: 'Tech Inc Okta',
        provider: 'okta',
        domain: 'techinc.io',
        status: 'active',
        usersCount: 89,
        createdAt: new Date('2024-01-15')
      }
    ];
    setConnections(mockConnections);
  };

  const createConnection = async () => {
    if (!connectionName || !selectedProvider || !domain) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newConnection: SSOConnection = {
        id: Math.random().toString(36).substr(2, 9),
        name: connectionName,
        provider: selectedProvider as any,
        domain,
        status: 'pending',
        usersCount: 0,
        createdAt: new Date()
      };
      
      setConnections([...connections, newConnection]);
      setSuccess('SSO connection created! Please configure your IdP with the provided settings.');
      setShowCreateModal(false);
      resetForm();
    } catch (err: any) {
      setError(err.message || 'Failed to create SSO connection');
    } finally {
      setLoading(false);
    }
  };

  const deleteConnection = async (connectionId: string) => {
    try {
      setConnections(connections.filter(c => c.id !== connectionId));
      setSuccess('SSO connection removed');
    } catch (err) {
      setError('Failed to remove connection');
    }
  };

  const resetForm = () => {
    setConnectionName('');
    setSelectedProvider('');
    setDomain('');
    setMetadata('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-500/20';
      case 'pending': return 'text-yellow-400 bg-yellow-500/20';
      case 'inactive': return 'text-gray-400 bg-gray-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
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
              <Building2 className="w-6 h-6 text-purple-400" />
              Enterprise SSO (SAML)
            </h1>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
              <Shield className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Enterprise Single Sign-On</h2>
              <p className="text-gray-400">SAML 2.0 integration for seamless enterprise authentication</p>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-4 mt-6">
            <div className="bg-black/30 rounded-xl p-3 text-center">
              <Building2 className="w-6 h-6 text-purple-400 mx-auto mb-2" />
              <p className="text-xs text-gray-400">Multi-tenant</p>
            </div>
            <div className="bg-black/30 rounded-xl p-3 text-center">
              <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <p className="text-xs text-gray-400">Auto-provisioning</p>
            </div>
            <div className="bg-black/30 rounded-xl p-3 text-center">
              <Shield className="w-6 h-6 text-green-400 mx-auto mb-2" />
              <p className="text-xs text-gray-400">Secure</p>
            </div>
            <div className="bg-black/30 rounded-xl p-3 text-center">
              <Activity className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
              <p className="text-xs text-gray-400">Real-time sync</p>
            </div>
          </div>
        </motion.div>

        {/* SSO Connections */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">SSO Connections</h3>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Connection
                </button>
              </div>

              {connections.length > 0 ? (
                <div className="space-y-4">
                  {connections.map((connection) => (
                    <div
                      key={connection.id}
                      className="bg-white/5 border border-white/10 rounded-xl p-6"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center text-2xl">
                            {providerLogos[connection.provider]}
                          </div>
                          <div>
                            <h4 className="font-semibold text-lg mb-1">{connection.name}</h4>
                            <div className="flex items-center gap-3 mb-2">
                              <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(connection.status)}`}>
                                {connection.status}
                              </span>
                              <span className="text-gray-400 text-sm">
                                {connection.usersCount} users
                              </span>
                            </div>
                            <div className="space-y-1 text-sm">
                              <p className="text-gray-400">
                                <Globe className="w-3 h-3 inline mr-1" />
                                Domain: <span className="text-white">{connection.domain}</span>
                              </p>
                              <p className="text-gray-400">
                                <Key className="w-3 h-3 inline mr-1" />
                                Provider: <span className="text-white capitalize">{connection.provider}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <button className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors">
                            <Settings className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteConnection(connection.id)}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {connection.status === 'pending' && (
                        <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                          <p className="text-yellow-400 text-sm flex items-start gap-2">
                            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span>
                              Configuration pending. Configure your IdP with the provided SAML settings.
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 mb-2">No SSO connections configured</p>
                  <p className="text-gray-500 text-sm">
                    Add your first enterprise SSO connection to get started
                  </p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Supported Providers */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-6"
            >
              <h3 className="text-lg font-bold mb-4">Supported Providers</h3>
              
              <div className="space-y-3">
                {[
                  { name: 'Microsoft Azure AD', icon: '🔷', docs: 'https://docs.microsoft.com/azure/active-directory' },
                  { name: 'Okta', icon: '🔵', docs: 'https://developer.okta.com' },
                  { name: 'Google Workspace', icon: '🔴', docs: 'https://workspace.google.com' },
                  { name: 'OneLogin', icon: '🟢', docs: 'https://developers.onelogin.com' },
                  { name: 'PingIdentity', icon: '🟣', docs: 'https://docs.pingidentity.com' },
                  { name: 'Custom SAML 2.0', icon: '⚙️', docs: '#' }
                ].map((provider) => (
                  <div
                    key={provider.name}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{provider.icon}</span>
                      <span className="text-sm">{provider.name}</span>
                    </div>
                    <a
                      href={provider.docs}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <h4 className="font-semibold mb-2 text-sm">Enterprise Benefits</h4>
                <ul className="space-y-1 text-xs text-gray-400">
                  <li>• Centralized user management</li>
                  <li>• Automatic provisioning</li>
                  <li>• Enhanced security</li>
                  <li>• Compliance ready</li>
                  <li>• Reduced password fatigue</li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>

        {/* SAML Configuration Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
        >
          <h3 className="text-xl font-bold mb-4">SAML Configuration</h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Service Provider (SP) Settings</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">Entity ID</span>
                  <code className="text-xs bg-black/40 px-2 py-1 rounded">https://clerk.your-domain.com</code>
                </div>
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">ACS URL</span>
                  <code className="text-xs bg-black/40 px-2 py-1 rounded">/sso/saml/acs</code>
                </div>
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">SLO URL</span>
                  <code className="text-xs bg-black/40 px-2 py-1 rounded">/sso/saml/slo</code>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3">Required Attributes</h4>
              <div className="space-y-2 text-sm">
                <div className="p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">Email</span> → <code className="text-xs">email</code>
                </div>
                <div className="p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">First Name</span> → <code className="text-xs">firstName</code>
                </div>
                <div className="p-3 bg-white/5 rounded-lg">
                  <span className="text-gray-400">Last Name</span> → <code className="text-xs">lastName</code>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Create Connection Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-md w-full"
          >
            <h3 className="text-xl font-bold mb-4">Create SSO Connection</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Connection Name</label>
                <input
                  type="text"
                  value={connectionName}
                  onChange={(e) => setConnectionName(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="e.g., Acme Corp Azure AD"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Provider</label>
                <select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                >
                  <option value="">Select a provider</option>
                  <option value="azure">Microsoft Azure AD</option>
                  <option value="okta">Okta</option>
                  <option value="google">Google Workspace</option>
                  <option value="onelogin">OneLogin</option>
                  <option value="ping">PingIdentity</option>
                  <option value="custom">Custom SAML 2.0</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Domain</label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="e.g., company.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">SAML Metadata (optional)</label>
                <textarea
                  value={metadata}
                  onChange={(e) => setMetadata(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-purple-500 transition-colors h-24 resize-none"
                  placeholder="Paste SAML metadata XML or URL"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="flex-1 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createConnection}
                disabled={loading}
                className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Connection'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}