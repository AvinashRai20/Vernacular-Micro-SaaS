import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Lock, Mail, Key, Hash, AlertCircle, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // App state
  const [step, setStep] = useState(1); // 1 = request code, 2 = verify & reset
  const [simulatedCode, setSimulatedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Step 1: Request Code
  const handleRequestCode = async (e) => {
    e.preventDefault();
    if (!email) return setError('Email is required');
    
    setError('');
    setLoading(true);
    
    try {
      const res = await axios.post('/api/auth/forgot-password', { email });
      setSimulatedCode(res.data.resetCode);
      setSuccessMsg('A security code was generated (simulated below).');
      setStep(2);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Email not found or error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!code || !newPassword || !confirmPassword) {
      return setError('Please fill in all fields');
    }
    if (newPassword.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    if (newPassword !== confirmPassword) {
      return setError('Passwords do not match');
    }

    setError('');
    setLoading(true);

    try {
      await axios.post('/api/auth/reset-password', {
        email,
        code,
        newPassword
      });
      alert('Password changed successfully! You will be redirected to the login page.');
      navigate('/login');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Verification failed. Double check your code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      <Navbar />
      
      <main className="flex-grow flex items-center justify-center px-6 py-12 relative">
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-brand-secondary/5 rounded-full blur-3xl -z-10"></div>

        <div className="glass rounded-3xl p-8 w-full max-w-md border border-dark-border/40 shadow-2xl animate-slide-up">
          
          <div className="text-center flex flex-col items-center gap-3 mb-8">
            <div className="bg-brand-primary/10 p-3.5 rounded-2xl text-brand-primary">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-outfit font-extrabold text-2xl text-dark-text tracking-tight">
              Reset Password
            </h2>
            <p className="text-sm text-dark-muted">
              {step === 1 ? 'Enter email to receive security code' : 'Verify code and set password'}
            </p>
          </div>

          {error && (
            <div className="bg-brand-secondary/10 border border-brand-secondary/20 rounded-xl p-3.5 flex items-start gap-2.5 text-brand-secondary text-sm font-medium mb-6 animate-fade-in">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-brand-accent/10 border border-brand-accent/20 rounded-xl p-3.5 flex items-start gap-2.5 text-brand-accent text-sm font-medium mb-6 animate-fade-in">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* SIMULATED INBOX ALERT */}
          {step === 2 && simulatedCode && (
            <div className="bg-brand-warning/10 border border-brand-warning/20 text-brand-warning rounded-2xl p-4 mb-6 animate-fade-in text-center flex flex-col gap-1">
              <span className="text-xs uppercase font-extrabold tracking-wider">Simulated Email Inbox</span>
              <span className="text-2xl font-bold tracking-widest font-outfit">{simulatedCode}</span>
              <span className="text-[10px] text-brand-warning/80">Copy this code and paste it below.</span>
            </div>
          )}

          {step === 1 ? (
            /* Form Step 1 */
            <form onSubmit={handleRequestCode} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-dark-muted">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text placeholder:text-dark-muted"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-brand-primary text-white text-sm font-bold py-3.5 rounded-xl hover:bg-indigo-600 active:scale-95 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  'Send Security Code'
                )}
              </button>
            </form>
          ) : (
            /* Form Step 2 */
            <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
              
              {/* Code Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                  Security Code
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-dark-muted">
                    <Hash className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="123456"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text placeholder:text-dark-muted text-center tracking-widest font-outfit"
                    maxLength={6}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                  New Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-dark-muted">
                    <Key className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text placeholder:text-dark-muted"
                    required
                  />
                </div>
              </div>

              {/* Confirm Password Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-dark-muted">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-dark-muted">
                    <Key className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium glass-input text-dark-text placeholder:text-dark-muted"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-brand-primary text-white text-sm font-bold py-3.5 rounded-xl hover:bg-indigo-600 active:scale-95 transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  'Reset Password'
                )}
              </button>
            </form>
          )}

          <div className="text-center mt-6 text-sm text-dark-muted">
            Back to{' '}
            <Link to="/login" className="text-brand-primary hover:underline font-semibold">
              Sign In
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ForgotPassword;
