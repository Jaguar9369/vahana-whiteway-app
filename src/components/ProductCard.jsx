import React, { useState } from 'react';
import { CalendarPlus, ShoppingBag } from 'lucide-react';
import { SUBSCRIPTION_TERMS } from '../data/catalog';

export default function ProductCard({ product, onSubscribe, onBuyOnce }) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const monthlyPrice = Math.round(
    selectedVariant.price * (1 - SUBSCRIPTION_TERMS.monthly.discountRate)
  );
  const annualPrice = Math.round(
    selectedVariant.price * (1 - SUBSCRIPTION_TERMS.annual.discountRate)
  );

  return (
    <article className="product-card" id={`product-card-${product.id}`}>
      <div className="product-card__media">
        <img
          src={product.image}
          alt={`${product.name} — ${selectedVariant.label}`}
          loading="lazy"
        />
        <span className="product-card__tag">{product.tag}</span>
        <span className="product-card__save">Save 18% Yearly</span>
      </div>

      <div className="product-card__body">
        <div className="product-card__head">
          <div>
            <h3 className="product-card__name">{product.name}</h3>
            <div className="product-card__meta">{product.fatSnf}</div>
          </div>
          <div className="product-card__price-col">
            <div className="product-card__price">₹{selectedVariant.price}</div>
            <div className="product-card__subprice">₹{annualPrice} on Annual</div>
          </div>
        </div>

        <p className="product-card__desc">{product.description}</p>

        <div className="variant-row" role="group" aria-label={`Pack sizes for ${product.name}`}>
          {product.variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              id={`variant-${product.id}-${variant.id}`}
              className={`variant-pill ${variant.id === selectedVariant.id ? 'is-selected' : ''}`}
              onClick={() => setSelectedVariantId(variant.id)}
            >
              {variant.label}
            </button>
          ))}
        </div>

        <div className="product-card__plan-strip">
          <span>
            Monthly: <strong>₹{monthlyPrice}</strong>/pack
          </span>
          <span>
            Annual: <strong>₹{annualPrice}</strong>/pack
          </span>
        </div>

        <div className="product-card__actions">
          <button
            type="button"
            id={`buy-once-${product.id}`}
            className="btn btn--secondary btn--sm"
            onClick={() => onBuyOnce(product, selectedVariant)}
          >
            <ShoppingBag size={15} aria-hidden="true" />
            <span>Buy Once</span>
          </button>
          <button
            type="button"
            id={`subscribe-${product.id}`}
            className="btn btn--primary btn--sm"
            onClick={() => onSubscribe(product, selectedVariant)}
          >
            <CalendarPlus size={15} aria-hidden="true" />
            <span>Subscribe</span>
          </button>
        </div>
      </div>
    </article>
  );
}
