import React, { useState, useRef } from 'react';
import { useTracker } from '../context/TrackerContext';
import { 
  Lock, 
  Mail, 
  KeyRound, 
  Globe, 
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { isFirebaseSupported } from '../utils/firebase';

const AuthScreen = ({ initialRegisterMode = false, onBackToLanding }) => {
  const { login, register, mfaPending, verifyOTP } = useTracker();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(initialRegisterMode);

  const otpRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null)
  ];

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    let res;
    if (isRegisterMode) {
      res = await register(email, password);
    } else {
      res = await login(email, password);
    }
    if (res && !res.success) {
      setError(res.error);
    }
  };

  const handleSocialLogin = async (provider) => {
    setError('');
    const res = await login('', '', true);
    if (res && !res.success) {
      setError(res.error);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Focus next input box
    if (value && index < 5) {
      otpRefs[index + 1].current.focus();
    }

    // Attempt automatic verification if full
    const fullCode = newOtp.join('');
    if (fullCode.length === 6) {
      verifyCode(fullCode);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs[index - 1].current.focus();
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

  if (!isFirebaseSupported && !import.meta.env.DEV) {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ border: '1px solid var(--danger)', boxShadow: '0 0 20px rgba(239, 68, 68, 0.1)' }}>
          <div className="auth-header">
            <div className="auth-logo" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', color: 'var(--danger)' }}>
              <AlertCircle size={26} />
            </div>
            <h2 className="auth-title" style={{ color: 'var(--danger)' }}>Configuration Error</h2>
            <p className="auth-subtitle">
              Firebase Authentication credentials are not configured on this host. Please verify your hosting platform environment settings (e.g. Netlify/Cloudflare).
            </p>
          </div>
          <div style={{
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-tertiary)',
            padding: '16px',
            borderRadius: '6px',
            border: '1px solid var(--border-color)',
            lineHeight: '1.5',
            marginTop: '20px'
          }}>
            <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>How to fix (e.g. Netlify):</strong>
            1. Log in to your Netlify dashboard.<br />
            2. Go to Site configuration &gt; Environment variables.<br />
            3. Add your <strong style={{ color: 'var(--accent-primary)' }}>VITE_FIREBASE_...</strong> environment variables.<br />
            4. Go to Deploys &gt; Trigger deploy &gt; Deploy site.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ position: 'relative' }}>
        {onBackToLanding && (
          <button 
            type="button"
            onClick={onBackToLanding}
            style={{
              position: 'absolute',
              top: '16px',
              left: '20px',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.75rem',
              fontWeight: '600',
              padding: 0,
              zIndex: 10
            }}
          >
            ← Back to Home
          </button>
        )}
        <div className="auth-header" style={{ marginTop: onBackToLanding ? '16px' : '0' }}>
          <div className="auth-logo">
            {mfaPending ? <ShieldCheck size={26} /> : <Lock size={26} />}
          </div>
          <h2 className="auth-title">
            {mfaPending ? 'MFA Security' : isRegisterMode ? 'Create Account' : 'Welcome to WealthFlow'}
          </h2>
          <p className="auth-subtitle">
            {mfaPending 
              ? 'Enter the 6-digit OTP from your authenticator' 
              : isRegisterMode 
              ? 'Start tracking assets and building long-term wealth' 
              : 'Sign in to access your secure financial dashboard'}
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(248, 113, 113, 0.1)',
            border: '1px solid rgba(248, 113, 113, 0.2)',
            padding: '12px',
            borderRadius: '8px',
            color: 'var(--danger)',
            fontSize: '0.8rem',
            marginBottom: '20px'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {mfaPending ? (
          /* MFA Screen Code */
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
            
            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Authentication Hint: Enter passcode <strong style={{ color: 'var(--accent-primary)' }}>123456</strong> to bypass.
            </p>

            <button type="submit" className="btn btn-primary w-full">
              <span>Verify Security Key</span>
              <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          /* Standard Login/Register Screen */
          <div className="animate-fade-in">
            <button 
              type="button"
              onClick={() => handleSocialLogin('Google')} 
              className="btn btn-secondary w-full"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '10px', 
                padding: '12px',
                marginBottom: '24px'
              }}
            >
              <Globe size={18} style={{ color: '#ea4335' }} />
              <span>Continue with Google</span>
            </button>

            <div className="auth-separator">Or with credentials</div>

            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="name@wealthflow.io"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    style={{ paddingLeft: '38px' }}
                    placeholder="Enter account security key"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', fontSize: '0.8rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent-primary)' }} />
                  <span>Remember Session</span>
                </label>
                <span style={{ color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: '500' }}>Forgot password?</span>
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ padding: '12px 18px' }}>
                <span>{isRegisterMode ? 'Register Account' : 'Verify Credentials'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span>{isRegisterMode ? 'Already have an account? ' : 'First time managing wealth? '}</span>
              <span 
                onClick={() => setIsRegisterMode(!isRegisterMode)}
                style={{ color: 'var(--accent-primary)', fontWeight: '600', cursor: 'pointer' }}
              >
                {isRegisterMode ? 'Sign In' : 'Create Free Account'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;
