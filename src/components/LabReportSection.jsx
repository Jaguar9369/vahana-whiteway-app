import React, { useState } from 'react';
import { CheckCircle2, Droplets, Sprout, Star, ThermometerSnowflake, Truck } from 'lucide-react';
import { LAB_BATCH_REPORTS, TESTIMONIALS } from '../data/catalog';

const BATCH_TABS = [
  { id: 'cow-milk', label: 'Cow Milk' },
  { id: 'buffalo-milk', label: 'Buffalo Milk' },
  { id: 'a2-gir-milk', label: 'A2 Desi Gir Cow' },
];

export default function LabReportSection() {
  const [selectedBatch, setSelectedBatch] = useState('cow-milk');
  const report = LAB_BATCH_REPORTS[selectedBatch];

  return (
    <>
      <section className="section-block" id="purity-lab-section" aria-labelledby="lab-heading">
        <div className="container">
          <div className="section-header section-header--split">
            <div>
              <span className="eyebrow">Daily Transparency Report</span>
              <h2 id="lab-heading" className="section-title">
                Purity isn’t a claim. We test every can before sunrise.
              </h2>
            </div>
            <p className="section-subtitle">
              Inspired by rigorous farm-to-doorstep dairy standards, every collection can from our
              Nalgonda farms clears 45+ chemical, physical, and microbiological checks.
            </p>
          </div>

          <div className="purity-layout">
            {/* Live Morning Lab Certificate */}
            <div className="lab-card">
              <div className="lab-card__head">
                <div>
                  <h3 style={{ fontSize: '1.35rem' }}>Today’s Morning Batch Certificate</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                    {report.collectedAt}
                  </p>
                </div>
                <span className="batch-code">Batch #{report.batchId}</span>
              </div>

              <div className="chip-group" role="tablist" aria-label="Select milk lab report">
                {BATCH_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedBatch === tab.id}
                    className={`choice-chip ${selectedBatch === tab.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedBatch(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="lab-metrics">
                {report.metrics.map((metric) => (
                  <div key={metric.label} className="lab-metric">
                    <div className="lab-metric__label">{metric.label}</div>
                    <div className={`lab-metric__val ${metric.pass ? 'is-pass' : ''}`}>
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>{metric.value}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.82rem',
                  color: 'var(--ink-secondary)',
                }}
              >
                <span>
                  Verified Quality Status:{' '}
                  <strong style={{ color: 'var(--brand-forest)' }}>{report.testsPassed}</strong>
                </span>
                <span>FSSAI Compliant Cold Chain ({report.chilledTemp})</span>
              </div>
            </div>

            {/* Vahana Whiteway Farmer Collective Story */}
            <div className="story-card">
              <div>
                <span className="eyebrow">Direct Farmer Collective</span>
                <h3 style={{ fontSize: '1.45rem', marginBottom: 10 }}>
                  Owned by farmers in Mysireddypally, Nalgonda
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                  Vahana Whiteway Farmer Producer Company eliminates middlemen so farmers earn fair
                  livelihoods while Hyderabad families receive unmixed, single-origin dairy within
                  hours of milking.
                </p>
              </div>

              <div className="story-points">
                <div className="story-point">
                  <span className="story-point__icon" aria-hidden="true">
                    <ThermometerSnowflake size={17} />
                  </span>
                  <div>
                    <h4>Village-Level Rapid Chilling</h4>
                    <p>Cooled to under 4°C immediately at collection so no preservatives are needed.</p>
                  </div>
                </div>
                <div className="story-point">
                  <span className="story-point__icon" aria-hidden="true">
                    <Droplets size={17} />
                  </span>
                  <div>
                    <h4>Zero Adulteration Guarantee</h4>
                    <p>Strictly free from antibiotics, synthetic hormones, urea, and thickeners.</p>
                  </div>
                </div>
                <div className="story-point">
                  <span className="story-point__icon" aria-hidden="true">
                    <Sprout size={17} />
                  </span>
                  <div>
                    <h4>Sustainable Ethical Grazing</h4>
                    <p>Partner farmers receive veterinary care, natural fodder support, and fair pay.</p>
                  </div>
                </div>
                <div className="story-point">
                  <span className="story-point__icon" aria-hidden="true">
                    <Truck size={17} />
                  </span>
                  <div>
                    <h4>Silent 7:00 AM Doorstep Delivery</h4>
                    <p>Insulated doorstep delivery across Tellapur, Kokapet, Kompally &amp; Narsingi.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Neighborhood Reviews */}
      <section className="section-block" style={{ paddingTop: 12 }} aria-labelledby="reviews-heading">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Trusted Across Hyderabad Communities</span>
            <h2 id="reviews-heading" className="section-title">
              Loved by families in Tellapur, Kokapet, Kompally &amp; Narsingi
            </h2>
          </div>

          <div className="reviews-grid">
            {TESTIMONIALS.map((review) => (
              <article key={review.name} className="review-card">
                <div className="review-stars" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star key={idx} size={15} fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
                <p className="review-card__quote">“{review.quote}”</p>
                <div>
                  <div className="review-card__author">{review.name}</div>
                  <div className="review-card__loc">
                    {review.locality} • {review.plan}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
