import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from '../context/TrackerContext';
import {
  Lock,
  Mail,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  User as UserIcon,
  ShieldAlert,
} from 'lucide-react';

const AuthScreen = ({ initialMode = 'login', initialRegisterMode = false, onBackToLanding }) => {
  const {
    login,
    adminLogin,
    register,
    mfaPending,
    verifyOTP,
    requestPasswordReset,
    completePasswordReset,
  } = useTracker();

  const navigate = useNavigate();

  const resolvedInitialMode = initialRegisterMode ? 'register' : initialMode;
  const [mode, setMode] = useState(resolvedInitialMode); // login | register | admin | forgot | reset
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const otpRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  useEffect(() => {
    setMode(resolvedInitialMode);
    setError('');
    setSuccessMsg('');
  }, [resolvedInitialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    if (nextMode === 'login') navigate('/login');
    if (nextMode === 'register') navigate('/register');
    if (nextMode === 'admin') navigate('/admin-login');
    if (nextMode === 'forgot') navigate('/forgot-password');
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Please enter your email address.');
        return;
      }
      setSubmitting(true);
      const res = await requestPasswordReset(email);
      setSubmitting(false);
      if (res.success) {
        setSuccessMsg(res.message);
        if (res.devResetToken) {
          setResetToken(res.devResetToken);
        }
        setMode('reset');
      } else {
        setError(res.error);
      }
      return;
    }

    if (mode === 'reset') {
      if (!resetToken.trim()) {
        setError('Please enter your password reset token.');
        return;
      }
      if (password.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      const res = await completePasswordReset(resetToken, password);
      setSubmitting(false);
      if (res.success) {
        setSuccessMsg(res.message);
        setPassword('');
        setConfirmPassword('');
        setResetToken('');
        setMode('login');
      } else {
        setError(res.error);
      }
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Full name is required.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      const res = await register(email, password, { name });
      setSubmitting(false);
      if (!res.success) {
        setError(res.error);
      } else {
        navigate('/dashboard');
      }
      return;
    }

    if (mode === 'admin') {
      setSubmitting(true);
      const res = await adminLogin(email, password);
      setSubmitting(false);
      if (!res.success) {
        setError(res.error);
      } else {
        navigate('/admin');
      }
      return;
    }

    // Standard User Login
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.success) {
      setError(res.error);
    } else {
      navigate(res.user?.role === 'Admin' ? '/admin' : '/dashboard');
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    if (value && index < 5) {
      otpRefs[index + 1].current?.focus();
    }
    const fullCode = newOtp.join('');
    if (fullCode.length === 6) {
      verifyCode(fullCode);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  const verifyCode = (code) => {
    setError('');
    const res = verifyOTP(code);
    if (!res.success) {
      setError(res.error);
    }
  };

  const handleMfaSubmit = (e) => {
    e.preventDefault();
    verifyCode(otp.join(''));
  };

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ position: 'relative', maxWidth: '470px' }}>
        {onBackToLanding && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="auth-back-btn"
            style={{ padding: '4px 8px' }}
          >
            ← Back to Home
          </button>
        )}

        <div className="auth-header" style={{ marginTop: onBackToLanding ? '16px' : '0', marginBottom: '22px' }}>
          <div
            className="auth-logo"
            style={
              mode === 'admin'
                ? { background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }
                : undefined
            }
          >
            {mfaPending ? (
              <ShieldCheck size={26} />
            ) : mode === 'admin' ? (
              <ShieldAlert size={26} />
            ) : (
              <Lock size={26} />
            )}
          </div>
          <h2 className="auth-title">
            {mfaPending
              ? 'MFA Security'
              : mode === 'register'
              ? 'Create Account'
              : mode === 'admin'
              ? 'Admin Portal Login'
              : mode === 'forgot'
              ? 'Forgot Password'
              : mode === 'reset'
              ? 'Reset Password'
              : 'Welcome to WealthFlow'}
          </h2>
          <p className="auth-subtitle">
            {mfaPending
              ? 'Enter the 6-digit OTP from your authenticator'
              : mode === 'register'
              ? 'Create your secure MongoDB-backed wealth account'
              : mode === 'admin'
              ? 'Sign in with Administrator credentials to access system analytics'
              : mode === 'forgot'
              ? 'Request a password reset token for your account'
              : mode === 'reset'
              ? 'Enter your reset token and choose a new password'
              : 'Sign in with your email and password'}
          </p>
        </div>

        {/* Mode Switcher Tabs: User Login | Register | Admin Login */}
        {!mfaPending && (mode === 'login' || mode === 'register' || mode === 'admin') && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '6px',
              backgroundColor: 'var(--bg-primary)',
              padding: '4px',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              marginBottom: '20px',
            }}
          >
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`btn ${mode === 'login' ? 'btn-primary' : ''}`}
              style={{
                padding: '8px 6px',
                fontSize: '0.78rem',
                background: mode === 'login' ? undefined : 'transparent',
                color: mode === 'login' ? '#fff' : 'var(--text-secondary)',
              }}
            >
              User Login
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`btn ${mode === 'register' ? 'btn-primary' : ''}`}
              style={{
                padding: '8px 6px',
                fontSize: '0.78rem',
                background: mode === 'register' ? undefined : 'transparent',
                color: mode === 'register' ? '#fff' : 'var(--text-secondary)',
              }}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => switchMode('admin')}
              className={`btn ${mode === 'admin' ? 'btn-primary' : ''}`}
              style={{
                padding: '8px 6px',
                fontSize: '0.78rem',
                background:
                  mode === 'admin' ? 'linear-gradient(135deg, #f59e0b, #ef4444)' : 'transparent',
                color: mode === 'admin' ? '#fff' : 'var(--text-secondary)',
              }}
            >
              Admin Login
            </button>
          </div>
        )}

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(248, 113, 113, 0.1)',
              border: '1px solid rgba(248, 113, 113, 0.25)',
              padding: '12px',
              borderRadius: '8px',
              color: 'var(--danger)',
              fontSize: '0.8rem',
              marginBottom: '18px',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
              border: '1px solid rgba(34, 197, 94, 0.25)',
              padding: '12px',
              borderRadius: '8px',
              color: 'var(--success)',
              fontSize: '0.8rem',
              marginBottom: '18px',
            }}
          >
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        {mfaPending ? (
          <form onSubmit={handleMfaSubmit} className="animate-fade-in">
            <div className="otp-inputs">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={otpRefs[idx]}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="otp-box"
                  placeholder="-"
                  required
                />
              ))}
            </div>
            <button type="submit" className="btn btn-primary w-full">
              <span>Verify Security Key</span>
              <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <div className="animate-fade-in">
            <form onSubmit={handleAuthSubmit}>
              {mode === 'register' && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <UserIcon size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-input"
                      style={{ paddingLeft: '38px' }}
                      placeholder="Alex Mercer"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>
              )}

              {mode !== 'reset' && (
                <div className="form-group">
                  <label className="form-label">
                    {mode === 'admin' ? 'Admin Email' : 'Email Address'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="form-input"
                      style={{ paddingLeft: '38px' }}
                      placeholder="name@example.com"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>
              )}

              {mode === 'reset' && (
                <div className="form-group">
                  <label className="form-label">Password Reset Token</label>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="form-input"
                    placeholder="Paste reset token"
                    required
                    disabled={submitting}
                  />
                </div>
              )}

              {(mode === 'login' || mode === 'admin' || mode === 'register' || mode === 'reset') && (
                <div className="form-group">
                  <label className="form-label">
                    {mode === 'reset'
                      ? 'New Password'
                      : mode === 'admin'
                      ? 'Admin Password'
                      : 'Password'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-input"
                      style={{ paddingLeft: '38px', paddingRight: '42px' }}
                      placeholder="Enter your password"
                      required
                      disabled={submitting}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                      }}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {(mode === 'register' || mode === 'reset') && (
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <div style={{ position: 'relative' }}>
                    <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="form-input"
                      style={{ paddingLeft: '38px' }}
                      placeholder="Confirm your password"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>
              )}

              {(mode === 'login' || mode === 'admin') && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', fontSize: '0.8rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent-primary)' }} />
                    <span>Keep me signed in</span>
                  </label>
                  <span
                    onClick={() => switchMode('forgot')}
                    style={{ color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: '500' }}
                  >
                    Forgot password?
                  </span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-full"
                style={{
                  padding: '12px 18px',
                  ...(mode === 'admin'
                    ? { background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }
                    : {}),
                }}
                disabled={submitting}
              >
                <span>
                  {submitting
                    ? 'Verifying...'
                    : mode === 'register'
                    ? 'Create Account'
                    : mode === 'admin'
                    ? 'Sign In as Admin'
                    : mode === 'forgot'
                    ? 'Generate Reset Token'
                    : mode === 'reset'
                    ? 'Update Password'
                    : 'Sign In'}
                </span>
                <ArrowRight size={16} />
              </button>
            </form>

            {(mode === 'forgot' || mode === 'reset') && (
              <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.8rem' }}>
                <span
                  onClick={() => switchMode('login')}
                  style={{ color: 'var(--accent-primary)', fontWeight: '600', cursor: 'pointer' }}
                >
                  Back to Sign In
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;
