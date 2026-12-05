import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  Palette,
  Phone,
  Receipt,
  Save,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { LOCALITIES } from '../data/catalog';
import { APP_THEMES } from '../data/themes';
import { isNativePlatform, pickNativeProfilePhoto } from '../services/native';

function resizeAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ProfileView({
  currentUser,
  locality,
  walletBalance,
  activeSubCount,
  activeTheme,
  onThemeChange,
  onUpdateProfile,
  onOpenAuth,
  onSignOut,
  onDeleteAccount,
}) {
  const fileInputRef = useRef(null);

  const [name, setName] = useState(currentUser?.name || '');
  const [localityId, setLocalityId] = useState(currentUser?.localityId || locality.id);
  const [address, setAddress] = useState(
    currentUser?.address || `Flat 804, Tower B, My Home Villas, ${locality.name}, Hyderabad`
  );
  const [dropPref, setDropPref] = useState(currentUser?.dropPref || 'Leave in Insulated Bag');

  const [email, setEmail] = useState(currentUser?.email || '');
  const [emailVerified, setEmailVerified] = useState(Boolean(currentUser?.emailVerified));
  const [receiptDaily, setReceiptDaily] = useState(currentUser?.receiptPrefs?.daily ?? true);
  const [receiptInvoices, setReceiptInvoices] = useState(
    currentUser?.receiptPrefs?.invoices ?? true
  );
  const [receiptWallet, setReceiptWallet] = useState(currentUser?.receiptPrefs?.wallet ?? true);

  const [sampleReceiptOpen, setSampleReceiptOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Prompt login if visitor lands directly on Profile while logged out
  if (!currentUser) {
    return (
      <section className="section-block" aria-labelledby="profile-guest-heading">
        <div className="container" style={{ maxWidth: 560 }}>
          <div className="panel-card" style={{ textAlign: 'center', padding: '40px 24px' }}>
            <img
              src="./images/vahana-logo.png"
              alt="Vahana Whiteway Farm to Family"
              style={{ height: 68, margin: '0 auto 16px', objectFit: 'contain' }}
            />
            <h1 id="profile-guest-heading" style={{ fontSize: '1.6rem' }}>
              Sign in to view your Profile
            </h1>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem', marginTop: 8 }}>
              Log in with your mobile number (OTP or Password) to upload a profile picture, link
              your email for receipts, and customize your app color theme.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
              <button
                type="button"
                id="profile-login-btn"
                className="btn btn--primary"
                onClick={() => onOpenAuth('login')}
              >
                Login with Mobile
              </button>
              <button
                type="button"
                id="profile-signup-btn"
                className="btn btn--secondary"
                onClick={() => onOpenAuth('signup')}
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleTriggerPhotoUpload = async () => {
    if (isNativePlatform()) {
      const nativeDataUrl = await pickNativeProfilePhoto();
      if (nativeDataUrl) {
        onUpdateProfile({ avatarUrl: nativeDataUrl }, 'Profile picture updated!');
        return;
      }
    }
    fileInputRef.current?.click();
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      onUpdateProfile({ avatarUrl: dataUrl }, 'Profile picture updated!');
    } catch {
      onUpdateProfile({}, 'Could not read image file. Please try a JPG or PNG.');
    }
    e.target.value = '';
  };

  const handleSaveDetails = (e) => {
    e.preventDefault();
    const chosenLoc = LOCALITIES.find((l) => l.id === localityId) || locality;
    onUpdateProfile(
      {
        name: name.trim() || currentUser.name,
        localityId: chosenLoc.id,
        address: address.trim(),
        dropPref,
      },
      'Profile & delivery details saved!',
      chosenLoc
    );
  };

  const handleLinkEmail = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      onUpdateProfile({}, 'Please enter a valid email address.');
      return;
    }
    setEmailVerified(true);
    onUpdateProfile(
      {
        email: trimmed,
        emailVerified: true,
        receiptPrefs: {
          daily: receiptDaily,
          invoices: receiptInvoices,
          wallet: receiptWallet,
        },
      },
      `Email ${trimmed} linked & verified for digital receipts!`
    );
  };

  const handleToggleReceiptPref = (key, nextVal) => {
    const updated = {
      daily: key === 'daily' ? nextVal : receiptDaily,
      invoices: key === 'invoices' ? nextVal : receiptInvoices,
      wallet: key === 'wallet' ? nextVal : receiptWallet,
    };
    if (key === 'daily') setReceiptDaily(nextVal);
    if (key === 'invoices') setReceiptInvoices(nextVal);
    if (key === 'wallet') setReceiptWallet(nextVal);
    onUpdateProfile({ receiptPrefs: updated }, 'Email receipt preferences updated');
  };

  return (
    <section className="section-block" aria-labelledby="profile-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <span className="eyebrow">Member Profile &amp; Preferences</span>
            <h1 id="profile-heading" className="section-title">
              Your Vahana Whiteway Account
            </h1>
          </div>
          <button
            type="button"
            id="profile-signout-btn"
            className="btn btn--secondary btn--sm"
            onClick={onSignOut}
          >
            <LogOut size={15} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="profile-layout">
          {/* Left Column: Avatar Card + Personal Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Identity & Photo Upload Card */}
            <div className="panel-card">
              <div className="profile-hero-row">
                <div className="profile-avatar-wrap">
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      className="profile-avatar-img"
                    />
                  ) : (
                    <span className="profile-avatar-fallback" aria-hidden="true">
                      {currentUser.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <button
                    type="button"
                    id="upload-avatar-trigger"
                    className="avatar-cam-btn"
                    onClick={handleTriggerPhotoUpload}
                    aria-label="Upload profile picture"
                  >
                    <Camera size={15} />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handlePhotoUpload}
                  />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <h2 style={{ fontSize: '1.4rem' }}>{currentUser.name}</h2>
                    <span className="status-pill status-pill--active">
                      <ShieldCheck size={12} /> Mobile Verified
                    </span>
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                    <Phone size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                    +91 {currentUser.phone} • Signed in via{' '}
                    {currentUser.lastAuthMethod === 'otp' ? 'Mobile OTP' : 'Password'}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera size={14} />
                      <span>{currentUser.avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
                    </button>
                    {currentUser.avatarUrl && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => onUpdateProfile({ avatarUrl: null }, 'Profile photo removed')}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="profile-quick-stats">
                <div>
                  <div className="trust-stat__val">{activeSubCount}</div>
                  <div className="trust-stat__label">Active Plans</div>
                </div>
                <div>
                  <div className="trust-stat__val">₹{walletBalance.toLocaleString('en-IN')}</div>
                  <div className="trust-stat__label">Wallet Balance</div>
                </div>
                <div>
                  <div className="trust-stat__val">{locality.name}</div>
                  <div className="trust-stat__label">Delivery Hub</div>
                </div>
              </div>
            </div>

            {/* Editable Personal & Doorstep Details */}
            <form className="panel-card" onSubmit={handleSaveDetails}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <User size={18} color="var(--brand-forest)" />
                <h3 style={{ fontSize: '1.2rem' }}>Personal &amp; Delivery Details</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-field">
                  <label htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    type="text"
                    className="text-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: 12,
                  }}
                >
                  <div className="form-field">
                    <label htmlFor="prof-phone">Verified Mobile Number</label>
                    <input
                      id="prof-phone"
                      type="text"
                      className="text-input"
                      value={`+91 ${currentUser.phone}`}
                      disabled
                      style={{ opacity: 0.72 }}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="prof-loc">
                      <MapPin size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                      Delivery Hub
                    </label>
                    <select
                      id="prof-loc"
                      className="text-input"
                      value={localityId}
                      onChange={(e) => setLocalityId(e.target.value)}
                    >
                      {LOCALITIES.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} ({l.slot})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="prof-address">Full Doorstep Address</label>
                  <input
                    id="prof-address"
                    type="text"
                    className="text-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="prof-drop">Morning Drop Preference</label>
                  <select
                    id="prof-drop"
                    className="text-input"
                    value={dropPref}
                    onChange={(e) => setDropPref(e.target.value)}
                  >
                    <option value="Leave in Insulated Bag">Leave in Insulated Bag</option>
                    <option value="Ring Doorbell">Ring Doorbell</option>
                    <option value="Hand to Security Desk">Hand to Security Desk</option>
                  </select>
                </div>

                <button type="submit" id="save-profile-btn" className="btn btn--primary btn--sm">
                  <Save size={15} /> Save Profile Details
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Email Receipts Linking + Theme / Skin Selector */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Email Linking for Digital Receipts */}
            <div className="panel-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={18} color="var(--brand-forest)" />
                  <h3 style={{ fontSize: '1.2rem' }}>Email Linking &amp; Receipts</h3>
                </div>
                {emailVerified && email && (
                  <span className="status-pill status-pill--active">
                    <CheckCircle2 size={12} /> Linked
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginBottom: 14 }}>
                Link your email to automatically receive digital morning delivery receipts,
                Monthly/Annual subscription invoices, and wallet statements.
              </p>

              <form onSubmit={handleLinkEmail} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  id="prof-email-input"
                  type="email"
                  className="text-input"
                  style={{ flex: 1, minWidth: 200 }}
                  placeholder="Enter email (e.g. ananya@gmail.com)"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailVerified(false);
                  }}
                />
                <button type="submit" id="link-email-btn" className="btn btn--primary btn--sm">
                  {emailVerified ? 'Update Email' : 'Link & Verify'}
                </button>
              </form>

              <div className="receipt-toggle-list">
                <div className="receipt-toggle-row">
                  <div>
                    <strong>Daily Morning Delivery Receipts</strong>
                    <span>Emailed right after your 7:00 AM doorstep drop</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={receiptDaily}
                    className={`toggle-switch toggle-switch--surface ${receiptDaily ? 'is-on' : ''}`}
                    onClick={() => handleToggleReceiptPref('daily', !receiptDaily)}
                    aria-label="Toggle daily delivery receipts"
                  />
                </div>
                <div className="receipt-toggle-row">
                  <div>
                    <strong>Monthly &amp; Annual GST Invoices</strong>
                    <span>Consolidated subscription invoice summary</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={receiptInvoices}
                    className={`toggle-switch toggle-switch--surface ${receiptInvoices ? 'is-on' : ''}`}
                    onClick={() => handleToggleReceiptPref('invoices', !receiptInvoices)}
                    aria-label="Toggle monthly invoices"
                  />
                </div>
                <div className="receipt-toggle-row">
                  <div>
                    <strong>Wallet Recharges &amp; Skipped-Day Credits</strong>
                    <span>Instant email confirmation for every wallet transaction</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={receiptWallet}
                    className={`toggle-switch toggle-switch--surface ${receiptWallet ? 'is-on' : ''}`}
                    onClick={() => handleToggleReceiptPref('wallet', !receiptWallet)}
                    aria-label="Toggle wallet email alerts"
                  />
                </div>
              </div>

              <button
                type="button"
                id="preview-receipt-btn"
                className="btn btn--secondary btn--sm"
                style={{ marginTop: 14 }}
                onClick={() => setSampleReceiptOpen(true)}
              >
                <Receipt size={15} /> Preview Sample Email Receipt
              </button>
            </div>
          </div>
        </div>

        {/* Minimal Cosmetic Appearance Strip */}
        <div className="appearance-bar" aria-label="App theme">
          <span className="appearance-bar__label">
            <Palette size={15} aria-hidden="true" />
            <span>Theme</span>
          </span>
          <div className="appearance-pills" role="radiogroup" aria-label="Choose color palette">
            {APP_THEMES.map((theme) => {
              const selected = activeTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  id={`theme-option-${theme.id}`}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`appearance-pill ${selected ? 'is-selected' : ''}`}
                  onClick={() => onThemeChange(theme.id)}
                >
                  <span
                    className="appearance-dot"
                    style={{
                      background: `linear-gradient(135deg, ${theme.color} 62%, ${theme.accent} 62%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span>{theme.name}</span>
                  {selected && <Check size={13} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Apple Guideline 5.1.1(v) — Mandatory In-App Account Deletion */}
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            id="open-delete-account-btn"
            className="btn btn--ghost btn--sm"
            style={{ color: 'var(--brand-terracotta)', fontSize: '0.78rem' }}
            onClick={() => {
              setDeleteConfirmText('');
              setDeleteModalOpen(true);
            }}
          >
            <Trash2 size={14} aria-hidden="true" />
            <span>Delete Account Permanently</span>
          </button>
        </div>
      </div>

      {/* Permanent Account Deletion Modal */}
      {deleteModalOpen && (
        <div
          className="overlay-backdrop overlay-backdrop--modal"
          onClick={() => setDeleteModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <div className="modal-sheet" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <h3 id="delete-account-title" style={{ fontSize: '1.15rem', color: 'var(--brand-terracotta)' }}>
                Delete Account Permanently?
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDeleteModalOpen(false)}
                aria-label="Cancel account deletion"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sheet-body" style={{ gap: 14 }}>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                This permanently erases your Vahana Whiteway account (<strong>+91 {currentUser.phone}</strong>),
                delivery address, saved profile photo, email preferences, and active subscriptions.
                This action cannot be undone.
              </p>
              <div className="form-field">
                <label htmlFor="delete-confirm-input">Type DELETE to confirm</label>
                <input
                  id="delete-confirm-input"
                  type="text"
                  className="text-input"
                  placeholder="DELETE"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                />
              </div>
            </div>
            <div className="sheet-footer" style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                style={{ flex: 1 }}
                onClick={() => setDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-account-btn"
                className="btn btn--sm"
                style={{
                  flex: 1,
                  background: 'var(--brand-terracotta)',
                  color: 'white',
                  opacity: deleteConfirmText.trim().toUpperCase() === 'DELETE' ? 1 : 0.45,
                }}
                disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={() => {
                  setDeleteModalOpen(false);
                  onDeleteAccount();
                }}
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sample Email Receipt Preview Modal */}
      {sampleReceiptOpen && (
        <div
          className="overlay-backdrop overlay-backdrop--modal"
          onClick={() => setSampleReceiptOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sample-receipt-title"
        >
          <div className="modal-sheet" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <h3 id="sample-receipt-title" style={{ fontSize: '1.15rem' }}>
                Sample Digital Receipt
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSampleReceiptOpen(false)}
                aria-label="Close sample receipt"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sheet-body">
              <div style={{ textAlign: 'center', paddingBottom: 12, borderBottom: '1px solid var(--border-subtle)' }}>
                <img
                  src="./images/vahana-logo.png"
                  alt="Vahana Whiteway"
                  style={{ height: 54, margin: '0 auto 8px', objectFit: 'contain' }}
                />
                <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                  Sent to: <strong>{email || 'your-email@example.com'}</strong>
                </div>
              </div>
              <div className="calc-summary" style={{ padding: 16 }}>
                <div className="calc-stat-line">
                  <span>Receipt #</span>
                  <strong>VWW-RCPT-20261205</strong>
                </div>
                <div className="calc-stat-line">
                  <span>Customer</span>
                  <strong>{currentUser.name}</strong>
                </div>
                <div className="calc-stat-line">
                  <span>Farm Fresh Cow Milk (1 L × 1)</span>
                  <strong>₹72</strong>
                </div>
                <div className="calc-stat-line">
                  <span>Fresh Malai Paneer (200 g × 1)</span>
                  <strong>₹117</strong>
                </div>
                <div className="calc-stat-line">
                  <span>Morning Cold-Chain Delivery</span>
                  <strong style={{ color: 'var(--brand-leaf)' }}>FREE</strong>
                </div>
                <div className="calc-highlight" style={{ paddingTop: 10 }}>
                  <strong>Paid via Vahana Wallet</strong>
                  <strong style={{ color: 'var(--brand-forest)', fontSize: '1.2rem' }}>₹189</strong>
                </div>
              </div>
              <p style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
                Vahana Whiteway Farmer Producer Company • Batch #VWW-261205-CW (45/45 Purity Tests
                Passed)
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
