'use client';

import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Camera, 
  Save, 
  Edit2,
  Shield,
  Globe,
  Loader2
} from 'lucide-react';
import useApi from '@/hooks/useApi';

export default function ProfilePage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const api = useApi();
  
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    phoneNumber: '',
    bio: '',
    website: '',
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
    } else if (user) {
      setProfileData({
        firstName: user.firstName || (user.unsafeMetadata?.firstName as string) || '',
        lastName: user.lastName || (user.unsafeMetadata?.lastName as string) || '',
        username: user.username || '',
        phoneNumber: user.phoneNumbers[0]?.phoneNumber || '',
        bio: (user.unsafeMetadata?.bio as string) || '',
        website: (user.unsafeMetadata?.website as string) || '',
      });
    }
  }, [isLoaded, user, router]);

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      
      // Update user profile via Clerk
      await user?.update({
        username: profileData.username,
        unsafeMetadata: {
          ...user.unsafeMetadata,
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          bio: profileData.bio,
          website: profileData.website,
        }
      });

      // Sync with backend if needed
      try {
        await api.users.update(user?.id!, {
          first_name: profileData.firstName,
          last_name: profileData.lastName,
          username: profileData.username,
          phone_number: profileData.phoneNumber,
          metadata: {
            bio: profileData.bio,
            website: profileData.website,
          }
        });
      } catch (error) {
        console.log('Backend sync failed, but profile updated in Clerk');
      }

      setEditing(false);
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      alert(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setUploadingAvatar(true);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload to Clerk
      await user?.setProfileImage({ file });

      // You could also upload to your backend here
      // const formData = new FormData();
      // formData.append('avatar', file);
      // await api.users.uploadAvatar(user?.id!, formData);

    } catch (error: any) {
      console.error('Failed to upload avatar:', error);
      alert(error.message || 'Failed to upload avatar');
      setAvatarPreview(null);
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const formatDate = (date: number | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-violet-900 to-pink-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600/50 to-pink-600/50 backdrop-blur-xl h-32"></div>
          
          <div className="relative px-8 pb-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-end -mt-16 gap-4">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-4 border-white/20 overflow-hidden bg-black/20 backdrop-blur-xl shadow-lg">
                  {uploadingAvatar ? (
                    <div className="w-full h-full flex items-center justify-center bg-white/10">
                      <Loader2 className="w-8 h-8 animate-spin text-white/60" />
                    </div>
                  ) : (
                    <img
                      src={avatarPreview || user?.imageUrl || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=random`}
                      alt={user?.fullName || 'Profile'}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                {editing && (
                  <label className="absolute bottom-0 right-0 bg-purple-600 text-white p-2 rounded-full cursor-pointer hover:bg-purple-700 transition-colors">
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                      disabled={uploadingAvatar}
                    />
                  </label>
                )}
              </div>

              {/* Name and Actions */}
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-bold text-white">
                  {user?.fullName || (user?.unsafeMetadata?.firstName || user?.unsafeMetadata?.lastName ? `${user?.unsafeMetadata?.firstName || ''} ${user?.unsafeMetadata?.lastName || ''}`.trim() : 'Your Profile')}
                </h1>
                <p className="text-gray-300 mt-1">@{user?.username || 'username'}</p>
              </div>

              <button
                onClick={() => editing ? handleSaveProfile() : setEditing(true)}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : editing ? (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Edit2 className="w-4 h-4" />
                    Edit Profile
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-purple-400" />
              Personal Information
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  First Name
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-white">{user?.firstName || (user?.unsafeMetadata?.firstName as string) || 'Not set'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Last Name
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-white">{user?.lastName || (user?.unsafeMetadata?.lastName as string) || 'Not set'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Username
                </label>
                {editing ? (
                  <input
                    type="text"
                    value={profileData.username}
                    onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-white">@{user?.username || 'Not set'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Bio
                </label>
                {editing ? (
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <p className="text-white">{profileData.bio || 'Not set'}</p>
                )}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Mail className="w-5 h-5 text-purple-400" />
              Contact Information
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Email Address
                </label>
                <p className="text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {user?.primaryEmailAddress?.emailAddress || 'Not set'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Phone Number
                </label>
                {editing ? (
                  <input
                    type="tel"
                    value={profileData.phoneNumber}
                    onChange={(e) => setProfileData({ ...profileData, phoneNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="+1 (555) 000-0000"
                  />
                ) : (
                  <p className="text-white flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {profileData.phoneNumber || 'Not set'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Website
                </label>
                {editing ? (
                  <input
                    type="url"
                    value={profileData.website}
                    onChange={(e) => setProfileData({ ...profileData, website: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="https://example.com"
                  />
                ) : (
                  <p className="text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-gray-400" />
                    {profileData.website || 'Not set'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-400" />
              Account Information
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  User ID
                </label>
                <p className="text-white font-mono text-sm">{user?.id}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Account Created
                </label>
                <p className="text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  {formatDate(user?.createdAt)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">
                  Last Sign In
                </label>
                <p className="text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  {formatDate(user?.lastSignInAt || undefined)}
                </p>
              </div>

              {user?.publicMetadata?.role && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Role
                  </label>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-500/20 text-purple-300">
                    {user.publicMetadata.role as string}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-400" />
              Security Settings
            </h2>
            
            <div className="space-y-4">
              <button
                onClick={() => router.push('/password-security')}
                className="w-full text-left px-4 py-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="font-medium text-white">Change Password</div>
                <div className="text-sm text-gray-400 mt-1">Update your password regularly for security</div>
              </button>

              <button
                onClick={() => router.push('/user-profile')}
                className="w-full text-left px-4 py-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="font-medium text-white">Two-Factor Authentication</div>
                <div className="text-sm text-gray-400 mt-1">Add an extra layer of security to your account</div>
              </button>

              <button
                onClick={() => router.push('/user-profile')}
                className="w-full text-left px-4 py-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="font-medium text-white">Active Sessions</div>
                <div className="text-sm text-gray-400 mt-1">Manage your active sessions and devices</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}