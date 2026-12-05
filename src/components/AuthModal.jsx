import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Gift,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { LOCALITIES } from '../data/catalog';

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function cleanPhone(raw) {
  return raw.replace(/\D/g, '').slice(0, 10);
}

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  currentUser,
  locality,
  walletBalance,
  activeSubCount,
  onClose,
  onAuthSuccess,
  onSignOut,
  registeredUsers,
  onRegisterUser,
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [authMethod, setAuthMethod] = useState('otp'); // 'otp' | 'password'

  // Form fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedLocalityId, setSelectedLocalityId] = useState(locality.id);
  const [referralCode, setReferralCode] = useState('');

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setOtpSent(false);
    setOtpInput('');
    setGeneratedOtp('');
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendSeconds]);

  if (!isOpen) return null;

  // Logged-in Account Profile Sheet
  if (currentUser) {
    return (
      <div
        className="overlay-backdrop overlay-backdrop--modal"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
      >
        <div className="modal-sheet" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
          <div className="sheet-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="user-avatar-lg" aria-hidden="true">
                {currentUser.name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <h3 id="account-modal-title" style={{ fontSize: '1.2rem' }}>
                  {currentUser.name}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  +91 {currentUser.phone} • Verified Account
                </p>
              </div>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close account modal"
            >
              <X size={18} />
            </button>
          </div>

          <div className="sheet-body">
            <div className="calc-summary" style={{ padding: 16 }}>
              <div className="calc-stat-line">
                <span>Delivery Neighborhood</span>
                <strong>{locality.name}</strong>
              </div>
              <div className="calc-stat-line">
                <span>Active Subscriptions</span>
                <strong>{activeSubCount}</strong>
              </div>
              <div className="calc-stat-line">
                <span>Wallet Balance</span>
                <strong style={{ color: 'var(--brand-forest)' }}>
                  ₹{walletBalance.toLocaleString('en-IN')}
                </strong>
              </div>
              <div className="calc-stat-line">
                <span>Sign-in Method</span>
                <strong>
                  {currentUser.lastAuthMethod === 'otp' ? 'Mobile OTP' : 'Mobile & Password'}
                </strong>
              </div>
            </div>

            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--ink-muted)',
                background: 'var(--surface-canvas)',
                border: '1px solid var(--border-subtle)',
                padding: '10px 12px',
                borderRadius: 12,
              }}
            >
              Local Test Mode: Account credentials and preferences are stored safely in your
              browser’s local storage.
            </div>
          </div>

          <div className="sheet-footer">
            <button
              type="button"
              id="signout-btn"
              className="btn btn--secondary btn--full"
              onClick={() => {
                onSignOut();
                onClose();
              }}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSendOtp = () => {
    setError('');
    const digits = cleanPhone(phone);
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (mode === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name before requesting an OTP.');
      return;
    }

    if (mode === 'login') {
      const exists = registeredUsers.find((u) => u.phone === digits);
      if (!exists) {
        setError(
          'No account found for this mobile number. Switch to Sign Up to create one, or try demo number 9876543210.'
        );
        return;
      }
    } else {
      const exists = registeredUsers.find((u) => u.phone === digits);
      if (exists) {
        setError('This mobile number is already registered. Please switch to Login.');
        return;
      }
    }

    const code = generateOtp();
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpInput('');
    setResendSeconds(30);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const digits = cleanPhone(phone);
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    // LOGIN FLOW
    if (mode === 'login') {
      const existing = registeredUsers.find((u) => u.phone === digits);
      if (!existing) {
        setError(
          'No account found with this mobile number. Please sign up first or use demo number 9876543210.'
        );
        return;
      }

      if (authMethod === 'otp') {
        if (!otpSent) {
          handleSendOtp();
          return;
        }
        if (otpInput.trim() !== generatedOtp) {
          setError('Incorrect OTP. Please enter the 6-digit code shown in the Local Demo SMS box.');
          return;
        }
        onAuthSuccess({ ...existing, lastAuthMethod: 'otp' }, { isNew: false });
        onClose();
        return;
      }

      // Login with Password
      if (!password) {
        setError('Please enter your password.');
        return;
      }
      if (!existing.passwordHash) {
        setError(
          'This account was created with OTP only. Please use Login with OTP.'
        );
        return;
      }
      if (existing.passwordHash !== btoa(password)) {
        setError('Incorrect password. Please try again or use Login with OTP.');
        return;
      }
      onAuthSuccess({ ...existing, lastAuthMethod: 'password' }, { isNew: false });
      onClose();
      return;
    }

    // SIGN UP FLOW
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const alreadyExists = registeredUsers.find((u) => u.phone === digits);
    if (alreadyExists) {
      setError('An account with this mobile number already exists. Please switch to Login.');
      return;
    }

    if (authMethod === 'otp') {
      if (!otpSent) {
        handleSendOtp();
        return;
      }
      if (otpInput.trim() !== generatedOtp) {
        setError('Invalid OTP. Please enter the 6-digit code from the Local Demo SMS box.');
        return;
      }
    } else {
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    const chosenLoc = LOCALITIES.find((l) => l.id === selectedLocalityId) || locality;
    const refBonus = referralCode.trim().toUpperCase() === 'VAHANA250' ? 250 : 0;

    const newUser = {
      id: `usr-${Date.now()}`,
      name: fullName.trim(),
      phone: digits,
      passwordHash: authMethod === 'password' ? btoa(password) : null,
      localityId: chosenLoc.id,
      createdAt: new Date().toISOString(),
      lastAuthMethod: authMethod,
    };

    onRegisterUser(newUser);
    onAuthSuccess(newUser, { isNew: true, locality: chosenLoc, referralBonus: refBonus });
    onClose();
  };

  return (
    <div
      className="overlay-backdrop overlay-backdrop--modal"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="modal-sheet" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src="./images/vahana-logo.png"
              alt="Vahana Whiteway"
              style={{ height: 42, width: 'auto', objectFit: 'contain', background: 'white', padding: '2px 6px', borderRadius: 10 }}
            />
            <div>
              <h3 id="auth-modal-title" style={{ fontSize: '1.2rem' }}>
                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                {mode === 'login'
                  ? 'Login via Mobile OTP or Password'
                  : 'Sign up with Mobile OTP or Password'}
              </p>
            </div>
          </div>
          <button
            type="button"
            id="close-auth-modal"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close login and sign-up modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="sheet-body" style={{ gap: 15 }}>
            {/* Top Mode Switch: Login vs Sign Up */}
            <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                id="auth-tab-login"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-mode-tab ${mode === 'login' ? 'is-active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setOtpSent(false);
                }}
              >
                Login
              </button>
              <button
                type="button"
                id="auth-tab-signup"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-mode-tab ${mode === 'signup' ? 'is-active' : ''}`}
                onClick={() => {
                  setMode('signup');
                  setError('');
                  setOtpSent(false);
                }}
              >
                Sign Up
              </button>
            </div>

            {/* Method Toggle: OTP vs Password */}
            <div className="form-field">
              <label>
                {mode === 'login' ? 'Choose Login Method' : 'Choose Verification Method'}
              </label>
              <div className="term-grid">
                <button
                  type="button"
                  id="method-otp-btn"
                  className={`term-option ${authMethod === 'otp' ? 'is-selected' : ''}`}
                  style={{ padding: '10px 12px' }}
                  onClick={() => {
                    setAuthMethod('otp');
                    setError('');
                    setOtpSent(false);
                  }}
                >
                  <span className="term-option__title" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.86rem' }}>
                    <Smartphone size={15} /> Mobile + OTP
                  </span>
                  <span className="term-option__sub">Fast 6-digit SMS code</span>
                </button>
                <button
                  type="button"
                  id="method-password-btn"
                  className={`term-option ${authMethod === 'password' ? 'is-selected' : ''}`}
                  style={{ padding: '10px 12px' }}
                  onClick={() => {
                    setAuthMethod('password');
                    setError('');
                    setOtpSent(false);
                  }}
                >
                  <span className="term-option__title" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.86rem' }}>
                    <KeyRound size={15} /> Mobile + Password
                  </span>
                  <span className="term-option__sub">Standard password access</span>
                </button>
              </div>
            </div>

            {/* Sign Up: Full Name */}
            {mode === 'signup' && (
              <div className="form-field">
                <label htmlFor="auth-fullname">Full Name</label>
                <div className="input-with-icon">
                  <User size={16} aria-hidden="true" />
                  <input
                    id="auth-fullname"
                    type="text"
                    className="text-input"
                    placeholder="e.g. Priya Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            {/* Mobile Number (+91) */}
            <div className="form-field">
              <label htmlFor="auth-phone">Mobile Number</label>
              <div className="phone-input-group">
                <span className="phone-prefix">
                  <Phone size={14} aria-hidden="true" /> +91
                </span>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className="text-input"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => {
                    setPhone(cleanPhone(e.target.value));
                    setOtpSent(false);
                  }}
                  autoComplete="tel-national"
                />
                {authMethod === 'otp' && (
                  <button
                    type="button"
                    id="send-otp-btn"
                    className="btn btn--secondary btn--sm"
                    disabled={resendSeconds > 0 && otpSent}
                    onClick={handleSendOtp}
                  >
                    {otpSent
                      ? resendSeconds > 0
                        ? `Resend (${resendSeconds}s)`
                        : 'Resend OTP'
                      : 'Send OTP'}
                  </button>
                )}
              </div>
            </div>

            {/* OTP Verification Box */}
            {authMethod === 'otp' && otpSent && (
              <>
                <div className="demo-otp-banner" role="status">
                  <CheckCircle2 size={16} aria-hidden="true" />
                  <div>
                    <strong>Local Demo SMS OTP: {generatedOtp}</strong>
                    <div style={{ fontSize: '0.74rem', opacity: 0.85 }}>
                      Sent to +91 {phone} (simulated locally — enter code below)
                    </div>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="auth-otp-input">Enter 6-Digit OTP</label>
                  <input
                    id="auth-otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="text-input"
                    style={{ letterSpacing: '0.28em', fontWeight: 700, textAlign: 'center', fontSize: '1.05rem' }}
                    placeholder="• • • • • •"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  />
                </div>
              </>
            )}

            {/* Password Fields */}
            {authMethod === 'password' && (
              <>
                <div className="form-field">
                  <label htmlFor="auth-password">Password</label>
                  <div className="input-with-icon">
                    <Lock size={16} aria-hidden="true" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      className="text-input"
                      style={{ paddingRight: 42 }}
                      placeholder={mode === 'signup' ? 'Create password (min 6 chars)' : 'Enter your password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    />
                    <button
                      type="button"
                      className="input-eye-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {mode === 'signup' && (
                  <div className="form-field">
                    <label htmlFor="auth-confirm-password">Confirm Password</label>
                    <div className="input-with-icon">
                      <Lock size={16} aria-hidden="true" />
                      <input
                        id="auth-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        className="text-input"
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Sign Up extras: Neighborhood + Optional Referral */}
            {mode === 'signup' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-field">
                  <label htmlFor="auth-locality">
                    <MapPin size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                    Neighborhood
                  </label>
                  <select
                    id="auth-locality"
                    className="text-input"
                    value={selectedLocalityId}
                    onChange={(e) => setSelectedLocalityId(e.target.value)}
                  >
                    {LOCALITIES.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="auth-referral">
                    <Gift size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                    Referral (Optional)
                  </label>
                  <input
                    id="auth-referral"
                    type="text"
                    className="text-input"
                    placeholder="Try VAHANA250"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Quick demo login helper */}
            {mode === 'login' && (
              <div className="demo-hint-box">
                <span>
                  Demo account: <strong>9876543210</strong> / <strong>Vahana@123</strong>
                </span>
                <button
                  type="button"
                  className="demo-fill-link"
                  onClick={() => {
                    setPhone('9876543210');
                    setPassword('Vahana@123');
                    setError('');
                  }}
                >
                  Auto-fill
                </button>
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}
          </div>

          <div className="sheet-footer">
            <button
              type="submit"
              id="auth-submit-btn"
              className="btn btn--primary btn--full"
            >
              <ShieldCheck size={17} aria-hidden="true" />
              <span>
                {mode === 'login'
                  ? authMethod === 'otp'
                    ? otpSent
                      ? 'Verify OTP & Login'
                      : 'Send Login OTP'
                    : 'Login with Password'
                  : authMethod === 'otp'
                  ? otpSent
                    ? 'Verify OTP & Create Account'
                    : 'Send Verification OTP'
                  : 'Create Account'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
