import './styles/homeNavigation.css';

export { HomeNavigation, HomeShell, default } from './HomeNavigation.jsx';

export { TopHeader } from './components/TopHeader.jsx';
export { SecondaryNav } from './components/SecondaryNav.jsx';
export { SearchBar } from './components/SearchBar.jsx';
export { SidebarDrawer } from './components/SidebarDrawer.jsx';
export { DeliveryModal } from './components/DeliveryModal.jsx';
export { HeroCarousel } from './components/HeroCarousel.jsx';
export { DiscoveryGrid } from './components/DiscoveryGrid.jsx';
export { ProductCard } from './components/ProductCard.jsx';
export { ProductScroller } from './components/ProductScroller.jsx';
export { FilteredResultsSection } from './components/FilteredResultsSection.jsx';
export { Footer } from './components/Footer.jsx';
export { Toast } from './components/Toast.jsx';

export {
  ALL_PRODUCTS,
  CURRENCIES,
  DEFAULT_LOCATION,
  DISCOVERY_CARDS,
  DRAWER_CATEGORIES,
  DRAWER_TRENDING,
  FOOTER_COLUMNS,
  HERO_SLIDES,
  LANGUAGES,
  QUICK_LINKS,
  SAVED_ADDRESSES,
  SEARCH_CATEGORIES,
  matchesCategoryFilter,
} from './data/navigationData.js';

export {
  createProductPlaceholder,
  formatCompactCount,
  formatCurrency,
  getDiscountPercent,
  splitHighlightParts,
} from './utils/formatting.js';

export { STORAGE_KEYS, loadFromStorage, saveToStorage } from './utils/storage.js';
