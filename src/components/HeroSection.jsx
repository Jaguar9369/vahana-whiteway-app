import React from 'react';
import { ArrowRight, CalendarCheck, ShieldCheck } from 'lucide-react';

export default function HeroSection({ locality, onExploreCatalog, onViewPlans, onViewLab }) {
  return (
    <section className="hero" aria-label="Introduction">
      <div className="container">
        <div className="hero__card">
          <div className="hero__content">
            <span className="hero__kicker">
              Vahana Whiteway Farmer Producer Company • {locality.name}
            </span>
            <h1 className="hero__title">
              Pure farm milk &amp; artisan dairy, delivered by 7 AM.
            </h1>
            <p className="hero__desc">
              Subscribe to daily Cow Milk, Thick Buffalo Milk, A2 Desi Gir Cow Milk, Fresh Malai
              Paneer, and hand-churned Bilona Ghee. Sourced directly from our Nalgonda farmer
              collective and tested 45+ times every morning.
            </p>

            <div className="hero__actions">
              <button
                type="button"
                id="hero-subscribe-cta"
                className="btn btn--primary"
                onClick={onExploreCatalog}
              >
                <span>Start a Subscription</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                id="hero-plans-cta"
                className="btn btn--secondary"
                onClick={onViewPlans}
              >
                <CalendarCheck size={16} aria-hidden="true" />
                <span>Compare Monthly &amp; Annual</span>
              </button>
            </div>

            <div className="hero__trust-row">
              <div>
                <div className="trust-stat__val">Up to 18%</div>
                <div className="trust-stat__label">Annual plan savings</div>
              </div>
              <div>
                <div className="trust-stat__val">45+ Tests</div>
                <div className="trust-stat__label">Daily batch purity check</div>
              </div>
              <div>
                <div className="trust-stat__val">0% Added</div>
                <div className="trust-stat__label">Hormones or preservatives</div>
              </div>
            </div>
          </div>

          <div className="hero__media">
            <img
              src="./images/hero-dairy.jpg"
              alt="Fresh glass bottle of Vahana Whiteway farm milk beside golden Bilona ghee and soft Malai paneer cubes in morning sunlight"
              loading="eager"
            />
            <div className="hero__media-caption">
              <div>
                <strong>Today’s Morning Batch Certified</strong>
                <span>Collected 3:40 AM • Chilled at 3.7°C</span>
              </div>
              <button
                type="button"
                id="hero-lab-report-btn"
                className="caption-pill"
                onClick={onViewLab}
              >
                <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Lab Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
