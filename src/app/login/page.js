'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import useStore from '@/store/useStore';
import api from '@/utils/api';
import { Shield, Lock, Eye, EyeOff, LogIn, Mail, ExternalLink, Loader2, X, KeyRound } from 'lucide-react';
import styles from './auth.module.css';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Remember Me & Forgot Password State
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [resetStep, setResetStep] = useState(1); // 1 = Request, 2 = Reset
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const { login, addToast } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  // Load remembered email on page load
  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const result = await login(email, password);
    if (result.success) {
      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
      addToast('Welcome back!', 'success');
      router.push(redirectUrl);
    } else {
      setError(result.error || 'Invalid credentials. Please try again.');
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      
      // Deliver the code via browser alert and toast
      alert(`🔒 Password Recovery Code Generated!\n\nYour 6-Digit Code is: ${res.token}\n\nPlease enter this code on the next screen to verify your identity.`);
      addToast(`Recovery code generated! Code: ${res.token}`, 'success');
      
      setResetToken(''); // Leave empty so they must enter the code to confirm
      setResetStep(2);
    } catch (err) {
      addToast(err.response?.data?.message || err.message || 'Failed to request code', 'error');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyTokenSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      await api.post('/auth/verify-reset-token', { token: resetToken });
      addToast('Recovery code confirmed! Please create your new security password.', 'success');
      setResetStep(3);
    } catch (err) {
      addToast(err.response?.data?.message || err.message || 'Invalid or expired recovery code', 'error');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      await api.post('/auth/reset-password', { token: resetToken, password: newPassword });
      addToast('Password reset successfully! You can now sign in.', 'success');
      setShowForgotModal(false);
      setResetStep(1);
      setForgotEmail('');
      setResetToken('');
      setNewPassword('');
    } catch (err) {
      addToast(err.response?.data?.message || err.message || 'Failed to update password', 'error');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      {/* Right Pane: Authentication */}
      <section className={styles.formPane}>
        <div className={styles.formWrap}>
          <header className={styles.header}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
              <img src="/images/logo1.png" alt="LiveStockInvest Logo" style={{ width: '160px', height: 'auto' }} />
            </div>
            <div className={styles.badge}>
              <LogIn size={12} />
              Secure Investor Portal
            </div>
            <h2 className={styles.title}>Welcome back</h2>
            <p className={styles.subtitle}>Sign in to manage your livestock investments.</p>
          </header>

          <form onSubmit={handleSubmit} className={styles.form}>
            {error && (
              <div className={styles.error}>
                <Shield size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel}>Email Address</label>
              <div className={styles.inputWrapper}>
                <Mail className={styles.inputIcon} size={18} />
                <input
                  type="email"
                  className={styles.inputField}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.inputLabel}>Security Password</label>
              <div className={styles.inputWrapper}>
                <Lock className={styles.inputIcon} size={18} />
                <input
                  type={showPw ? 'text' : 'password'}
                  className={styles.inputField}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className={styles.pwToggle}
                  onClick={() => setShowPw(!showPw)}
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password Options */}
            <div className={styles.rememberForgotRow}>
              <label className={styles.rememberMeLabel}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className={styles.rememberMeCheckbox}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                className={styles.forgotPwBtn}
                onClick={() => {
                  setForgotEmail(email); // Pre-populate if they typed their email already
                  setResetStep(1);
                  setShowForgotModal(true);
                }}
              >
                Forgot password?
              </button>
            </div>

            <button 
              type="submit" 
              className={styles.submitBtn} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className={styles.spinner} size={18} />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ExternalLink size={18} />
                </>
              )}
            </button>
          </form>

          <footer className={styles.footer}>
            <p className={styles.footerText}>
              Don&#39;t have an account? <Link href="/register" className={styles.footerAction}>Create your investor account</Link>
            </p>
          </footer>
        </div>
      </section>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Password Recovery</h3>
              <button 
                type="button" 
                className={styles.modalClose} 
                onClick={() => setShowForgotModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            {resetStep === 1 && (
              <form onSubmit={handleForgotSubmit} className={styles.modalBody}>
                <p className={styles.modalDescription}>
                  Enter your email address to generate a secure 6-digit recovery code and reset your security password.
                </p>
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>Registered Email Address</label>
                  <div className={styles.inputWrapper}>
                    <Mail className={styles.inputIcon} size={18} />
                    <input
                      type="email"
                      className={styles.inputField}
                      placeholder="you@example.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  className={styles.submitBtn} 
                  disabled={forgotLoading}
                >
                  {forgotLoading ? (
                    <>
                      <Loader2 className={styles.spinner} size={18} />
                      <span>Requesting code...</span>
                    </>
                  ) : (
                    <span>Request Recovery Code</span>
                  )}
                </button>
              </form>
            )}

            {resetStep === 2 && (
              <form onSubmit={handleVerifyTokenSubmit} className={styles.modalBody}>
                <p className={styles.modalDescription}>
                  Check your browser alert or toast notification for your 6-digit security code. Enter it below to confirm your identity.
                </p>
                
                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>6-Digit Recovery Code</label>
                  <div className={styles.inputWrapper}>
                    <KeyRound className={styles.inputIcon} size={18} />
                    <input
                      type="text"
                      className={styles.inputField}
                      placeholder="Enter 6-digit code"
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.modalActions}>
                  <button 
                    type="submit" 
                    className={styles.submitBtn} 
                    disabled={forgotLoading}
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className={styles.spinner} size={18} />
                        <span>Confirming code...</span>
                      </>
                    ) : (
                      <span>Confirm Recovery Code</span>
                    )}
                  </button>
                  <button 
                    type="button" 
                    className={styles.backBtn}
                    onClick={() => setResetStep(1)}
                  >
                    Back to Request
                  </button>
                </div>
              </form>
            )}

            {resetStep === 3 && (
              <form onSubmit={handleResetSubmit} className={styles.modalBody}>
                <p className={styles.modalDescription}>
                  Identity successfully verified! Choose a strong new password below to secure your account.
                </p>

                <div className={styles.inputGroup}>
                  <label className={styles.inputLabel}>New Security Password</label>
                  <div className={styles.inputWrapper}>
                    <Lock className={styles.inputIcon} size={18} />
                    <input
                      type="password"
                      className={styles.inputField}
                      placeholder="Minimum 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <div className={styles.modalActions}>
                  <button 
                    type="submit" 
                    className={styles.submitBtn} 
                    disabled={forgotLoading}
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className={styles.spinner} size={18} />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <span>Set New Password</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <p>Loading...</p>
        </div>
      }>
        <LoginForm />
      </Suspense>
    </>
  );
}

