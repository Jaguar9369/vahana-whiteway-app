import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Clock,
  Layers,
  MapPin,
  Milk,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { LOCALITIES } from '../data/catalog';

function useCutoffCountdown() {
  const [timeLeft, setTimeLeft] = useState('04h 18m');

  useEffect(() => {
    const compute = () => {
      const now = new Date();
      const cutoff = new Date(now);
      cutoff.setHours(22, 0, 0, 0);
      if (now >= cutoff) {
        cutoff.setDate(cutoff.getDate() + 1);
      }
      const diffMs = cutoff - now;
      const hrs = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(`${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`);
    };
    compute();
    const timer = setInterval(compute, 30000);
    return () => clearInterval(timer);
  }, []);

  return timeLeft;
}

export default function Header({
  activeTab,
  onTabChange,
  locality,
  onLocalityChange,
  walletBalance,
  cartCount,
  activeSubCount,
  currentUser,
  onOpenAuth,
  onOpenCart,
}) {
  const [localityModalOpen, setLocalityModalOpen] = useState(false);
  const cutoffLeft = useCutoffCountdown();

  const navItems = [
    { id: 'shop', label: 'Shop', icon: Store },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays, badge: activeSubCount },
    { id: 'plans', label: 'Plans', icon: Layers },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
  ];

  const firstName = currentUser ? currentUser.name.split(' ')[0] : null;

  return (
    <>
      <div className="cutoff-bar" role="region" aria-label="Morning delivery schedule">
        <div className="cutoff-bar__inner">
          <div className="cutoff-bar__left">
            <span className="cutoff-bar__copy">
              <Clock size={14} aria-hidden="true" />
              <span>
                Order before <strong>10 PM</strong> for <strong>{locality.slot}</strong> delivery
              </span>
            </span>
            <span className="cutoff-bar__timer" aria-label={`Time left until cutoff: ${cutoffLeft}`}>
              {cutoffLeft} left
            </span>
          </div>
          <div className="cutoff-bar__right">
            <span>
              <ShieldCheck size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              45+ Daily Purity Tests
            </span>
            <span>Farmer-Owned • Nalgonda, Telangana</span>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header__inner">
          <div className="header-brand-group">
            <button
              type="button"
              id="brand-home-btn"
              className="brand-mark"
              onClick={() => onTabChange('shop')}
              aria-label="Vahana Whiteway Home"
            >
              <img
                src="./images/vahana-logo.png"
                alt="Vahana Whiteway — Farm to Family"
                className="vahana-logo-img"
              />
            </button>

            <button
              type="button"
              id="locality-selector-btn"
              className="locality-btn"
              onClick={() => setLocalityModalOpen(true)}
              aria-label={`Delivering to ${locality.name}. Change locality`}
            >
              <MapPin size={15} className="locality-btn__icon" aria-hidden="true" />
              <span className="locality-btn__text">{locality.name}</span>
              <ChevronDown size={14} aria-hidden="true" />
            </button>
          </div>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  id={`nav-desktop-${item.id}`}
                  type="button"
                  className={`desktop-nav__item ${activeTab === item.id ? 'is-active' : ''}`}
                  onClick={() => onTabChange(item.id)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
                </button>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              id="header-wallet-btn"
              className="wallet-chip"
              onClick={() => onTabChange('wallet')}
              aria-label={`Wallet balance ₹${walletBalance.toLocaleString('en-IN')}`}
            >
              <Wallet size={15} aria-hidden="true" />
              <span>₹{walletBalance.toLocaleString('en-IN')}</span>
            </button>

            <button
              type="button"
              id="header-auth-btn"
              className="account-chip"
              onClick={() => (currentUser ? onTabChange('profile') : onOpenAuth('login'))}
              aria-label={currentUser ? `Open ${currentUser.name}'s Profile` : 'Login or Sign Up'}
            >
              {currentUser ? (
                <>
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      className="account-chip__photo"
                    />
                  ) : (
                    <span className="account-chip__avatar" aria-hidden="true">
                      {firstName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span>{firstName}</span>
                </>
              ) : (
                <>
                  <User size={15} aria-hidden="true" />
                  <span>Login</span>
                </>
              )}
            </button>

            <button
              type="button"
              id="header-cart-btn"
              className="cart-trigger"
              onClick={onOpenCart}
              aria-label={`Open cart with ${cartCount} items`}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span className="cart-trigger__label">Cart</span>
              {cartCount > 0 && <span className="cart-trigger__count">{cartCount}</span>}
            </button>
          </div>
        </div>

        <button
          type="button"
          id="mobile-locality-selector-btn"
          className="mobile-locality-bar"
          onClick={() => setLocalityModalOpen(true)}
          aria-label={`Delivering to ${locality.name}. Tap to change delivery neighborhood`}
        >
          <span className="mobile-locality-bar__left">
            <MapPin size={14} color="var(--brand-forest)" aria-hidden="true" />
            <span>
              Delivering to <strong>{locality.name}</strong> • {locality.zone}
            </span>
          </span>
          <span className="mobile-locality-bar__change">Change</span>
        </button>
      </header>

      {/* Fixed Mobile & Tablet App Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              id={`nav-mobile-${item.id}`}
              type="button"
              className={`mobile-bottom-nav__btn ${activeTab === item.id ? 'is-active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              <Icon size={20} strokeWidth={activeTab === item.id ? 2.4 : 1.9} aria-hidden="true" />
              <span>{item.label}</span>
              {item.badge > 0 && <span className="mobile-bottom-nav__dot">{item.badge}</span>}
            </button>
          );
        })}
        <button
          id="nav-mobile-cart"
          type="button"
          className="mobile-bottom-nav__btn"
          onClick={onOpenCart}
        >
          <ShoppingBag size={20} strokeWidth={1.9} aria-hidden="true" />
          <span>Cart</span>
          {cartCount > 0 && <span className="mobile-bottom-nav__dot">{cartCount}</span>}
        </button>
      </nav>

      {/* Locality Picker Modal */}
      {localityModalOpen && (
        <div
          className="overlay-backdrop overlay-backdrop--modal"
          onClick={() => setLocalityModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="locality-modal-title"
        >
          <div className="modal-sheet" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="sheet-header">
              <div>
                <h3 id="locality-modal-title" style={{ fontSize: '1.25rem' }}>
                  Select Delivery Neighborhood
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                  Daily 7:00 AM doorstep cold-chain delivery across Hyderabad
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setLocalityModalOpen(false)}
                aria-label="Close neighborhood selector"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sheet-body" style={{ gap: 10 }}>
              {LOCALITIES.map((loc) => {
                const selected = loc.id === locality.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    className={`term-option ${selected ? 'is-selected' : ''}`}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                    onClick={() => {
                      onLocalityChange(loc);
                      setLocalityModalOpen(false);
                    }}
                  >
                    <div>
                      <span className="term-option__title">{loc.name}</span>
                      <div className="term-option__sub">
                        {loc.zone} • Morning slot {loc.slot}
                      </div>
                    </div>
                    {selected && <span className="status-pill status-pill--active">Selected</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
