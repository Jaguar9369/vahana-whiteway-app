import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, Copy, Gift, RefreshCw, ShieldCheck } from 'lucide-react';

const RECHARGE_PACKS = [
  { amount: 500, bonus: 0, label: '+₹500', sub: 'Standard' },
  { amount: 1000, bonus: 50, label: '+₹1,000', sub: '+₹50 Bonus' },
  { amount: 2500, bonus: 175, label: '+₹2,500', sub: '+₹175 Bonus' },
  { amount: 5000, bonus: 450, label: '+₹5,000', sub: '+₹450 Bonus' },
];

export default function WalletView({
  walletBalance,
  autopayEnabled,
  transactions,
  onRecharge,
  onToggleAutopay,
  onCopyReferral,
}) {
  const [customAmount, setCustomAmount] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('VAHANA250').catch(() => {});
    }
    setCopied(true);
    onCopyReferral();
    setTimeout(() => setCopied(false), 2200);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const num = Number(customAmount);
    if (!Number.isFinite(num) || num < 100) return;
    onRecharge(num, 0);
    setCustomAmount('');
  };

  return (
    <section className="section-block" aria-labelledby="wallet-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <span className="eyebrow">Vahana Prepaid Wallet &amp; Autopay</span>
            <h1 id="wallet-heading" className="section-title">
              Hassle-free morning billing
            </h1>
          </div>
          <p className="section-subtitle">
            Recharge once or turn on UPI Autopay so your 7:00 AM milk, paneer, and ghee deliveries
            never pause unexpectedly.
          </p>
        </div>

        <div className="wallet-grid">
          <div>
            <div className="wallet-hero-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', opacity: 0.85, fontWeight: 600 }}>
                  AVAILABLE WALLET BALANCE
                </span>
                <span className="caption-pill" style={{ background: 'hsla(0,0%,100%,0.16)', color: 'white' }}>
                  <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  Instant UPI
                </span>
              </div>

              <div className="wallet-balance">₹{walletBalance.toLocaleString('en-IN')}</div>

              <div style={{ fontSize: '0.84rem', opacity: 0.88 }}>
                Estimated coverage:{' '}
                <strong>~{Math.max(1, Math.floor(walletBalance / 95))} morning deliveries</strong>
              </div>

              <div className="recharge-chips">
                {RECHARGE_PACKS.map((pack) => (
                  <button
                    key={pack.amount}
                    type="button"
                    id={`recharge-${pack.amount}`}
                    className="recharge-chip"
                    onClick={() => onRecharge(pack.amount, pack.bonus)}
                  >
                    {pack.label}
                    <small>{pack.sub}</small>
                  </button>
                ))}
              </div>

              <form onSubmit={handleCustomSubmit} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="number"
                  min={100}
                  max={50000}
                  placeholder="Enter custom amount (min ₹100)"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="text-input"
                  style={{
                    background: 'hsla(0,0%,100%,0.12)',
                    borderColor: 'hsla(0,0%,100%,0.25)',
                    color: 'white',
                  }}
                />
                <button type="submit" className="btn btn--amber btn--sm">
                  Add Money
                </button>
              </form>

              <div className="autopay-row">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <RefreshCw size={15} /> UPI Autopay (Recommended)
                  </div>
                  <div style={{ fontSize: '0.76rem', opacity: 0.82, marginTop: 2 }}>
                    Auto-top-up ₹1,000 whenever balance drops below ₹300
                  </div>
                </div>
                <button
                  type="button"
                  id="toggle-autopay-btn"
                  role="switch"
                  aria-checked={autopayEnabled}
                  className={`toggle-switch ${autopayEnabled ? 'is-on' : ''}`}
                  onClick={onToggleAutopay}
                  aria-label="Toggle UPI Autopay"
                />
              </div>
            </div>

            <div className="referral-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--brand-amber-deep)' }}>
                <Gift size={18} aria-hidden="true" />
                <strong style={{ fontSize: '0.95rem' }}>Refer a Neighbor, Earn ₹250 Cashback</strong>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                Share your code with neighbors in Tellapur, Kokapet, Kompally, or Narsingi. Both
                families receive ₹250 wallet credit on their first subscription!
              </p>
              <div className="referral-code-box">
                <span>VAHANA250</span>
                <button
                  type="button"
                  id="copy-referral-btn"
                  className="btn btn--primary btn--sm"
                  onClick={handleCopy}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Transaction Ledger */}
          <div className="panel-card">
            <h2 style={{ fontSize: '1.35rem' }}>Wallet Statement &amp; Deliveries</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
              Every morning delivery debit, recharge bonus, and skipped-day refund in real time.
            </p>

            <div className="tx-list">
              {transactions.map((tx) => (
                <div key={tx.id} className="tx-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        display: 'grid',
                        placeItems: 'center',
                        background:
                          tx.type === 'credit' ? 'var(--surface-sage)' : 'var(--surface-linen)',
                        color:
                          tx.type === 'credit' ? 'var(--brand-leaf)' : 'var(--ink-secondary)',
                      }}
                    >
                      {tx.type === 'credit' ? (
                        <ArrowDownLeft size={16} />
                      ) : (
                        <ArrowUpRight size={16} />
                      )}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{tx.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{tx.date}</div>
                    </div>
                  </div>
                  <div className={`tx-row__amount ${tx.type === 'credit' ? 'is-credit' : ''}`}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
