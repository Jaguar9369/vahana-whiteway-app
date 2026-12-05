import React, { useMemo, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { PRODUCTS, SUBSCRIPTION_TERMS } from '../data/catalog';

export default function SubscriptionPlansSection({ onQuickSubscribeBundle }) {
  const [milkTypeId, setMilkTypeId] = useState('cow-milk');
  const [dailyLitres, setDailyLitres] = useState(1);
  const [includePaneer, setIncludePaneer] = useState(true);
  const [includeGhee, setIncludeGhee] = useState(true);

  const milkChoices = PRODUCTS.filter((p) => p.category === 'milk' || p.category === 'a2');

  const calc = useMemo(() => {
    const milk = PRODUCTS.find((p) => p.id === milkTypeId) || PRODUCTS[0];
    const perLitrePrice =
      milk.variants.find((v) => v.id === '1l')?.price || milk.variants[0].price * 2;

    const monthlyMilkMrp = perLitrePrice * dailyLitres * 30;
    const monthlyPaneerMrp = includePaneer ? 130 * 4 : 0; // 4x 200g per month
    const monthlyGheeMrp = includeGhee ? 950 : 0; // 1x 500ml per month

    const monthlyMrpTotal = monthlyMilkMrp + monthlyPaneerMrp + monthlyGheeMrp;
    const monthlyPlanCost = Math.round(monthlyMrpTotal * (1 - SUBSCRIPTION_TERMS.monthly.discountRate));
    const annualPerMonthCost = Math.round(monthlyMrpTotal * (1 - SUBSCRIPTION_TERMS.annual.discountRate));

    const annualMrpTotal = monthlyMrpTotal * 12;
    const annualPlanTotal = annualPerMonthCost * 12;
    // Plus 12 free 200g paneer packs (₹1,560 value)
    const totalAnnualSavings = annualMrpTotal - annualPlanTotal + 1560;

    return {
      milk,
      monthlyMrpTotal,
      monthlyPlanCost,
      annualPerMonthCost,
      annualPlanTotal,
      totalAnnualSavings,
    };
  }, [milkTypeId, dailyLitres, includePaneer, includeGhee]);

  return (
    <section className="section-block" aria-labelledby="plans-heading">
      <div className="container">
        <div className="section-header section-header--split">
          <div>
            <span className="eyebrow">Flexible Dairy Subscriptions</span>
            <h2 id="plans-heading" className="section-title">
              Monthly flexibility or Annual Harvest savings
            </h2>
          </div>
          <p className="section-subtitle">
            Pause anytime, skip mornings when traveling, and never pay a delivery fee. Switch
            between Monthly and Annual plans whenever your household needs change.
          </p>
        </div>

        <div className="plans-grid">
          {/* Monthly Plan */}
          <div className="plan-card">
            <div className="plan-card__top">
              <div>
                <span className="plan-card__tag">{SUBSCRIPTION_TERMS.monthly.badge}</span>
                <h3 style={{ fontSize: '1.55rem', marginTop: 10 }}>
                  {SUBSCRIPTION_TERMS.monthly.name}
                </h3>
              </div>
              <div className="plan-card__discount">10% OFF</div>
            </div>
            <p className="plan-card__subtitle">{SUBSCRIPTION_TERMS.monthly.tagline}</p>
            <ul className="plan-perks">
              {SUBSCRIPTION_TERMS.monthly.perks.map((perk) => (
                <li key={perk} className="plan-perk">
                  <Check size={17} aria-hidden="true" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 'auto', paddingTop: 8 }}>
              <button
                type="button"
                id="plan-start-monthly"
                className="btn btn--secondary btn--full"
                onClick={() => onQuickSubscribeBundle(calc.milk, 'monthly', dailyLitres)}
              >
                Start Monthly Subscription
              </button>
            </div>
          </div>

          {/* Annual Plan */}
          <div className="plan-card plan-card--annual">
            <div className="plan-card__top">
              <div>
                <span className="plan-card__tag">{SUBSCRIPTION_TERMS.annual.badge}</span>
                <h3 style={{ fontSize: '1.55rem', marginTop: 10 }}>
                  {SUBSCRIPTION_TERMS.annual.name}
                </h3>
              </div>
              <div className="plan-card__discount">18% OFF</div>
            </div>
            <p className="plan-card__subtitle">{SUBSCRIPTION_TERMS.annual.tagline}</p>
            <ul className="plan-perks">
              {SUBSCRIPTION_TERMS.annual.perks.map((perk) => (
                <li key={perk} className="plan-perk">
                  <Check size={17} aria-hidden="true" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: 'auto', paddingTop: 8 }}>
              <button
                type="button"
                id="plan-start-annual"
                className="btn btn--amber btn--full"
                onClick={() => onQuickSubscribeBundle(calc.milk, 'annual', dailyLitres)}
              >
                <Sparkles size={16} aria-hidden="true" />
                <span>Lock Annual Harvest Price (Save 18%)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Family Savings Calculator */}
        <div className="calc-panel" aria-label="Household savings calculator">
          <div className="calc-controls">
            <div>
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                Household Savings Estimator
              </span>
              <h3 style={{ fontSize: '1.35rem' }}>
                Estimate your family’s yearly dairy savings
              </h3>
            </div>

            <div className="calc-row">
              <div className="calc-label">
                <span>Daily Milk Choice</span>
              </div>
              <div className="chip-group">
                {milkChoices.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`choice-chip ${milkTypeId === item.id ? 'is-active' : ''}`}
                    onClick={() => setMilkTypeId(item.id)}
                  >
                    {item.name.replace('Farm Fresh ', '').replace('Thick Farm ', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="calc-row">
              <div className="calc-label">
                <span>Daily Milk Quantity</span>
                <strong>{dailyLitres} L / day</strong>
              </div>
              <div className="chip-group">
                {[0.5, 1, 1.5, 2, 3].map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    className={`choice-chip ${dailyLitres === qty ? 'is-active' : ''}`}
                    onClick={() => setDailyLitres(qty)}
                  >
                    {qty === 0.5 ? '500 ml' : `${qty} L`}
                  </button>
                ))}
              </div>
            </div>

            <div className="calc-row">
              <div className="calc-label">
                <span>Add Artisan Essentials</span>
              </div>
              <div className="chip-group">
                <button
                  type="button"
                  className={`choice-chip ${includePaneer ? 'is-active' : ''}`}
                  onClick={() => setIncludePaneer((v) => !v)}
                >
                  {includePaneer ? '✓ ' : '+ '}Weekly Fresh Paneer (200 g)
                </button>
                <button
                  type="button"
                  className={`choice-chip ${includeGhee ? 'is-active' : ''}`}
                  onClick={() => setIncludeGhee((v) => !v)}
                >
                  {includeGhee ? '✓ ' : '+ '}Monthly Bilona Ghee (500 ml)
                </button>
              </div>
            </div>
          </div>

          <div className="calc-summary">
            <div className="calc-stat-line">
              <span>Standard Retail Spend / mo</span>
              <strong style={{ textDecoration: 'line-through', opacity: 0.65 }}>
                ₹{calc.monthlyMrpTotal.toLocaleString('en-IN')}
              </strong>
            </div>
            <div className="calc-stat-line">
              <span>Monthly Plan (10% off)</span>
              <strong>₹{calc.monthlyPlanCost.toLocaleString('en-IN')} / mo</strong>
            </div>
            <div className="calc-stat-line">
              <span>Annual Harvest Plan (18% off)</span>
              <strong style={{ color: 'var(--brand-forest)' }}>
                ₹{calc.annualPerMonthCost.toLocaleString('en-IN')} / mo
              </strong>
            </div>
            <div className="calc-highlight">
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--brand-leaf)' }}>
                  TOTAL YEARLY SAVINGS
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                  Includes 12 free 200 g Paneer packs
                </div>
              </div>
              <div className="calc-highlight__val">
                ₹{calc.totalAnnualSavings.toLocaleString('en-IN')}
              </div>
            </div>
            <button
              type="button"
              id="calc-subscribe-btn"
              className="btn btn--primary btn--full"
              onClick={() => onQuickSubscribeBundle(calc.milk, 'annual', dailyLitres)}
            >
              Configure This Annual Plan
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
