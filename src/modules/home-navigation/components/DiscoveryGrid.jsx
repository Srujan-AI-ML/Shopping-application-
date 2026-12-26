import React from 'react';
import { DISCOVERY_CARDS } from '../data/navigationData.js';
import { createProductPlaceholder } from '../utils/formatting.js';
import { CheckCircleIcon } from './Icons.jsx';

export function DiscoveryGrid({
  isAuthenticated,
  user,
  onSelectFilter,
  onSignIn,
  onOpenAccount,
}) {
  return (
    <section className="hn-discovery-grid" aria-label="Product discovery">
      {DISCOVERY_CARDS.map((card) => {
        if (card.type === 'quad') {
          return (
            <article key={card.id} className="hn-card">
              <div>
                <h3 className="hn-card-title">{card.title}</h3>
                <div className="hn-quad-grid">
                  {card.items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      className="hn-quad-tile"
                      onClick={() =>
                        onSelectFilter({
                          id: item.category.toLowerCase(),
                          label: item.label,
                          filter: { category: item.category },
                        })
                      }
                    >
                      <span className="hn-quad-img-box">
                        <img
                          src={item.image}
                          alt={item.label}
                          className="hn-quad-img"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = createProductPlaceholder(item.label);
                          }}
                        />
                      </span>
                      <span className="hn-quad-label">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="hn-card-link"
                onClick={() =>
                  onSelectFilter({
                    id: card.id,
                    label: card.category,
                    filter: { category: card.category },
                  })
                }
              >
                {card.linkLabel}
              </button>
            </article>
          );
        }

        if (card.type === 'signin' || card.type === 'account') {
          return (
            <article key={card.id} className="hn-card hn-signin-card">
              <h3 className="hn-card-title">
                {isAuthenticated && user?.name
                  ? `Welcome back, ${user.name.split(' ')[0]}`
                  : card.title}
              </h3>
              <p className="hn-signin-subtitle">
                {isAuthenticated
                  ? 'Pick up right where you left off with member-only pricing and fast doorstep delivery.'
                  : card.subtitle}
              </p>

              <button
                type="button"
                className="hn-signin-btn"
                onClick={() => (isAuthenticated ? onOpenAccount('profile') : onSignIn())}
              >
                {isAuthenticated ? 'View Your Account' : card.ctaLabel || 'Sign in securely'}
              </button>

              {!isAuthenticated && card.secondaryLink && (
                <button type="button" className="hn-card-link" onClick={onSignIn}>
                  {card.secondaryLink}
                </button>
              )}

              <ul className="hn-signin-perks">
                <li className="hn-signin-perk-item">
                  <CheckCircleIcon size={16} />
                  <span>Track orders and instant returns</span>
                </li>
                <li className="hn-signin-perk-item">
                  <CheckCircleIcon size={16} />
                  <span>Save favorites to your Wish List</span>
                </li>
                <li className="hn-signin-perk-item">
                  <CheckCircleIcon size={16} />
                  <span>Personalized deal alerts</span>
                </li>
              </ul>
            </article>
          );
        }

        return (
          <article key={card.id} className="hn-card">
            <h3 className="hn-card-title">{card.title}</h3>
            <button
              type="button"
              className="hn-single-img-btn"
              onClick={() =>
                onSelectFilter({
                  id: card.mode || card.category?.toLowerCase() || card.id,
                  label: card.title,
                  filter: card.mode ? { mode: card.mode } : { category: card.category },
                })
              }
            >
              <span className="hn-single-img-wrap">
                <img
                  src={card.image}
                  alt={card.title}
                  className="hn-single-img"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = createProductPlaceholder(card.title);
                  }}
                />
              </span>
              {card.caption && <span className="hn-single-caption">{card.caption}</span>}
            </button>
            <button
              type="button"
              className="hn-card-link"
              onClick={() =>
                onSelectFilter({
                  id: card.mode || card.category?.toLowerCase() || card.id,
                  label: card.title,
                  filter: card.mode ? { mode: card.mode } : { category: card.category },
                })
              }
            >
              {card.linkLabel}
            </button>
          </article>
        );
      })}
    </section>
  );
}

export default DiscoveryGrid;
