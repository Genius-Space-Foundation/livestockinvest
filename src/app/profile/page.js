'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import useStore from '@/store/useStore';
import api from '@/utils/api';
import { User, Mail, Phone, Shield, LogOut, KeyRound, Edit, Check, Lock, X, Loader2 } from 'lucide-react';
import styles from './profile.module.css';

export default function ProfilePage() {
  const router = useRouter();
  const { currentUser, logout, updateProfile, addToast } = useStore();

  // Navigation Guard
  useEffect(() => {
    if (!currentUser) {
      router.push('/login');
    }
  }, [currentUser, router]);

  // Tab State: 'details' or 'security'
  const [activeTab, setActiveTab] = useState('details');

  // Edit Mode State
  const [editMode, setEditMode] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Password Update State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  // Initialize input fields when currentUser is available or changes
  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    addToast('Logged out successfully!', 'info');
    router.push('/login');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await updateProfile({ fullName, email, phone, image });
    if (result.success) {
      addToast('Profile details updated successfully!', 'success');
      setEditMode(false);
    } else {
      addToast(result.error || 'Failed to update profile', 'error');
    }
    setLoading(false);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast('New passwords do not match!', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('New password must be at least 6 characters long.', 'error');
      return;
    }
    
    setPwLoading(true);
    try {
      await api.put('/auth/update-password', { currentPassword, newPassword });
      addToast('Security password updated successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      addToast(err.response?.data?.message || err.message || 'Failed to update password', 'error');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.header}>
            <h1 className={styles.title}>Your Profile</h1>
            <p className={styles.subtitle}>Manage your investor credentials and account security settings.</p>
          </header>

          <div className={styles.profileCard}>
            {/* Header Profile Section */}
            <div className={styles.profileInfo}>
              <div className={styles.avatar}>
                {currentUser.profileImage ? (
                  <img src={currentUser.profileImage} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                ) : (
                  <User size={42} />
                )}
              </div>
              <div className={styles.metaInfo}>
                <div className={styles.userName}>{currentUser.name}</div>
                <div className={styles.roleBadge}>{currentUser.role || 'User'}</div>
              </div>
            </div>

            {/* Tab Controls */}
            <div className={styles.tabsRow}>
              <button 
                className={`${styles.tabBtn} ${activeTab === 'details' ? styles.tabBtnActive : ''}`}
                onClick={() => {
                  setActiveTab('details');
                  setEditMode(false);
                }}
              >
                <User size={16} />
                <span>Profile Details</span>
              </button>
              <button 
                className={`${styles.tabBtn} ${activeTab === 'security' ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab('security')}
              >
                <KeyRound size={16} />
                <span>Security Settings</span>
              </button>
            </div>

            {/* Tab: Profile Details */}
            {activeTab === 'details' && (
              <div className={styles.formSection}>
                {!editMode ? (
                  /* Display View */
                  <div className={styles.detailsGrid}>
                    <div className={styles.detailCard}>
                      <span className={styles.detailLabel}>
                        <User size={16} /> Full Name
                      </span>
                      <span className={styles.detailValue}>{currentUser.name}</span>
                    </div>
                    <div className={styles.detailCard}>
                      <span className={styles.detailLabel}>
                        <Mail size={16} /> Email Address
                      </span>
                      <span className={styles.detailValue}>{currentUser.email}</span>
                    </div>
                    <div className={styles.detailCard}>
                      <span className={styles.detailLabel}>
                        <Phone size={16} /> Phone Number
                      </span>
                      <span className={styles.detailValue}>{currentUser.phone || 'Not provided'}</span>
                    </div>
                    <div className={styles.detailCard}>
                      <span className={styles.detailLabel}>
                        <Shield size={16} /> Portfolio Status
                      </span>
                      <span className={styles.detailValue} style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                        Active Investor
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Edit Form View */
                  <form onSubmit={handleSaveProfile} className={styles.formSection}>
                    <div className={styles.formGrid}>
                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Full Name</label>
                        <div className={styles.inputWrapper}>
                          <User className={styles.inputIcon} size={18} />
                          <input
                            type="text"
                            className={styles.inputField}
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Email Address</label>
                        <div className={styles.inputWrapper}>
                          <Mail className={styles.inputIcon} size={18} />
                          <input
                            type="email"
                            className={styles.inputField}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Phone Number</label>
                        <div className={styles.inputWrapper}>
                          <Phone className={styles.inputIcon} size={18} />
                          <input
                            type="tel"
                            className={styles.inputField}
                            placeholder="Not provided"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className={styles.inputGroup}>
                        <label className={styles.inputLabel}>Profile Image</label>
                        <div className={styles.inputWrapper}>
                          <User className={styles.inputIcon} size={18} />
                          <input
                            type="file"
                            className={styles.inputField}
                            accept="image/*"
                            style={{ padding: '0.5rem' }}
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setImage(e.target.files[0]);
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className={styles.btnActions}>
                      <button 
                        type="button" 
                        className="btn btn-secondary" 
                        onClick={() => setEditMode(false)}
                      >
                        <X size={16} />
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="btn btn-primary" 
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="spinner" size={16} />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Check size={16} />
                            Save Changes
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {/* Footer Controls for display mode */}
                {!editMode && (
                  <div className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => setEditMode(true)}>
                      <Edit size={16} />
                      <span>Edit Profile</span>
                    </button>
                    <button className={styles.logoutBtn} onClick={handleLogout}>
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Security Settings (Change Password) */}
            {activeTab === 'security' && (
              <form onSubmit={handleUpdatePassword} className={styles.formSection}>
                <div className={styles.formSection}>
                  <div className={styles.inputGroup}>
                    <label className={styles.inputLabel}>Current Password</label>
                    <div className={styles.inputWrapper}>
                      <Lock className={styles.inputIcon} size={18} />
                      <input
                        type="password"
                        className={styles.inputField}
                        placeholder="Enter current password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.formGrid}>
                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>New Password</label>
                      <div className={styles.inputWrapper}>
                        <Lock className={styles.inputIcon} size={18} />
                        <input
                          type="password"
                          className={styles.inputField}
                          placeholder="Min 6 characters"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                    </div>

                    <div className={styles.inputGroup}>
                      <label className={styles.inputLabel}>Confirm New Password</label>
                      <div className={styles.inputWrapper}>
                        <Lock className={styles.inputIcon} size={18} />
                        <input
                          type="password"
                          className={styles.inputField}
                          placeholder="Verify new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={styles.btnActions}>
                    <button 
                      type="submit" 
                      className="btn btn-primary" 
                      disabled={pwLoading}
                    >
                      {pwLoading ? (
                        <>
                          <Loader2 className="spinner" size={16} />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Check size={16} />
                          Update Password
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
