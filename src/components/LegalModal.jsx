import React from 'react';
import { ShieldCheck, X } from 'lucide-react';

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Data We Collect',
        body: 'Vahana Whiteway Farmer Producer Company collects your name, verified mobile number, delivery address in Hyderabad, optional profile picture, optional email address (for receipts), and dairy subscription preferences solely to fulfill 5:30–7:00 AM doorstep deliveries.',
      },
      {
        heading: '2. Payments & Security',
        body: 'All online UPI and card transactions are processed securely through PCI-DSS compliant payment gateways (Razorpay). Vahana Whiteway never stores raw card numbers or UPI PINs.',
      },
      {
        heading: '3. Account Deletion & Data Rights',
        body: 'You may permanently delete your account and associated personal data at any time directly from Profile → Delete Account, or by emailing ask@vahanawhiteway.com. Mandatory statutory billing records are retained only as required by Indian tax law.',
      },
    ],
  },
  terms: {
    title: 'Terms of Use',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Morning Delivery Cutoff',
        body: 'Subscription edits, quantity adjustments, skips, and new orders placed before 10:00 PM IST take effect for the next morning’s 5:30 AM – 7:00 AM delivery slot.',
      },
      {
        heading: '2. Monthly & Annual Subscriptions',
        body: 'Monthly plans carry a 10% subscription discount; Annual Harvest plans carry an 18% discount with a 12-month price lock and automatic rollover of paused/vacation days.',
      },
      {
        heading: '3. Contact & Jurisdiction',
        body: 'Operated by Vahana Whiteway Farmer Producer Company Limited, Mysireddypally, Bommalaramaram, Nalgonda, Telangana – 508126. Support: +91 79976 33335 | ask@vahanawhiteway.com.',
      },
    ],
  },
  refund: {
    title: 'Refund & Quality Policy',
    updated: 'Effective December 2026',
    sections: [
      {
        heading: '1. Skipped Days & Vacation Mode',
        body: 'Days skipped before the 10:00 PM cutoff are never charged to your prepaid wallet. For prepaid Annual plans, paused days automatically extend your plan validity.',
      },
      {
        heading: '2. Quality & Replacement Guarantee',
        body: 'If any milk bottle, paneer pack, or ghee jar arrives damaged or fails quality expectations, report it within 6 hours via Support (+91 79976 33335) for an immediate wallet refund or next-morning replacement.',
      },
      {
        heading: '3. Unused Wallet Balance',
        body: 'Unused prepaid wallet balances (excluding promotional referral cashback) are refundable to the original UPI/bank source within 5–7 business days upon cancellation request.',
      },
    ],
  },
};

export default function LegalModal({ docKey, onClose }) {
  if (!docKey || !LEGAL_CONTENT[docKey]) return null;
  const doc = LEGAL_CONTENT[docKey];

  return (
    <div
      className="overlay-backdrop overlay-backdrop--modal"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="modal-sheet" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <div>
            <h3 id="legal-modal-title" style={{ fontSize: '1.2rem' }}>
              {doc.title}
            </h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
              Vahana Whiteway Farmer Producer Company • {doc.updated}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close legal document"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body" style={{ gap: 16 }}>
          {doc.sections.map((sec) => (
            <div key={sec.heading}>
              <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.92rem', fontWeight: 700, marginBottom: 4 }}>
                {sec.heading}
              </h4>
              <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                {sec.body}
              </p>
            </div>
          ))}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'var(--surface-sage)',
              color: 'var(--brand-forest)',
              fontSize: '0.8rem',
              fontWeight: 600,
            }}
          >
            <ShieldCheck size={16} />
            <span>FSSAI Compliant Dairy Collective • CIN: U46302TS2025PTC202891</span>
          </div>
        </div>
      </div>
    </div>
  );
}
