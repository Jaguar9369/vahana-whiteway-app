import React, { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  locality,
  walletBalance,
  onRemoveItem,
  onCheckout,
}) {
  const [address, setAddress] = useState(`Flat 804, Tower B, My Home Villas, ${locality.name}, Hyderabad`);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [orderPlacedReceipt, setOrderPlacedReceipt] = useState(null);

  const totals = useMemo(() => {
    const subtotal = cartItems.reduce((sum, item) => {
      if (item.type === 'subscription') {
        return sum + item.cycleTotal;
      }
      return sum + item.unitPrice * item.qty;
    }, 0);

    let promoDiscount = 0;
    if (appliedPromo === 'VAHANA250') {
      promoDiscount = Math.min(250, Math.round(subtotal * 0.25));
    } else if (appliedPromo === 'PURE10') {
      promoDiscount = Math.round(subtotal * 0.1);
    }

    const finalTotal = Math.max(0, subtotal - promoDiscount);
    return { subtotal, promoDiscount, finalTotal };
  }, [cartItems, appliedPromo]);

  if (!isOpen) return null;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const cleaned = promoCode.trim().toUpperCase();
    if (cleaned === 'VAHANA250' || cleaned === 'PURE10') {
      setAppliedPromo(cleaned);
    }
  };

  const handlePlaceOrder = () => {
    const receipt = onCheckout({
      address,
      paymentMethod,
      totalAmount: totals.finalTotal,
      promoCode: appliedPromo,
    });
    setOrderPlacedReceipt(receipt);
  };

  const handleCloseAll = () => {
    setOrderPlacedReceipt(null);
    onClose();
  };

  return (
    <div
      className="overlay-backdrop overlay-backdrop--drawer"
      onClick={handleCloseAll}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={19} color="var(--brand-forest)" />
            <h3 id="cart-drawer-title" style={{ fontSize: '1.2rem' }}>
              Your Morning Basket ({cartItems.length})
            </h3>
          </div>
          <button
            type="button"
            id="close-cart-drawer"
            className="icon-btn"
            onClick={handleCloseAll}
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          {orderPlacedReceipt ? (
            <div style={{ textAlign: 'center', padding: '24px 8px', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
              <CheckCircle2 size={52} color="var(--brand-leaf)" />
              <h3 style={{ fontSize: '1.45rem' }}>Order Confirmed!</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                Your fresh Vahana Whiteway dairy order <strong>#{orderPlacedReceipt.orderId}</strong>{' '}
                is scheduled for <strong>{locality.slot}</strong> doorstep delivery.
              </p>
              <div className="calc-summary" style={{ width: '100%', textAlign: 'left' }}>
                <div className="calc-stat-line">
                  <span>Delivery Address</span>
                  <strong style={{ maxWidth: 210, textAlign: 'right' }}>{address}</strong>
                </div>
                <div className="calc-stat-line">
                  <span>Amount Paid</span>
                  <strong>₹{orderPlacedReceipt.totalAmount.toLocaleString('en-IN')}</strong>
                </div>
                <div className="calc-stat-line">
                  <span>Active Subscriptions Added</span>
                  <strong>{orderPlacedReceipt.subscriptionsAdded}</strong>
                </div>
              </div>
              <button
                type="button"
                className="btn btn--primary btn--full"
                onClick={handleCloseAll}
              >
                View My Delivery Calendar
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '44px 12px', color: 'var(--ink-secondary)' }}>
              <ShoppingBag size={40} style={{ opacity: 0.35, margin: '0 auto 12px' }} />
              <h4 style={{ fontSize: '1.15rem', marginBottom: 6 }}>Your basket is empty</h4>
              <p style={{ fontSize: '0.86rem' }}>
                Add farm-fresh cow milk, buffalo milk, A2 Gir milk, paneer, or ghee as a one-time
                order or Monthly / Annual subscription.
              </p>
            </div>
          ) : (
            <>
              {cartItems.map((item) => (
                <div key={item.cartId} className="day-item-row" style={{ alignItems: 'flex-start' }}>
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    style={{ width: 52, height: 52, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <strong style={{ fontSize: '0.9rem' }}>{item.productName}</strong>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartId)}
                        aria-label={`Remove ${item.productName}`}
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                      {item.qty} × {item.variantLabel}
                      {item.type === 'subscription'
                        ? ` • ${item.termName} (${item.frequencyLabel})`
                        : ' • One-time tomorrow morning'}
                    </div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--brand-forest)', marginTop: 4 }}>
                      {item.type === 'subscription' ? (
                        <>
                          ₹{item.cycleTotal.toLocaleString('en-IN')}{' '}
                          <span style={{ fontWeight: 500, fontSize: '0.74rem', color: 'var(--brand-leaf)' }}>
                            (Save ₹{item.savingsTotal.toLocaleString('en-IN')})
                          </span>
                        </>
                      ) : (
                        <>₹{(item.unitPrice * item.qty).toLocaleString('en-IN')}</>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="text-input"
                  placeholder="Promo code (try VAHANA250 or PURE10)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                />
                <button type="submit" className="btn btn--secondary btn--sm">
                  Apply
                </button>
              </form>
              {appliedPromo && (
                <div style={{ fontSize: '0.78rem', color: 'var(--brand-leaf)', fontWeight: 600 }}>
                  Code <strong>{appliedPromo}</strong> applied — You saved ₹{totals.promoDiscount}!
                </div>
              )}

              {/* Address */}
              <div className="form-field">
                <label htmlFor="checkout-address">
                  <MapPin size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  Doorstep Delivery Address ({locality.name})
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  className="text-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              {/* Payment Method */}
              <div className="form-field">
                <label>Payment Mode</label>
                <div className="chip-group">
                  <button
                    type="button"
                    className={`choice-chip ${paymentMethod === 'upi' ? 'is-active' : ''}`}
                    onClick={() => setPaymentMethod('upi')}
                  >
                    UPI / Autopay
                  </button>
                  <button
                    type="button"
                    className={`choice-chip ${paymentMethod === 'wallet' ? 'is-active' : ''}`}
                    onClick={() => setPaymentMethod('wallet')}
                    disabled={walletBalance < totals.finalTotal}
                    title={
                      walletBalance < totals.finalTotal
                        ? 'Insufficient wallet balance'
                        : 'Pay from Vahana Wallet'
                    }
                  >
                    Wallet (₹{walletBalance.toLocaleString('en-IN')})
                  </button>
                  <button
                    type="button"
                    className={`choice-chip ${paymentMethod === 'card' ? 'is-active' : ''}`}
                    onClick={() => setPaymentMethod('card')}
                  >
                    Card
                  </button>
                </div>
              </div>

              {/* Summary */}
              <div className="calc-summary" style={{ padding: 14 }}>
                <div className="calc-stat-line">
                  <span>Subtotal</span>
                  <strong>₹{totals.subtotal.toLocaleString('en-IN')}</strong>
                </div>
                {totals.promoDiscount > 0 && (
                  <div className="calc-stat-line" style={{ color: 'var(--brand-leaf)' }}>
                    <span>Promo ({appliedPromo})</span>
                    <strong>-₹{totals.promoDiscount.toLocaleString('en-IN')}</strong>
                  </div>
                )}
                <div className="calc-stat-line">
                  <span>7:00 AM Cold-Chain Delivery</span>
                  <strong style={{ color: 'var(--brand-leaf)' }}>FREE</strong>
                </div>
                <div className="calc-highlight" style={{ paddingTop: 10 }}>
                  <strong>Total Payable</strong>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--brand-forest)' }}>
                    ₹{totals.finalTotal.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </>
          )}
        </div>

        {!orderPlacedReceipt && cartItems.length > 0 && (
          <div className="sheet-footer">
            <div
              style={{
                fontSize: '0.74rem',
                color: 'var(--ink-muted)',
                textAlign: 'center',
                marginBottom: 8,
              }}
            >
              Local Test Mode — Simulated checkout (no real charge)
            </div>
            <button
              type="button"
              id="place-order-btn"
              className="btn btn--primary btn--full"
              onClick={handlePlaceOrder}
            >
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Place Demo Order — ₹{totals.finalTotal.toLocaleString('en-IN')}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
