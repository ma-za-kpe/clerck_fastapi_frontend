'use client';

import { useState, useEffect } from 'react';
import { useUser, useOrganizationList, useOrganization } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { 
  Building, 
  Plus, 
  Users, 
  Settings, 
  Trash2, 
  Mail,
  Calendar,
  Shield,
  ChevronRight,
  Loader2,
  X,
  Check,
  UserPlus
} from 'lucide-react';
import useApi from '@/hooks/useApi';

interface Organization {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  membersCount: number;
  createdAt: number;
  role?: string;
}

export default function OrganizationsPage() {
  const { user, isLoaded: userLoaded } = useUser();
  const { organizationList, isLoaded: orgLoaded, createOrganization, setActive } = useOrganizationList();
  const { organization: activeOrg } = useOrganization();
  const router = useRouter();
  const api = useApi();
  
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgSlug, setNewOrgSlug] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [createError, setCreateError] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);

  useEffect(() => {
    if (userLoaded && !user) {
      router.push('/sign-in');
    }
  }, [userLoaded, user, router]);

  useEffect(() => {
    if (orgLoaded) {
      loadOrganizations();
    }
  }, [orgLoaded, organizationList]);

  const loadOrganizations = () => {
    try {
      setLoading(true);
      
      // Debug logging
      console.log('Organization list loaded:', orgLoaded);
      console.log('Organization list:', organizationList);
      
      // Get organizations from Clerk - handle both empty and populated lists
      if (!organizationList || organizationList.length === 0) {
        setOrganizations([]);
        setLoading(false);
        return;
      }

      const orgs = organizationList.map(org => ({
        id: org.organization.id,
        name: org.organization.name,
        slug: org.organization.slug || org.organization.id,
        imageUrl: org.organization.imageUrl,
        membersCount: org.organization.membersCount || 1,
        createdAt: org.organization.createdAt,
        role: org.membership?.role
      }));
      
      console.log('Processed organizations:', orgs);
      setOrganizations(orgs);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load organizations:', error);
      setOrganizations([]);
      setLoading(false);
    }
  };

  const handleCreateOrganization = async () => {
    if (!newOrgName.trim()) {
      setCreateError('Organization name is required');
      return;
    }

    try {
      setCreateLoading(true);
      setCreateError(null);
      
      // Create organization via Clerk
      const org = await createOrganization({
        name: newOrgName,
        slug: newOrgSlug || newOrgName.toLowerCase().replace(/\s+/g, '-')
      });
      
      // Set as active organization
      await setActive({ organization: org });
      
      // Reset form and close modal
      setNewOrgName('');
      setNewOrgSlug('');
      setShowCreateModal(false);
      
      // Reload the page to refresh organization list
      window.location.reload();
    } catch (error: any) {
      setCreateError(error.message || 'Failed to create organization');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleInviteMember = async () => {
    if (!inviteEmail.trim() || !selectedOrg) {
      setInviteError('Email is required');
      return;
    }

    try {
      setInviteLoading(true);
      setInviteError(null);
      
      // Send invitation via API
      await api.organizations.inviteMember(selectedOrg.id, inviteEmail, inviteRole);
      
      // Reset form and close modal
      setInviteEmail('');
      setInviteRole('member');
      setShowInviteModal(false);
      setSelectedOrg(null);
    } catch (error: any) {
      setInviteError(error.message || 'Failed to send invitation');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleSwitchOrganization = async (org: Organization) => {
    try {
      const orgToSwitch = organizationList?.find(o => o.organization.id === org.id);
      if (orgToSwitch) {
        await setActive({ organization: orgToSwitch.organization });
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Failed to switch organization:', error);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!userLoaded || !orgLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-violet-900 to-pink-900">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-violet-900 to-pink-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <Building className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Organizations</h1>
                <p className="text-gray-400">Manage your organizations and teams</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Organization
            </button>
          </div>

          {/* Current Organization */}
          {activeOrg && (
            <div className="mb-6 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <p className="text-sm text-purple-300 mb-1">Current Organization</p>
              <p className="text-lg font-semibold text-white">{activeOrg.name}</p>
            </div>
          )}

          {/* Organizations List */}
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 animate-pulse">
                  <div className="h-6 bg-white/10 rounded w-1/3 mb-3"></div>
                  <div className="h-4 bg-white/10 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : organizations.length === 0 ? (
            <div className="text-center py-12">
              <Building className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Organizations</h3>
              <p className="text-gray-400 mb-6">You're not a member of any organizations yet.</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Create Your First Organization
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {organizations.map((org) => (
                <div
                  key={org.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors cursor-pointer"
                  onClick={(e) => {
                    // Only navigate if clicking on the card itself, not buttons
                    if ((e.target as HTMLElement).closest('button')) return;
                    router.push(`/organizations/${org.id}`);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      {org.imageUrl ? (
                        <img
                          src={org.imageUrl}
                          alt={org.name}
                          className="w-12 h-12 rounded-lg"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                          <Building className="w-6 h-6 text-purple-400" />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white hover:text-purple-300 transition-colors">
                          {org.name}
                        </h3>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-gray-400 flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {org.membersCount} {org.membersCount === 1 ? 'member' : 'members'}
                          </span>
                          <span className="text-sm text-gray-400 flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(org.createdAt)}
                          </span>
                          {org.role && (
                            <span className="text-sm px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
                              {org.role}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {org.role === 'admin' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrg(org);
                            setShowInviteModal(true);
                          }}
                          className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                          title="Invite Members"
                        >
                          <UserPlus className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/organizations/${org.id}`);
                        }}
                        className="p-2 text-purple-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Organization Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Create Organization</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setCreateError(null);
                  setNewOrgName('');
                  setNewOrgSlug('');
                }}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">{createError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Organization Name *
                </label>
                <input
                  type="text"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Acme Corporation"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Organization Slug (optional)
                </label>
                <input
                  type="text"
                  value={newOrgSlug}
                  onChange={(e) => setNewOrgSlug(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="acme-corp"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Leave blank to auto-generate from name
                </p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setCreateError(null);
                  setNewOrgName('');
                  setNewOrgSlug('');
                }}
                className="flex-1 px-4 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateOrganization}
                disabled={createLoading || !newOrgName.trim()}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {createLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Create
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {showInviteModal && selectedOrg && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Invite Member</h2>
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteError(null);
                  setInviteEmail('');
                  setInviteRole('member');
                  setSelectedOrg(null);
                }}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-gray-400 mb-4">
              Invite a new member to <span className="text-white font-medium">{selectedOrg.name}</span>
            </p>

            {inviteError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">{inviteError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="colleague@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteError(null);
                  setInviteEmail('');
                  setInviteRole('member');
                  setSelectedOrg(null);
                }}
                className="flex-1 px-4 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleInviteMember}
                disabled={inviteLoading || !inviteEmail.trim()}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {inviteLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5" />
                    Send Invite
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}