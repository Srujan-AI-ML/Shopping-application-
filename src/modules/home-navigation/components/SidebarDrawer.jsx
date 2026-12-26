import React, { useEffect, useRef, useState } from 'react';
import {
  DRAWER_CATEGORIES,
  DRAWER_TRENDING,
  LANGUAGES,
} from '../data/navigationData.js';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  UserIcon,
} from './Icons.jsx';

export function SidebarDrawer({
  isOpen,
  user,
  isAuthenticated,
  languageCode,
  onClose,
  onSelectFilter,
  onSelectLanguage,
  onOpenAccount,
  onOpenCustomerService,
  onSignIn,
  onSignOut,
}) {
  const [expandedId, setExpandedId] = useState('electronics');
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    closeBtnRef.current?.focus();

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const greetingName = isAuthenticated && user?.name ? user.name.split(' ')[0] : 'Sign in';

  return (
    <div
      className={`hn-drawer-backdrop${isOpen ? ' is-open' : ''}`}
      aria-hidden={!isOpen}
      onClick={onClose}
    >
      <aside
        className="hn-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label="All categories menu"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="hn-drawer-header">
          <div className="hn-drawer-user">
            <UserIcon size={22} />
            <span>Hello, {greetingName}</span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="hn-drawer-close-btn"
            aria-label="Close menu"
            onClick={onClose}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="hn-drawer-scroll">
          {/* Trending */}
          <section className="hn-drawer-section">
            <h3 className="hn-drawer-section-title">Trending</h3>
            {DRAWER_TRENDING.map((item) => (
              <button
                key={item.id}
                type="button"
                className="hn-drawer-item"
                onClick={() => {
                  onSelectFilter({ id: item.id, label: item.label, filter: item.filter });
                  onClose();
                }}
              >
                <span>{item.label}</span>
                <ChevronRightIcon size={16} />
              </button>
            ))}
          </section>

          {/* Shop by Category */}
          <section className="hn-drawer-section">
            <h3 className="hn-drawer-section-title">Shop by Category</h3>
            {DRAWER_CATEGORIES.map((group) => {
              const expanded = expandedId === group.id;
              return (
                <div key={group.id}>
                  <button
                    type="button"
                    className="hn-drawer-item"
                    aria-expanded={expanded}
                    onClick={() => setExpandedId(expanded ? null : group.id)}
                  >
                    <span>{group.label}</span>
                    {expanded ? <ChevronDownIcon size={15} /> : <ChevronRightIcon size={16} />}
                  </button>

                  {expanded && (
                    <div className="hn-drawer-sublist">
                      <button
                        type="button"
                        className="hn-drawer-subitem"
                        style={{ fontWeight: 700 }}
                        onClick={() => {
                          onSelectFilter({
                            id: group.id,
                            label: group.label,
                            filter: { category: group.category },
                          });
                          onClose();
                        }}
                      >
                        All {group.label}
                      </button>
                      {group.subItems.map((sub) => {
                        const subLabel = typeof sub === 'string' ? sub : sub.label;
                        const subCategory = typeof sub === 'string' ? group.category : sub.category;
                        return (
                          <button
                            key={subLabel}
                            type="button"
                            className="hn-drawer-subitem"
                            onClick={() => {
                              onSelectFilter({
                                id: `${group.id}-${subLabel}`,
                                label: subLabel,
                                filter: { category: subCategory },
                              });
                              onClose();
                            }}
                          >
                            {subLabel}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Help & Settings */}
          <section className="hn-drawer-section">
            <h3 className="hn-drawer-section-title">Help &amp; Settings</h3>
            <button
              type="button"
              className="hn-drawer-item"
              onClick={() => {
                onOpenAccount('profile');
                onClose();
              }}
            >
              <span>Your Account</span>
            </button>

            <div className="hn-drawer-item" style={{ cursor: 'default', paddingBottom: 4 }}>
              <span>Language</span>
            </div>
            <div className="hn-drawer-lang-row">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  className={`hn-drawer-lang-pill${lang.code === languageCode ? ' is-active' : ''}`}
                  onClick={() => onSelectLanguage(lang.code)}
                >
                  {lang.flag} {lang.shortLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="hn-drawer-item"
              onClick={() => {
                onOpenCustomerService();
                onClose();
              }}
            >
              <span>Customer Service</span>
            </button>

            <button
              type="button"
              className="hn-drawer-item"
              onClick={() => {
                if (isAuthenticated) {
                  onSignOut();
                } else {
                  onSignIn();
                }
                onClose();
              }}
            >
              <span>{isAuthenticated ? 'Sign Out' : 'Sign In'}</span>
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}

export default SidebarDrawer;
