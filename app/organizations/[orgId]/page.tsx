'use client';

import { useState, useEffect } from 'react';
import { useUser, useOrganization, useOrganizationList } from '@clerk/nextjs';
import { useRouter, useParams } from 'next/navigation';
import { 
  Building, 
  Users, 
  Settings, 
  Mail,
  Calendar,
  Shield,
  Loader2,
  ArrowLeft,
  UserPlus,
  UserMinus,
  Crown,
  MoreVertical,
  Edit2,
  Trash2,
  Check,
  X,
  Copy,
  ExternalLink,
  Activity,
  Key,
  Bell
} from 'lucide-react';

interface Member {
  id: string;
  userId: string;
  role: string;
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    emailAddress?: string;
    imageUrl?: string;
    username?: string;
  };
  createdAt: number;
}

interface Invitation {
  id: string;
  emailAddress: string;
  role: string;
  status: string;
  createdAt: number;
}

export default function OrganizationDetailsPage() {
  const { user, isLoaded: userLoaded } = useUser();
  const { organization, membership, isLoaded: orgLoaded, memberships, invitations } = useOrganization();
  const { setActive } = useOrganizationList();
  const router = useRouter();
  const params = useParams();
  
  const [activeTab, setActiveTab] = useState<'members' | 'invitations' | 'settings' | 'activity'>('members');
  const [members, setMembers] = useState<Member[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('basic_member');
  const [editedName, setEditedName] = useState('');
  const [editedSlug, setEditedSlug] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isAdmin = membership?.role === 'admin';

  useEffect(() => {
    if (userLoaded && !user) {
      router.push('/sign-in');
    }
  }, [userLoaded, user, router]);

  useEffect(() => {
    if (orgLoaded && organization) {
      loadOrganizationData();
      setEditedName(organization.name);
      setEditedSlug(organization.slug || '');
    }
  }, [orgLoaded, organization]);

  const loadOrganizationData = async () => {
    try {
      setLoading(true);
      
      // Load members
      if (memberships) {
        const membersList = await memberships.data?.map(membership => ({
          id: membership.id,
          userId: membership.publicUserData.userId,
          role: membership.role,
          user: {
            id: membership.publicUserData.userId,
            firstName: membership.publicUserData.firstName,
            lastName: membership.publicUserData.lastName,
            emailAddress: membership.publicUserData.identifier,
            imageUrl: membership.publicUserData.imageUrl,
            username: membership.publicUserData.identifier
          },
          createdAt: membership.createdAt
        })) || [];
        setMembers(membersList);
      }

      // Load invitations
      if (invitations && isAdmin) {
        const invitesList = await invitations.data?.map(invite => ({
          id: invite.id,
          emailAddress: invite.emailAddress,
          role: invite.role,
          status: invite.status,
          createdAt: invite.createdAt
        })) || [];
        setPendingInvitations(invitesList);
      }
    } catch (error) {
      console.error('Failed to load organization data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteMember = async () => {
    if (!inviteEmail.trim() || !organization) {
      setError('Email is required');
      return;
    }

    try {
      setActionLoading(true);
      setError(null);
      
      await organization.inviteMember({
        emailAddress: inviteEmail,
        role: inviteRole
      });
      
      setSuccess('Invitation sent successfully!');
      setInviteEmail('');
      setInviteRole('basic_member');
      setShowInviteModal(false);
      
      // Reload invitations
      await loadOrganizationData();
    } catch (error: any) {
      setError(error.message || 'Failed to send invitation');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!organization || !confirm('Are you sure you want to remove this member?')) return;

    try {
      setActionLoading(true);
      await organization.removeMember(userId);
      setSuccess('Member removed successfully');
      await loadOrganizationData();
    } catch (error: any) {
      setError(error.message || 'Failed to remove member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateMemberRole = async (userId: string, newRole: string) => {
    if (!organization) return;

    try {
      setActionLoading(true);
      await organization.updateMember(userId, { role: newRole });
      setSuccess('Role updated successfully');
      await loadOrganizationData();
    } catch (error: any) {
      setError(error.message || 'Failed to update role');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    if (!organization || !confirm('Are you sure you want to revoke this invitation?')) return;

    try {
      setActionLoading(true);
      await organization.revokeInvitation(invitationId);
      setSuccess('Invitation revoked');
      await loadOrganizationData();
    } catch (error: any) {
      setError(error.message || 'Failed to revoke invitation');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateOrganization = async () => {
    if (!organization || !editedName.trim()) return;

    try {
      setActionLoading(true);
      setError(null);
      
      await organization.update({
        name: editedName,
        slug: editedSlug
      });
      
      setSuccess('Organization updated successfully!');
      setShowEditModal(false);
    } catch (error: any) {
      setError(error.message || 'Failed to update organization');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteOrganization = async () => {
    if (!organization) return;
    
    if (!confirm(`Are you sure you want to delete "${organization.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setActionLoading(true);
      await organization.destroy();
      router.push('/organizations');
    } catch (error: any) {
      setError(error.message || 'Failed to delete organization');
      setActionLoading(false);
    }
  };

  const copyOrgId = () => {
    if (organization) {
      navigator.clipboard.writeText(organization.id);
      setSuccess('Organization ID copied to clipboard');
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

  if (!organization) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-violet-900 to-pink-900">
        <div className="text-center">
          <Building className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-white mb-2">Organization Not Found</h2>
          <p className="text-gray-400 mb-6">This organization doesn't exist or you don't have access to it.</p>
          <button
            onClick={() => router.push('/organizations')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Organizations
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-violet-900 to-pink-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8">
          <button
            onClick={() => router.push('/organizations')}
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Organizations
          </button>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {organization.imageUrl ? (
                <img
                  src={organization.imageUrl}
                  alt={organization.name}
                  className="w-16 h-16 rounded-xl"
                />
              ) : (
                <div className="w-16 h-16 bg-purple-500/20 rounded-xl flex items-center justify-center">
                  <Building className="w-8 h-8 text-purple-400" />
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-white">{organization.name}</h1>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-sm text-gray-400 flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {organization.membersCount} members
                  </span>
                  <span className="text-sm text-gray-400 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Created {formatDate(organization.createdAt)}
                  </span>
                  {membership?.role && (
                    <span className="text-sm px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
                      {membership.role}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {isAdmin && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Invite Member
                </button>
                <button
                  onClick={() => setShowEditModal(true)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                  title="Organization Settings"
                >
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Success/Error Messages */}
          {success && (
            <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center justify-between">
              <span className="text-green-400">{success}</span>
              <button onClick={() => setSuccess(null)} className="text-green-400 hover:text-green-300">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center justify-between">
              <span className="text-red-400">{error}</span>
              <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-2 mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('members')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'members' 
                  ? 'bg-purple-600 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Users className="w-4 h-4" />
              Members
            </button>
            {isAdmin && (
              <>
                <button
                  onClick={() => setActiveTab('invitations')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'invitations' 
                      ? 'bg-purple-600 text-white' 
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  Invitations
                  {pendingInvitations.length > 0 && (
                    <span className="ml-1 px-2 py-0.5 bg-purple-500/20 text-purple-300 text-xs rounded-full">
                      {pendingInvitations.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    activeTab === 'settings' 
                      ? 'bg-purple-600 text-white' 
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </button>
              </>
            )}
            <button
              onClick={() => setActiveTab('activity')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'activity' 
                  ? 'bg-purple-600 text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <Activity className="w-4 h-4" />
              Activity
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
          {/* Members Tab */}
          {activeTab === 'members' && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-6">Organization Members</h2>
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white/5 border border-white/10 rounded-lg p-4 animate-pulse">
                      <div className="h-5 bg-white/10 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-white/10 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : members.length === 0 ? (
                <p className="text-gray-400">No members found</p>
              ) : (
                <div className="space-y-4">
                  {members.map((member) => (
                    <div key={member.id} className="bg-white/5 border border-white/10 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {member.user.imageUrl ? (
                            <img
                              src={member.user.imageUrl}
                              alt={member.user.firstName || 'Member'}
                              className="w-10 h-10 rounded-full"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5 text-purple-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-white">
                              {member.user.firstName} {member.user.lastName}
                            </p>
                            <p className="text-sm text-gray-400">{member.user.emailAddress}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {member.role === 'admin' && (
                            <Crown className="w-4 h-4 text-yellow-500" title="Admin" />
                          )}
                          <span className="text-sm px-2 py-1 bg-purple-500/20 text-purple-300 rounded">
                            {member.role}
                          </span>
                          {isAdmin && member.userId !== user?.id && (
                            <button
                              onClick={() => handleRemoveMember(member.userId)}
                              className="p-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                              title="Remove Member"
                            >
                              <UserMinus className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Invitations Tab */}
          {activeTab === 'invitations' && isAdmin && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-6">Pending Invitations</h2>
              {pendingInvitations.length === 0 ? (
                <p className="text-gray-400">No pending invitations</p>
              ) : (
                <div className="space-y-4">
                  {pendingInvitations.map((invitation) => (
                    <div key={invitation.id} className="bg-white/5 border border-white/10 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-white">{invitation.emailAddress}</p>
                          <p className="text-sm text-gray-400">
                            Invited {formatDate(invitation.createdAt)} • Role: {invitation.role}
                          </p>
                        </div>
                        <button
                          onClick={() => handleRevokeInvitation(invitation.id)}
                          className="text-red-400 hover:text-red-300 text-sm hover:underline"
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && isAdmin && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-white mb-6">Organization Settings</h2>
                
                <div className="space-y-4">
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Organization ID</label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 px-3 py-2 bg-black/30 border border-white/10 rounded text-sm text-gray-300">
                        {organization.id}
                      </code>
                      <button
                        onClick={copyOrgId}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                        title="Copy ID"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Organization Name</label>
                    <p className="text-white">{organization.name}</p>
                  </div>

                  {organization.slug && (
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                      <label className="block text-sm font-medium text-gray-400 mb-2">Organization Slug</label>
                      <p className="text-white">{organization.slug}</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowEditModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit Organization
                    </button>
                    <button
                      onClick={handleDeleteOrganization}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete Organization
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6">
                <h3 className="text-lg font-semibold text-white mb-4">Danger Zone</h3>
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  <p className="text-sm text-gray-300 mb-3">
                    Deleting this organization will remove all members and associated data. This action cannot be undone.
                  </p>
                  <button
                    onClick={handleDeleteOrganization}
                    disabled={actionLoading}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    Delete Organization Permanently
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-6">Recent Activity</h2>
              <div className="text-center py-12 text-gray-400">
                <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Activity tracking coming soon</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Invite Member</h2>
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setError(null);
                  setInviteEmail('');
                  setInviteRole('basic_member');
                }}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">{error}</p>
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
                  <option value="basic_member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setError(null);
                  setInviteEmail('');
                  setInviteRole('basic_member');
                }}
                className="flex-1 px-4 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleInviteMember}
                disabled={actionLoading || !inviteEmail.trim()}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {actionLoading ? (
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

      {/* Edit Organization Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Edit Organization</h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setError(null);
                  setEditedName(organization.name);
                  setEditedSlug(organization.slug || '');
                }}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Organization Name *
                </label>
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Organization Slug
                </label>
                <input
                  type="text"
                  value={editedSlug}
                  onChange={(e) => setEditedSlug(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setError(null);
                  setEditedName(organization.name);
                  setEditedSlug(organization.slug || '');
                }}
                className="flex-1 px-4 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateOrganization}
                disabled={actionLoading || !editedName.trim()}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {actionLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    Update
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