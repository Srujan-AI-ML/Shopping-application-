import React from 'react';
import { QUICK_LINKS } from '../data/navigationData.js';
import { MenuIcon } from './Icons.jsx';

export function SecondaryNav({ activeFilterId, onOpenDrawer, onQuickLinkClick }) {
  return (
    <nav className="hn-subnav" aria-label="Primary categories">
      <button
        type="button"
        className="hn-all-btn"
        aria-label="Open All categories menu"
        onClick={onOpenDrawer}
      >
        <MenuIcon size={19} />
        <span>All</span>
      </button>

      <div className="hn-quick-links">
        {QUICK_LINKS.map((link) => (
          <button
            key={link.id}
            type="button"
            className={`hn-quick-link${activeFilterId === link.id ? ' is-active' : ''}`}
            onClick={() => onQuickLinkClick(link)}
          >
            {link.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export default SecondaryNav;
