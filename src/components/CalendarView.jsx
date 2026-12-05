import React, { useMemo, useState } from 'react';
import {
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Minus,
  Pause,
  Plane,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { FREQUENCY_OPTIONS, PRODUCTS } from '../data/catalog';

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatDateKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function doesSubRunOnDate(sub, dateObj) {
  if (sub.status !== 'active') return false;
  const dateIso = dateObj.toISOString().split('T')[0];
  if (sub.startDate && dateIso < sub.startDate) return false;

  const dow = dateObj.getDay();
  if (sub.frequency === 'daily') return true;
  if (sub.frequency === 'alternate') return dateObj.getDate() % 2 === 1;
  if (sub.frequency === 'weekdays') return dow >= 1 && dow <= 5;
  if (sub.frequency === 'weekends') return dow === 0 || dow === 6;
  if (sub.frequency === 'monthly-once') return dateObj.getDate() === 1;
  if (sub.frequency === 'custom') return (sub.customDays || []).includes(dow);
  return true;
}

export default function CalendarView({
  subscriptions,
  skippedDates,
  dayOverrides,
  vacationRange,
  onToggleSkipDate,
  onUpdateDayQty,
  onSetVacationRange,
  onToggleSubStatus,
  onUpgradeToAnnual,
  onBrowseShop,
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(
    formatDateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );

  const [vacStart, setVacStart] = useState(vacationRange?.start || '');
  const [vacEnd, setVacEnd] = useState(vacationRange?.end || '');

  const isDateInVacation = (key) => {
    if (!vacationRange?.start || !vacationRange?.end) return false;
    return key >= vacationRange.start && key <= vacationRange.end;
  };

  const monthDays = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push({ empty: true, key: `empty-${i}` });
    }

    for (let d = 1; d <= totalDays; d += 1) {
      const dateObj = new Date(viewYear, viewMonth, d);
      const key = formatDateKey(viewYear, viewMonth, d);
      const scheduled = subscriptions.filter((sub) => doesSubRunOnDate(sub, dateObj));
      const skipped = skippedDates.includes(key) || isDateInVacation(key);
      cells.push({
        empty: false,
        day: d,
        key,
        dateObj,
        scheduledCount: scheduled.length,
        skipped,
        isToday:
          viewYear === today.getFullYear() &&
          viewMonth === today.getMonth() &&
          d === today.getDate(),
      });
    }
    return cells;
  }, [viewYear, viewMonth, subscriptions, skippedDates, vacationRange]);

  const selectedDateObj = useMemo(() => {
    const [y, m, d] = selectedKey.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [selectedKey]);

  const selectedDayItems = useMemo(() => {
    return subscriptions
      .filter((sub) => doesSubRunOnDate(sub, selectedDateObj))
      .map((sub) => {
        const prod = PRODUCTS.find((p) => p.id === sub.productId);
        const variant = prod?.variants.find((v) => v.id === sub.variantId);
        const overrideKey = `${selectedKey}::${sub.id}`;
        const qty = dayOverrides[overrideKey] ?? sub.qty;
        return {
          sub,
          prod,
          variant,
          qty,
        };
      });
  }, [subscriptions, selectedDateObj, selectedKey, dayOverrides]);

  const selectedIsSkipped = skippedDates.includes(selectedKey) || isDateInVacation(selectedKey);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const selectedFormatted = selectedDateObj.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <section className="section-block" aria-labelledby="calendar-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <span className="eyebrow">Smart Delivery Calendar</span>
            <h1 id="calendar-heading" className="section-title">
              Manage your mornings in one tap
            </h1>
          </div>
          <p className="section-subtitle">
            Tap any date to adjust tomorrow’s milk quantity, skip a morning, or set Vacation Mode
            with automatic rollover credits.
          </p>
        </div>

        <div className="calendar-layout">
          {/* Interactive Monthly Calendar */}
          <div className="panel-card">
            <div className="cal-header">
              <div className="cal-header__title">{monthLabel}</div>
              <div className="cal-nav">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="cal-weekdays">
              {WEEKDAY_HEADERS.map((wd) => (
                <div key={wd}>{wd}</div>
              ))}
            </div>

            <div className="cal-grid">
              {monthDays.map((cell) => {
                if (cell.empty) {
                  return <div key={cell.key} className="cal-day is-empty" />;
                }
                const isSelected = cell.key === selectedKey;
                return (
                  <button
                    key={cell.key}
                    type="button"
                    id={`cal-day-${cell.key}`}
                    className={`cal-day ${cell.isToday ? 'is-today' : ''} ${
                      isSelected ? 'is-selected' : ''
                    } ${cell.skipped ? 'is-skipped' : ''}`}
                    onClick={() => setSelectedKey(cell.key)}
                  >
                    <span>{cell.day}</span>
                    {cell.scheduledCount > 0 && (
                      <span className="cal-day__dots">
                        {Array.from({ length: Math.min(3, cell.scheduledCount) }).map((_, i) => (
                          <span key={i} className="cal-dot" />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="cal-legend">
              <span className="cal-legend__item">
                <span className="cal-dot" /> Scheduled Delivery
              </span>
              <span className="cal-legend__item">
                <span
                  className="cal-dot"
                  style={{ background: 'var(--brand-terracotta)' }}
                />{' '}
                Skipped / Vacation
              </span>
              <span className="cal-legend__item">
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    border: '1.5px solid var(--brand-amber)',
                    display: 'inline-block',
                  }}
                />{' '}
                Today
              </span>
            </div>
          </div>

          {/* Right Panel: Selected Day Inspector + Vacation Mode */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="panel-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--brand-leaf)' }}>
                    MORNING DELIVERY SLOT • 5:30–7:00 AM
                  </div>
                  <h2 style={{ fontSize: '1.3rem', marginTop: 2 }}>{selectedFormatted}</h2>
                </div>
                <button
                  type="button"
                  id="toggle-skip-day-btn"
                  className={`btn btn--sm ${selectedIsSkipped ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => onToggleSkipDate(selectedKey)}
                >
                  <CalendarOff size={15} aria-hidden="true" />
                  <span>{selectedIsSkipped ? 'Restore Day' : 'Skip Day'}</span>
                </button>
              </div>

              {selectedIsSkipped ? (
                <div
                  style={{
                    marginTop: 16,
                    padding: 16,
                    borderRadius: 14,
                    background: 'var(--surface-blush)',
                    color: 'var(--brand-terracotta)',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                  }}
                >
                  Delivery is paused for {selectedFormatted}. No amount will be deducted from your
                  wallet, and annual plans automatically roll over this day.
                </div>
              ) : selectedDayItems.length === 0 ? (
                <div
                  style={{
                    marginTop: 16,
                    padding: 18,
                    borderRadius: 14,
                    background: 'var(--surface-canvas)',
                    textAlign: 'center',
                    fontSize: '0.88rem',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  No deliveries scheduled for this date.
                  <div style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={onBrowseShop}
                    >
                      Add Dairy Subscription
                    </button>
                  </div>
                </div>
              ) : (
                <div className="day-detail-list">
                  {selectedDayItems.map(({ sub, prod, variant, qty }) => (
                    <div key={sub.id} className="day-item-row">
                      <div className="day-item-row__info">
                        <strong>
                          {prod?.name} ({variant?.label})
                        </strong>
                        <span>
                          ₹{sub.discountedPrice * qty} • {sub.deliveryPref}
                        </span>
                      </div>
                      <div className="qty-stepper" aria-label={`Adjust quantity for ${prod?.name}`}>
                        <button
                          type="button"
                          onClick={() => onUpdateDayQty(selectedKey, sub.id, Math.max(0, qty - 1))}
                          aria-label="Decrease quantity for this day"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateDayQty(selectedKey, sub.id, Math.min(10, qty + 1))}
                          aria-label="Increase quantity for this day"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Vacation Mode Widget */}
            <div className="panel-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Plane size={18} color="var(--brand-forest)" aria-hidden="true" />
                <h3 style={{ fontSize: '1.1rem' }}>Vacation Mode (Pause Range)</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginBottom: 14 }}>
                Traveling out of Hyderabad? Pause all scheduled deliveries across dates with zero
                waste.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-field">
                  <label htmlFor="vac-start">From</label>
                  <input
                    id="vac-start"
                    type="date"
                    className="text-input"
                    value={vacStart}
                    onChange={(e) => setVacStart(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="vac-end">To</label>
                  <input
                    id="vac-end"
                    type="date"
                    className="text-input"
                    value={vacEnd}
                    onChange={(e) => setVacEnd(e.target.value)}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <button
                  type="button"
                  id="apply-vacation-btn"
                  className="btn btn--primary btn--sm"
                  style={{ flex: 1 }}
                  disabled={!vacStart || !vacEnd || vacEnd < vacStart}
                  onClick={() => onSetVacationRange({ start: vacStart, end: vacEnd })}
                >
                  Apply Vacation Pause
                </button>
                {vacationRange?.start && (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => {
                      setVacStart('');
                      setVacEnd('');
                      onSetVacationRange(null);
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Active Subscriptions List */}
        <div style={{ marginTop: 36 }}>
          <div className="section-header section-header--split" style={{ marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.5rem' }}>
              Your Active Subscriptions ({subscriptions.length})
            </h2>
            <button type="button" className="btn btn--secondary btn--sm" onClick={onBrowseShop}>
              + Add Another Product
            </button>
          </div>

          <div className="sub-list">
            {subscriptions.map((sub) => {
              const prod = PRODUCTS.find((p) => p.id === sub.productId);
              const variant = prod?.variants.find((v) => v.id === sub.variantId);
              const freqLabel =
                FREQUENCY_OPTIONS.find((f) => f.id === sub.frequency)?.label || sub.frequency;

              return (
                <article key={sub.id} className="sub-item-card">
                  <div className="sub-item-card__top">
                    <img
                      src={prod?.image}
                      alt={prod?.name}
                      className="sub-item-card__thumb"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <h3 style={{ fontSize: '1.08rem' }}>{prod?.name}</h3>
                        <span
                          className={`status-pill ${
                            sub.status === 'active'
                              ? 'status-pill--active'
                              : 'status-pill--paused'
                          }`}
                        >
                          {sub.status === 'active' ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 3 }}>
                        {sub.qty} × {variant?.label} • {freqLabel} •{' '}
                        <strong style={{ color: 'var(--brand-forest)' }}>
                          {sub.term === 'annual' ? 'Annual (18% Off)' : 'Monthly (10% Off)'}
                        </strong>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                        ₹{sub.discountedPrice * sub.qty} / delivery • {sub.deliveryPref}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onToggleSubStatus(sub.id)}
                    >
                      {sub.status === 'active' ? (
                        <>
                          <Pause size={14} /> Pause Plan
                        </>
                      ) : (
                        <>
                          <Play size={14} /> Resume Plan
                        </>
                      )}
                    </button>
                    {sub.term === 'monthly' && (
                      <button
                        type="button"
                        className="btn btn--amber btn--sm"
                        onClick={() => onUpgradeToAnnual(sub.id)}
                      >
                        <Sparkles size={14} /> Upgrade to Annual (18% Off)
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
