import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Search } from 'lucide-react';
import {
  CATEGORIES,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_TRANSACTIONS,
  LOCALITIES,
  PRODUCTS,
} from './data/catalog';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ProductCard from './components/ProductCard';
import SubscriptionPlansSection from './components/SubscriptionPlansSection';
import LabReportSection from './components/LabReportSection';
import SubscriptionModal from './components/SubscriptionModal';
import CalendarView from './components/CalendarView';
import WalletView from './components/WalletView';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import ProfileView from './components/ProfileView';
import LegalModal from './components/LegalModal';
import { APP_THEMES } from './data/themes';
import { api, isBackendConfigured, setAuthToken } from './services/api';
import { syncNativeStatusBar, triggerHaptic } from './services/native';

const STORAGE_KEY = 'vahana_whiteway_state_v1';

const DEFAULT_DEMO_USERS = [
  {
    id: 'usr-demo-1',
    name: 'Ananya Reddy',
    phone: '9876543210',
    passwordHash: btoa('Vahana@123'),
    localityId: 'tellapur',
    address: 'Flat 804, Tower B, My Home Tridasa, Tellapur, Hyderabad',
    dropPref: 'Leave in Insulated Bag',
    email: 'ananya.reddy@example.com',
    emailVerified: true,
    receiptPrefs: { daily: true, invoices: true, wallet: true },
    avatarUrl: null,
    createdAt: '2026-11-01T08:00:00Z',
    lastAuthMethod: 'password',
  },
];

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadPersistedState(), []);

  const [activeTab, setActiveTab] = useState('shop');
  const [activeTheme, setActiveTheme] = useState(saved?.activeTheme || 'vahana-royal');
  const [locality, setLocality] = useState(saved?.locality || LOCALITIES[0]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [registeredUsers, setRegisteredUsers] = useState(
    saved?.registeredUsers || DEFAULT_DEMO_USERS
  );
  const [currentUser, setCurrentUser] = useState(saved?.currentUser || null);
  const [authModalState, setAuthModalState] = useState({ open: false, mode: 'login' });
  const [legalDoc, setLegalDoc] = useState(null);

  const [subscriptions, setSubscriptions] = useState(
    saved?.subscriptions || INITIAL_SUBSCRIPTIONS
  );
  const [skippedDates, setSkippedDates] = useState(saved?.skippedDates || []);
  const [dayOverrides, setDayOverrides] = useState(saved?.dayOverrides || {});
  const [vacationRange, setVacationRange] = useState(saved?.vacationRange || null);

  const [walletBalance, setWalletBalance] = useState(saved?.walletBalance ?? 1450);
  const [autopayEnabled, setAutopayEnabled] = useState(saved?.autopayEnabled ?? true);
  const [transactions, setTransactions] = useState(
    saved?.transactions || INITIAL_TRANSACTIONS
  );
  const [cartItems, setCartItems] = useState(saved?.cartItems || []);

  const [subModalState, setSubModalState] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const catalogRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    syncNativeStatusBar(activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeTheme,
          locality,
          registeredUsers,
          currentUser,
          subscriptions,
          skippedDates,
          dayOverrides,
          vacationRange,
          walletBalance,
          autopayEnabled,
          transactions,
          cartItems,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    activeTheme,
    locality,
    registeredUsers,
    currentUser,
    subscriptions,
    skippedDates,
    dayOverrides,
    vacationRange,
    walletBalance,
    autopayEnabled,
    transactions,
    cartItems,
  ]);

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  };

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((prod) => {
      const matchesCategory =
        selectedCategory === 'all' || prod.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q) ||
        prod.tag.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const activeSubCount = useMemo(
    () => subscriptions.filter((s) => s.status === 'active').length,
    [subscriptions]
  );

  const handleOpenSubscribe = (product, variant, term = 'annual', qty = 1) => {
    setSubModalState({ product, variant, term, qty });
  };

  const handleQuickSubscribeBundle = (milkProduct, term, dailyLitres) => {
    const preferredVariant =
      milkProduct.variants.find((v) => v.id === (dailyLitres === 0.5 ? '500ml' : '1l')) ||
      milkProduct.variants[0];
    const qty = dailyLitres >= 1 ? Math.round(dailyLitres) : 1;
    handleOpenSubscribe(milkProduct, preferredVariant, term, qty);
  };

  const handleBuyOnce = (product, variant) => {
    setCartItems((prev) => [
      ...prev,
      {
        cartId: `once-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'one-time',
        productId: product.id,
        productName: product.name,
        productImage: product.image,
        variantId: variant.id,
        variantLabel: variant.label,
        qty: 1,
        unitPrice: variant.price,
      },
    ]);
    showToast(`Added ${product.name} (${variant.label}) for tomorrow morning`);
  };

  const handleAddSubscriptionToCart = (subPayload) => {
    setCartItems((prev) => [
      ...prev,
      {
        ...subPayload,
        cartId: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      },
    ]);
    setSubModalState(null);
    setCartOpen(true);
    showToast(`${subPayload.termName} for ${subPayload.productName} added to basket`);
  };

  const handleRemoveCartItem = (cartId) => {
    setCartItems((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleCheckout = ({ paymentMethod, totalAmount }) => {
    const newSubs = cartItems
      .filter((item) => item.type === 'subscription')
      .map((item) => ({
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: item.productId,
        variantId: item.variantId,
        qty: item.qty,
        frequency: item.frequency,
        customDays: item.customDays,
        term: item.term,
        status: 'active',
        deliveryPref: item.deliveryPref,
        startDate: item.startDate,
        unitPrice: item.unitPrice,
        discountedPrice: item.discountedPrice,
      }));

    if (newSubs.length > 0) {
      setSubscriptions((prev) => [...newSubs, ...prev]);
    }

    const nowLabel = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    if (paymentMethod === 'wallet') {
      setWalletBalance((bal) => Math.max(0, bal - totalAmount));
    }

    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title: `Order Paid (${paymentMethod.toUpperCase()}) • ${cartItems.length} item${
          cartItems.length > 1 ? 's' : ''
        }`,
        date: nowLabel,
        amount: totalAmount,
        type: 'debit',
      },
      ...prev,
    ]);

    setCartItems([]);
    const orderId = `VWW${String(Date.now()).slice(-6)}`;
    showToast(`Order #${orderId} confirmed for ${locality.slot}!`);

    return {
      orderId,
      totalAmount,
      subscriptionsAdded: newSubs.length,
    };
  };

  const handleToggleSkipDate = (dateKey) => {
    setSkippedDates((prev) => {
      const exists = prev.includes(dateKey);
      if (exists) {
        showToast(`Restored morning delivery for ${dateKey}`);
        return prev.filter((d) => d !== dateKey);
      }
      showToast(`Skipped ${dateKey} — No charge & validity extended`);
      return [...prev, dateKey];
    });
  };

  const handleUpdateDayQty = (dateKey, subId, nextQty) => {
    setDayOverrides((prev) => ({
      ...prev,
      [`${dateKey}::${subId}`]: nextQty,
    }));
    showToast(`Updated delivery quantity to ${nextQty} for ${dateKey}`);
  };

  const handleSetVacationRange = (range) => {
    setVacationRange(range);
    if (range) {
      showToast(`Vacation pause active from ${range.start} to ${range.end}`);
    } else {
      showToast('Vacation pause cleared');
    }
  };

  const handleToggleSubStatus = (subId) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subId) return sub;
        const nextStatus = sub.status === 'active' ? 'paused' : 'active';
        showToast(nextStatus === 'paused' ? 'Subscription paused' : 'Subscription resumed');
        return { ...sub, status: nextStatus };
      })
    );
  };

  const handleUpgradeToAnnual = (subId) => {
    setSubscriptions((prev) =>
      prev.map((sub) => {
        if (sub.id !== subId) return sub;
        return {
          ...sub,
          term: 'annual',
          discountedPrice: Math.round(sub.unitPrice * 0.82),
        };
      })
    );
    showToast('Upgraded to Annual Harvest Plan — 18% off locked for 12 months!');
  };

  const handleRechargeWallet = (amount, bonus) => {
    const totalAdded = amount + bonus;
    setWalletBalance((bal) => bal + totalAdded);
    const nowLabel = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    setTransactions((prev) => [
      {
        id: `tx-${Date.now()}`,
        title:
          bonus > 0
            ? `UPI Wallet Recharge (Includes +₹${bonus} Bonus)`
            : 'UPI Wallet Recharge',
        date: nowLabel,
        amount: totalAdded,
        type: 'credit',
      },
      ...prev,
    ]);
    showToast(`₹${totalAdded.toLocaleString('en-IN')} added to your Vahana Wallet!`);
  };

  const scrollToCatalog = () => {
    setActiveTab('shop');
    setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const scrollToLab = () => {
    setActiveTab('shop');
    setTimeout(() => {
      document.getElementById('purity-lab-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleRegisterUser = (newUser) => {
    setRegisteredUsers((prev) => [...prev, newUser]);
  };

  const handleAuthSuccess = (user, meta = {}) => {
    setCurrentUser(user);
    if (meta.locality) {
      setLocality(meta.locality);
    }
    if (meta.referralBonus && meta.referralBonus > 0) {
      setWalletBalance((bal) => bal + meta.referralBonus);
      const nowLabel = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
      setTransactions((prev) => [
        {
          id: `tx-${Date.now()}`,
          title: 'Welcome Referral Cashback (VAHANA250)',
          date: nowLabel,
          amount: meta.referralBonus,
          type: 'credit',
        },
        ...prev,
      ]);
      showToast(`Welcome, ${user.name.split(' ')[0]}! +₹${meta.referralBonus} cashback credited!`);
    } else {
      showToast(
        meta.isNew
          ? `Account created! Welcome to Vahana Whiteway, ${user.name.split(' ')[0]}.`
          : `Signed in as ${user.name}`
      );
    }
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProfile = (patch, message, newLocality) => {
    if (currentUser && Object.keys(patch).length > 0) {
      const updatedUser = { ...currentUser, ...patch };
      setCurrentUser(updatedUser);
      setRegisteredUsers((prev) =>
        prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
      );
    }
    if (newLocality) {
      setLocality(newLocality);
    }
    if (message) {
      showToast(message);
    }
  };

  const handleThemeChange = (themeId) => {
    setActiveTheme(themeId);
    triggerHaptic('Light');
    const t = APP_THEMES.find((item) => item.id === themeId);
    if (t) {
      showToast(`Theme switched to ${t.name}`);
    }
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setActiveTab('shop');
    showToast('You have been signed out');
  };

  const handleDeleteAccount = async () => {
    if (isBackendConfigured()) {
      try {
        await api.deleteAccount();
      } catch {
        // fallback to local cleanup if backend unreachable
      }
    }
    if (currentUser) {
      setRegisteredUsers((prev) => prev.filter((u) => u.id !== currentUser.id));
    }
    setAuthToken(null);
    setCurrentUser(null);
    setActiveTab('shop');
    triggerHaptic('Medium');
    showToast('Your account and personal data have been permanently deleted.');
  };

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        locality={locality}
        onLocalityChange={(loc) => {
          setLocality(loc);
          showToast(`Delivery area set to ${loc.name} (${loc.slot})`);
        }}
        walletBalance={walletBalance}
        cartCount={cartItems.length}
        activeSubCount={activeSubCount}
        currentUser={currentUser}
        onOpenAuth={(mode = 'login') => setAuthModalState({ open: true, mode })}
        onOpenCart={() => setCartOpen(true)}
      />

      <main style={{ flex: 1 }}>
        {activeTab === 'shop' && (
          <>
            <HeroSection
              locality={locality}
              onExploreCatalog={scrollToCatalog}
              onViewPlans={() => {
                setActiveTab('plans');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onViewLab={scrollToLab}
            />

            {/* Marketplace Product Catalog */}
            <section
              ref={catalogRef}
              className="section-block"
              style={{ paddingTop: 12 }}
              aria-labelledby="catalog-heading"
            >
              <div className="container">
                <div className="section-header section-header--split">
                  <div>
                    <span className="eyebrow">Morning Farm Marketplace</span>
                    <h2 id="catalog-heading" className="section-title">
                      Subscribe or order fresh for tomorrow
                    </h2>
                  </div>
                  <p className="section-subtitle">
                    Select your preferred pack size. Choose <strong>Subscribe</strong> for Monthly
                    (10% off) or Annual (18% off) plans, or <strong>Buy Once</strong> to sample.
                  </p>
                </div>

                <div className="catalog-toolbar">
                  <div className="category-tabs" role="tablist" aria-label="Product categories">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        id={`cat-tab-${cat.id}`}
                        type="button"
                        role="tab"
                        aria-selected={selectedCategory === cat.id}
                        className={`category-tab ${selectedCategory === cat.id ? 'is-active' : ''}`}
                        onClick={() => setSelectedCategory(cat.id)}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="search-input-wrap">
                    <Search size={16} aria-hidden="true" />
                    <input
                      id="product-search-input"
                      type="search"
                      className="search-input"
                      placeholder="Search cow milk, A2, paneer, ghee…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search dairy products"
                    />
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
                    <h3 style={{ fontSize: '1.2rem' }}>No matching dairy essentials found</h3>
                    <p style={{ color: 'var(--ink-secondary)', marginTop: 6 }}>
                      Try clearing your search or switching back to All Essentials.
                    </p>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      style={{ marginTop: 14 }}
                      onClick={() => {
                        setSelectedCategory('all');
                        setSearchQuery('');
                      }}
                    >
                      Show All Products
                    </button>
                  </div>
                ) : (
                  <div className="product-grid">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onSubscribe={(p, v) => handleOpenSubscribe(p, v, 'annual', 1)}
                        onBuyOnce={handleBuyOnce}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            <SubscriptionPlansSection onQuickSubscribeBundle={handleQuickSubscribeBundle} />
            <LabReportSection />
          </>
        )}

        {activeTab === 'plans' && (
          <SubscriptionPlansSection onQuickSubscribeBundle={handleQuickSubscribeBundle} />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            subscriptions={subscriptions}
            skippedDates={skippedDates}
            dayOverrides={dayOverrides}
            vacationRange={vacationRange}
            onToggleSkipDate={handleToggleSkipDate}
            onUpdateDayQty={handleUpdateDayQty}
            onSetVacationRange={handleSetVacationRange}
            onToggleSubStatus={handleToggleSubStatus}
            onUpgradeToAnnual={handleUpgradeToAnnual}
            onBrowseShop={scrollToCatalog}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            walletBalance={walletBalance}
            autopayEnabled={autopayEnabled}
            transactions={transactions}
            onRecharge={handleRechargeWallet}
            onToggleAutopay={() => {
              setAutopayEnabled((v) => !v);
              showToast(autopayEnabled ? 'UPI Autopay turned off' : 'UPI Autopay enabled');
            }}
            onCopyReferral={() => showToast('Referral code VAHANA250 copied!')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            locality={locality}
            walletBalance={walletBalance}
            activeSubCount={activeSubCount}
            activeTheme={activeTheme}
            onThemeChange={handleThemeChange}
            onUpdateProfile={handleUpdateProfile}
            onOpenAuth={(mode = 'login') => setAuthModalState({ open: true, mode })}
            onSignOut={handleSignOut}
            onDeleteAccount={handleDeleteAccount}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-logo-badge">
                <img
                  src="./images/vahana-logo.png"
                  alt="Vahana Whiteway — Farm to Family"
                  style={{ height: 48, width: 'auto', objectFit: 'contain' }}
                />
              </div>
              <p style={{ fontSize: '0.88rem', lineHeight: 1.65, maxWidth: 420 }}>
                Vahana Whiteway Farmer Producer Company bridges farmers and households directly
                with pure, lab-tested Cow Milk, Buffalo Milk, A2 Desi Gir Cow Milk, Fresh Malai
                Paneer, and traditional Bilona Ghee.
              </p>
            </div>

            <div>
              <h4>Delivery Hubs (Hyderabad)</h4>
              <ul className="footer-links">
                <li>Tellapur • 5:30 AM – 6:45 AM</li>
                <li>Kokapet &amp; Narsingi • 5:30 AM – 6:45 AM</li>
                <li>Kompally • 5:45 AM – 7:00 AM</li>
                <li>Gachibowli &amp; Jubilee Hills</li>
              </ul>
            </div>

            <div>
              <h4>Farmer Collective &amp; Support</h4>
              <ul className="footer-links">
                <li style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <MapPin size={15} style={{ marginTop: 3, flexShrink: 0 }} />
                  <span>
                    H No. 3-153/2, SY No 17, Mysireddypally, Bommalaramaram, Nalgonda, Telangana –
                    508126
                  </span>
                </li>
                <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Phone size={15} />
                  <a href="tel:+917997633335">+91 79976 33335</a>
                </li>
                <li style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Mail size={15} />
                  <a href="mailto:ask@vahanawhiteway.com">ask@vahanawhiteway.com</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Vahana Whiteway Farmer Producer Company</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <button type="button" onClick={() => setLegalDoc('privacy')} style={{ textDecoration: 'underline' }}>
                Privacy Policy
              </button>
              <button type="button" onClick={() => setLegalDoc('terms')} style={{ textDecoration: 'underline' }}>
                Terms of Use
              </button>
              <button type="button" onClick={() => setLegalDoc('refund')} style={{ textDecoration: 'underline' }}>
                Refund Policy
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Subscription Builder Modal */}
      {subModalState && (
        <SubscriptionModal
          product={subModalState.product}
          initialVariant={subModalState.variant}
          initialTerm={subModalState.term}
          initialQty={subModalState.qty}
          onClose={() => setSubModalState(null)}
          onAddSubscriptionToCart={handleAddSubscriptionToCart}
        />
      )}

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => {
          setCartOpen(false);
        }}
        cartItems={cartItems}
        locality={locality}
        walletBalance={walletBalance}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleCheckout}
      />

      {/* Login / Sign Up & Account Modal */}
      <AuthModal
        isOpen={authModalState.open}
        initialMode={authModalState.mode}
        currentUser={currentUser}
        locality={locality}
        walletBalance={walletBalance}
        activeSubCount={activeSubCount}
        registeredUsers={registeredUsers}
        onRegisterUser={handleRegisterUser}
        onAuthSuccess={handleAuthSuccess}
        onSignOut={handleSignOut}
        onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
      />

      {/* App Store / Play Store Compliance Legal Modal */}
      <LegalModal docKey={legalDoc} onClose={() => setLegalDoc(null)} />

      {/* Toast Micro-Feedback */}
      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={17} color="hsl(42, 85%, 64%)" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
