import React, { useMemo, useState } from 'react';
import { CalendarCheck, Check, Minus, Plus, X } from 'lucide-react';
import { FREQUENCY_OPTIONS, SUBSCRIPTION_TERMS } from '../data/catalog';

const WEEKDAYS = [
  { idx: 1, short: 'Mon' },
  { idx: 2, short: 'Tue' },
  { idx: 3, short: 'Wed' },
  { idx: 4, short: 'Thu' },
  { idx: 5, short: 'Fri' },
  { idx: 6, short: 'Sat' },
  { idx: 0, short: 'Sun' },
];

const DELIVERY_PREFS = [
  'Leave in Insulated Bag',
  'Ring Doorbell',
  'Hand to Security Desk',
];

function getTomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export default function SubscriptionModal({
  product,
  initialVariant,
  initialTerm = 'annual',
  initialQty = 1,
  onClose,
  onAddSubscriptionToCart,
}) {
  const [variantId, setVariantId] = useState(initialVariant?.id || product.variants[0].id);
  const [qty, setQty] = useState(initialQty);
  const [term, setTerm] = useState(initialTerm);
  const [frequency, setFrequency] = useState(product.defaultFrequency || 'daily');
  const [customDays, setCustomDays] = useState([1, 3, 5]);
  const [startDate, setStartDate] = useState(getTomorrowISO());
  const [deliveryPref, setDeliveryPref] = useState(DELIVERY_PREFS[0]);

  const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
  const termConfig = SUBSCRIPTION_TERMS[term];

  const pricing = useMemo(() => {
    const unitPrice = variant.price;
    const discountedUnit = Math.round(unitPrice * (1 - termConfig.discountRate));
    const perDeliveryTotal = discountedUnit * qty;

    let deliveriesPerMonth = 30;
    if (frequency === 'custom') {
      deliveriesPerMonth = Math.max(1, customDays.length) * 4;
    } else {
      const f = FREQUENCY_OPTIONS.find((opt) => opt.id === frequency);
      deliveriesPerMonth = f ? f.daysPerMonth : 30;
    }

    const totalDeliveries =
      term === 'annual' ? deliveriesPerMonth * 12 : deliveriesPerMonth;

    const mrpCycleTotal = unitPrice * qty * totalDeliveries;
    const planCycleTotal = perDeliveryTotal * totalDeliveries;
    const savingsTotal = mrpCycleTotal - planCycleTotal;

    return {
      unitPrice,
      discountedUnit,
      perDeliveryTotal,
      deliveriesPerMonth,
      totalDeliveries,
      planCycleTotal,
      savingsTotal,
    };
  }, [variant, qty, term, termConfig, frequency, customDays]);

  const toggleCustomDay = (dayIdx) => {
    setCustomDays((prev) => {
      if (prev.includes(dayIdx)) {
        return prev.length > 1 ? prev.filter((d) => d !== dayIdx) : prev;
      }
      return [...prev, dayIdx];
    });
  };

  const handleConfirm = () => {
    const freqObj = FREQUENCY_OPTIONS.find((f) => f.id === frequency);
    const activeDays = frequency === 'custom' ? customDays : freqObj?.days || [0, 1, 2, 3, 4, 5, 6];

    onAddSubscriptionToCart({
      type: 'subscription',
      productId: product.id,
      productName: product.name,
      productImage: product.image,
      variantId: variant.id,
      variantLabel: variant.label,
      qty,
      term,
      termName: termConfig.name,
      frequency,
      frequencyLabel: freqObj?.label || 'Daily',
      customDays: activeDays,
      startDate,
      deliveryPref,
      unitPrice: pricing.unitPrice,
      discountedPrice: pricing.discountedUnit,
      perDeliveryTotal: pricing.perDeliveryTotal,
      deliveriesPerMonth: pricing.deliveriesPerMonth,
      totalDeliveries: pricing.totalDeliveries,
      cycleTotal: pricing.planCycleTotal,
      savingsTotal: pricing.savingsTotal,
    });
  };

  return (
    <div
      className="overlay-backdrop overlay-backdrop--modal"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sub-modal-title"
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src={product.image}
              alt={product.name}
              style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover' }}
            />
            <div>
              <h3 id="sub-modal-title" style={{ fontSize: '1.2rem' }}>
                Subscribe to {product.name}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                Free 7:00 AM delivery • Pause or modify anytime
              </p>
            </div>
          </div>
          <button
            type="button"
            id="close-sub-modal"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close subscription configurator"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          {/* Subscription Tenure (Monthly vs Annual) */}
          <div className="form-field">
            <label>1. Choose Subscription Tenure</label>
            <div className="term-grid">
              {Object.values(SUBSCRIPTION_TERMS).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  id={`term-option-${t.id}`}
                  className={`term-option ${term === t.id ? 'is-selected' : ''}`}
                  onClick={() => setTerm(t.id)}
                >
                  <span className="term-option__badge">{t.badge}</span>
                  <span className="term-option__title">{t.name}</span>
                  <span className="term-option__sub">
                    ₹{Math.round(variant.price * (1 - t.discountRate))} / {variant.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Pack Size & Quantity */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, alignItems: 'end' }}>
            <div className="form-field">
              <label>2. Select Pack Size</label>
              <div className="variant-row">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={`variant-pill ${v.id === variantId ? 'is-selected' : ''}`}
                    onClick={() => setVariantId(v.id)}
                  >
                    {v.label} (₹{v.price})
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field">
              <label>Packs / Delivery</label>
              <div className="qty-stepper">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <Minus size={14} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Delivery Frequency */}
          <div className="form-field">
            <label>3. Delivery Schedule</label>
            <div className="chip-group">
              {FREQUENCY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`choice-chip ${frequency === opt.id ? 'is-active' : ''}`}
                  onClick={() => setFrequency(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {frequency === 'custom' && (
              <div className="weekday-picker" style={{ marginTop: 8 }}>
                {WEEKDAYS.map((day) => (
                  <button
                    key={day.idx}
                    type="button"
                    className={`weekday-btn ${customDays.includes(day.idx) ? 'is-selected' : ''}`}
                    onClick={() => toggleCustomDay(day.idx)}
                  >
                    {day.short}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Start Date & Doorstep Instruction */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
            <div className="form-field">
              <label htmlFor="sub-start-date">4. Start Date</label>
              <input
                id="sub-start-date"
                type="date"
                className="text-input"
                min={getTomorrowISO()}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="sub-delivery-pref">5. Morning Drop Preference</label>
              <select
                id="sub-delivery-pref"
                className="text-input"
                value={deliveryPref}
                onChange={(e) => setDeliveryPref(e.target.value)}
              >
                {DELIVERY_PREFS.map((pref) => (
                  <option key={pref} value={pref}>
                    {pref}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Billing Breakdown */}
          <div className="calc-summary" style={{ padding: 16 }}>
            <div className="calc-stat-line">
              <span>Per Delivery Rate ({qty} × {variant.label})</span>
              <strong>
                <span style={{ textDecoration: 'line-through', opacity: 0.55, marginRight: 6 }}>
                  ₹{pricing.unitPrice * qty}
                </span>
                ₹{pricing.perDeliveryTotal}
              </strong>
            </div>
            <div className="calc-stat-line">
              <span>
                {term === 'annual' ? 'Annual Plan' : 'Monthly Plan'} ({pricing.totalDeliveries} deliveries)
              </span>
              <strong>₹{pricing.planCycleTotal.toLocaleString('en-IN')}</strong>
            </div>
            <div className="calc-stat-line" style={{ color: 'var(--brand-leaf)', fontWeight: 700 }}>
              <span>Your Total Plan Savings</span>
              <strong style={{ color: 'var(--brand-leaf)' }}>
                Save ₹{pricing.savingsTotal.toLocaleString('en-IN')}
              </strong>
            </div>
            {term === 'annual' && (
              <div style={{ fontSize: '0.78rem', color: 'var(--brand-forest)', display: 'flex', gap: 6, alignItems: 'center' }}>
                <Check size={14} /> Includes 12-month Price Lock + Free 200 g Paneer monthly
              </div>
            )}
          </div>
        </div>

        <div className="sheet-footer">
          <button
            type="button"
            id="confirm-subscription-btn"
            className="btn btn--primary btn--full"
            onClick={handleConfirm}
          >
            <CalendarCheck size={17} aria-hidden="true" />
            <span>
              Add {term === 'annual' ? 'Annual' : 'Monthly'} Plan to Cart — ₹
              {pricing.planCycleTotal.toLocaleString('en-IN')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
