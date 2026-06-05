import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
import { User, ShieldAlert, Key, ArrowLeft, Camera, AlertCircle, CheckCircle } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  // States
  const [name, setName] = useState(user?.name || '');
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState('');
  
  // Password change states
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicFile(file);
      setProfilePicPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      return setError('Name cannot be empty');
    }

    // Password validation if they fill any password field
    const isChangingPassword = password || newPassword || confirmPassword;
    if (isChangingPassword) {
      if (!password || !newPassword || !confirmPassword) {
        return setError('All password fields are required to change your password');
      }
      if (newPassword.length < 6) {
        return setError('New password must be at least 6 characters');
      }
      if (newPassword !== confirmPassword) {
        return setError('New passwords do not match');
      }
    }

    setLoading(true);

    // Build FormData
    const formData = new FormData();
    formData.append('name', name);
    if (profilePicFile) {
      formData.append('profilePic', profilePicFile);
    }
    if (isChangingPassword) {
      formData.append('password', password);
      formData.append('newPassword', newPassword);
    }

    const result = await updateProfile(formData);
    setLoading(false);

    if (result.success) {
      setSuccess('Profile updated successfully!');
      // Clear password fields
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setProfilePicFile(null);
    } else {
      setError(result.message || 'Failed to update profile');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar />

      <main className="flex-grow max-w-3xl mx-auto w-full px-6 py-8 flex flex-col gap-6">
        
        {/* Header navigation */}
        <div className="flex items-center gap-3">
          <Link 
            to="/dashboard"
            className="p-2 rounded-xl bg-dark-card hover:bg-dark-border/40 text-dark-text border border-dark-border transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-outfit font-extrabold text-2xl text-dark-text tracking-tight flex items-center gap-2">
              <User className="w-6 h-6 text-brand-primary" />
              Profile Settings
            </h1>
            <p className="text-dark-muted text-xs">Update your credentials, avatar, and security passwords</p>
          </div>
        </div>

        {error && (
          <div className="bg-brand-secondary/10 border border-brand-secondary/20 rounded-xl p-3.5 flex items-start gap-2.5 text-brand-secondary text-sm font-medium">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="bg-brand-accent/10 border border-brand-accent/20 rounded-xl p-3.5 flex items-start gap-2.5 text-brand-accent text-sm font-medium">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 md:p-8 border border-dark-border/40 flex flex-col gap-8 shadow-2xl animate-fade-in">
          
          {/* Profile Picture Section */}
          <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-dark-border/40">
            <div className="relative group cursor-pointer">
              {profilePicPreview ? (
                <img 
                  src={profilePicPreview} 
                  alt="Preview" 
                  className="w-28 h-28 rounded-full object-cover border-4 border-brand-primary/50" 
                />
              ) : user?.profilePic ? (
                <img 
                  src={`/${user.profilePic}`} 
                  alt={user.name} 
                  className="w-28 h-28 rounded-full object-cover border-4 border-brand-primary/50"
                  onError={(e) => {
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`;
                  }}
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-extrabold text-4xl shadow-lg border-4 border-dark-border">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
              )}
              
              {/* Photo Input Trigger */}
              <label className="absolute bottom-0 right-0 bg-brand-primary text-white p-2 rounded-full border border-dark-bg cursor-pointer hover:bg-indigo-600 transition-all shadow-md active:scale-90">
                <Camera className="w-4 h-4" />
                <input 
                  type="file" 
                  onChange={handleFileChange} 
                  accept="image/png, image/jpeg, image/jpg" 
                  className="hidden" 
                />
              </label>
            </div>
            
            <div className="text-center md:text-left">
              <h3 className="font-outfit font-bold text-lg text-dark-text">Your Profile Photo</h3>
              <p className="text-xs text-dark-muted mt-1 max-w-sm">
                Upload a JPG or PNG image. Recommended square size. Max size 2MB.
              </p>
            </div>
          </div>

          {/* Account Details */}
          <div className="flex flex-col gap-5">
            <h3 className="font-outfit font-bold text-lg text-dark-text border-l-2 border-brand-primary pl-2.5">
              Account Information
            </h3>

            {/* Email (Read Only) */}
            <div className="flex flex-col gap-1.5 opacity-60">
              <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                Email Address (Cannot be changed)
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-3 rounded-xl text-sm font-semibold glass-input bg-slate-100/50 text-dark-muted cursor-not-allowed border-dark-border"
              />
            </div>

            {/* Name Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="w-full px-4 py-3 rounded-xl text-sm font-semibold glass-input text-dark-text"
                required
              />
            </div>
          </div>

          {/* Password Updates */}
          <div className="flex flex-col gap-5 pt-4 border-t border-dark-border/40">
            <h3 className="font-outfit font-bold text-lg text-dark-text border-l-2 border-brand-secondary pl-2.5 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-brand-secondary" />
              Security Settings
            </h3>
            <p className="text-xs text-dark-muted -mt-3">Leave fields blank if you do not want to change your password</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Current Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                  Current Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text"
                />
              </div>

              {/* New Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text"
                />
              </div>

              {/* Confirm New Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text"
                />
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-dark-border/40 pt-6 mt-2">
            <Link 
              to="/dashboard"
              className="px-5 py-3 rounded-xl text-sm font-semibold hover:bg-dark-card transition-all text-dark-text border border-transparent hover:border-dark-border"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="bg-brand-primary text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-indigo-600 active:scale-95 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>

        </form>

      </main>

      <Footer />
    </div>
  );
};

export default Profile;
