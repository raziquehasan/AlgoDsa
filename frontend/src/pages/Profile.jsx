import React, { useState, useEffect } from 'react';
import { 
  User, 
  Edit, 
  Save, 
  X, 
  Trophy, 
  Target, 
  Calendar,
  Code,
  TrendingUp,
  Award,
  Settings,
  Mail,
  MapPin,
  Link as LinkIcon
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatDate, getDifficultyColor, getTopicDisplayName } from '../lib/utils';
import axios from 'axios';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/users/profile');
      setProfileData(response.data.user);
      setFormData({
        firstName: response.data.user.profile?.firstName || '',
        lastName: response.data.user.profile?.lastName || '',
        bio: response.data.user.profile?.bio || '',
        location: response.data.user.profile?.location || '',
        website: response.data.user.profile?.website || '',
        preferredLanguage: response.data.user.profile?.preferredLanguage || 'javascript'
      });
    } catch (err) {
      console.error('Profile error:', err);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await axios.put('/users/profile', {
        profile: formData
      });
      
      setProfileData(response.data.user);
      updateUser(response.data.user);
      setEditing(false);
      toast.success('Profile updated successfully');
    } catch (err) {
      console.error('Update profile error:', err);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      firstName: profileData.profile?.firstName || '',
      lastName: profileData.profile?.lastName || '',
      bio: profileData.profile?.bio || '',
      location: profileData.profile?.location || '',
      website: profileData.profile?.website || '',
      preferredLanguage: profileData.profile?.preferredLanguage || 'javascript'
    });
    setEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">Failed to load profile</p>
          <Button onClick={fetchProfile}>Try Again</Button>
        </div>
      </div>
    );
  }

  const topicMastery = Object.entries(profileData.progress?.topicMastery || {})
    .map(([topic, mastery]) => ({ topic, mastery }))
    .sort((a, b) => b.mastery - a.mastery);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-lg border border-border p-6 mb-6">
              {/* Profile Header */}
              <div className="text-center mb-6">
                <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 text-primary-foreground text-3xl font-bold">
                  {profileData.username?.[0]?.toUpperCase()}
                </div>
                
                {editing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="First Name"
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Last Name"
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                      />
                    </div>
                    <textarea
                      placeholder="Bio"
                      value={formData.bio}
                      onChange={(e) => setFormData({...formData, bio: e.target.value})}
                      className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm resize-none"
                      rows="3"
                    />
                  </div>
                ) : (
                  <>
                    <h1 className="text-2xl font-bold text-card-foreground">
                      {profileData.profile?.firstName && profileData.profile?.lastName
                        ? `${profileData.profile.firstName} ${profileData.profile.lastName}`
                        : profileData.username
                      }
                    </h1>
                    <p className="text-muted-foreground">@{profileData.username}</p>
                    {profileData.profile?.bio && (
                      <p className="text-sm text-muted-foreground mt-2">
                        {profileData.profile.bio}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Profile Details */}
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <Mail className="w-4 h-4 mr-3 text-muted-foreground" />
                  <span className="text-card-foreground">{profileData.email}</span>
                </div>

                {editing ? (
                  <>
                    <div className="flex items-center text-sm">
                      <MapPin className="w-4 h-4 mr-3 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Location"
                        value={formData.location}
                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                        className="flex-1 px-2 py-1 border border-input bg-background rounded text-sm"
                      />
                    </div>
                    <div className="flex items-center text-sm">
                      <LinkIcon className="w-4 h-4 mr-3 text-muted-foreground" />
                      <input
                        type="url"
                        placeholder="Website"
                        value={formData.website}
                        onChange={(e) => setFormData({...formData, website: e.target.value})}
                        className="flex-1 px-2 py-1 border border-input bg-background rounded text-sm"
                      />
                    </div>
                    <div className="flex items-center text-sm">
                      <Code className="w-4 h-4 mr-3 text-muted-foreground" />
                      <select
                        value={formData.preferredLanguage}
                        onChange={(e) => setFormData({...formData, preferredLanguage: e.target.value})}
                        className="flex-1 px-2 py-1 border border-input bg-background rounded text-sm"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="java">Java</option>
                        <option value="cpp">C++</option>
                        <option value="c">C</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    {profileData.profile?.location && (
                      <div className="flex items-center text-sm">
                        <MapPin className="w-4 h-4 mr-3 text-muted-foreground" />
                        <span className="text-card-foreground">{profileData.profile.location}</span>
                      </div>
                    )}
                    {profileData.profile?.website && (
                      <div className="flex items-center text-sm">
                        <LinkIcon className="w-4 h-4 mr-3 text-muted-foreground" />
                        <a 
                          href={profileData.profile.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {profileData.profile.website}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center text-sm">
                      <Code className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span className="text-card-foreground capitalize">
                        {profileData.profile?.preferredLanguage || 'JavaScript'}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex items-center text-sm">
                  <Calendar className="w-4 h-4 mr-3 text-muted-foreground" />
                  <span className="text-card-foreground">
                    Joined {formatDate(profileData.createdAt)}
                  </span>
                </div>
              </div>

              {/* Edit Buttons */}
              <div className="mt-6 pt-6 border-t border-border">
                {editing ? (
                  <div className="flex space-x-2">
                    <Button 
                      onClick={handleSave} 
                      disabled={saving}
                      className="flex-1"
                      size="sm"
                    >
                      {saving ? (
                        <>
                          <LoadingSpinner size="sm" className="mr-2" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Save
                        </>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleCancel}
                      size="sm"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button 
                    onClick={() => setEditing(true)}
                    variant="outline"
                    className="w-full"
                    size="sm"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
              </div>
            </div>

            {/* Stats Card */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold text-card-foreground mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Statistics
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Trophy className="w-4 h-4 mr-2 text-green-500" />
                    <span className="text-sm text-muted-foreground">Problems Solved</span>
                  </div>
                  <span className="font-semibold text-card-foreground">
                    {profileData.stats?.solvedProblems || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Target className="w-4 h-4 mr-2 text-blue-500" />
                    <span className="text-sm text-muted-foreground">Accuracy Rate</span>
                  </div>
                  <span className="font-semibold text-card-foreground">
                    {profileData.stats?.accuracyRate || 0}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Award className="w-4 h-4 mr-2 text-purple-500" />
                    <span className="text-sm text-muted-foreground">XP Points</span>
                  </div>
                  <span className="font-semibold text-card-foreground">
                    {profileData.progress?.xpPoints?.toLocaleString() || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Settings className="w-4 h-4 mr-2 text-orange-500" />
                    <span className="text-sm text-muted-foreground">Level</span>
                  </div>
                  <span className="font-semibold text-card-foreground">
                    {profileData.progress?.level || 1}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Activity & Progress */}
          <div className="lg:col-span-2 space-y-6">
            {/* Topic Mastery */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">
                Topic Mastery
              </h2>
              
              {topicMastery.length > 0 ? (
                <div className="space-y-4">
                  {topicMastery.map(({ topic, mastery }) => (
                    <div key={topic} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-card-foreground">
                          {getTopicDisplayName(topic)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {mastery}%
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(mastery, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Code className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Start solving problems to see your topic mastery
                  </p>
                </div>
              )}
            </div>

            {/* Badges */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">
                Achievements
              </h2>
              
              {profileData.progress?.badges?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profileData.progress.badges.map((badge, index) => (
                    <div key={index} className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg">
                      <div className="text-3xl">{badge.icon}</div>
                      <div>
                        <h3 className="font-medium text-card-foreground">{badge.name}</h3>
                        <p className="text-sm text-muted-foreground">{badge.description}</p>
                        <p className="text-xs text-muted-foreground">
                          Earned {formatDate(badge.earnedAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Solve problems to earn your first badge!
                  </p>
                </div>
              )}
            </div>

            {/* Recent Problems */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold text-card-foreground mb-6">
                Recently Solved Problems
              </h2>
              
              {profileData.solvedProblems?.length > 0 ? (
                <div className="space-y-3">
                  {profileData.solvedProblems.slice(0, 5).map((solved) => (
                    <div key={solved._id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <h3 className="font-medium text-card-foreground">
                          {solved.problemId?.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Solved {formatDate(solved.solvedAt)} • {solved.language}
                        </p>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(solved.problemId?.difficulty)}`}>
                        {solved.problemId?.difficulty}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No problems solved yet. Start your coding journey!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
