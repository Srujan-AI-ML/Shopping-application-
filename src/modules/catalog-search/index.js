import './styles/catalogSearch.css';

export { CatalogSearchPage, CatalogSearchPage as CatalogSearch, default } from './CatalogSearchPage.jsx';

export { SearchBar } from './components/SearchBar.jsx';
export { SuggestionsDropdown } from './components/SuggestionsDropdown.jsx';
export { ProductGrid } from './components/ProductGrid.jsx';
export { ProductCard } from './components/ProductCard.jsx';
export { FilterSidebar } from './components/FilterSidebar.jsx';
export { FilterGroup } from './components/FilterGroup.jsx';
export { ActiveFilterChips } from './components/ActiveFilterChips.jsx';
export { SortBar } from './components/SortBar.jsx';
export { Pagination } from './components/Pagination.jsx';
export { EmptyResults } from './components/EmptyResults.jsx';
export { SimilarProducts } from './components/SimilarProducts.jsx';
export { Rating } from './components/Rating.jsx';
export { PriceTag } from './components/PriceTag.jsx';
export { Skeletons } from './components/Skeletons.jsx';

export { useDebounce } from './hooks/useDebounce.js';
export { useCatalogFilters } from './hooks/useCatalogFilters.js';
export { useRecentSearches } from './hooks/useRecentSearches.js';

export { calculateRelevanceScore, getPopularProducts } from './utils/ranking.js';
export {
  buildVocabulary,
  editDistance,
  getAutocompleteSuggestions,
  getDidYouMeanQuery,
  getSuggestionSegments,
  normalizeText,
  tokenize,
} from './utils/fuzzyMatch.js';
export { computeDisjunctiveFacets, filterProducts, matchesFilters } from './utils/filtering.js';
export { SORT_OPTIONS, sortProducts } from './utils/sorting.js';
export { buildPageItems, paginateItems } from './utils/pagination.js';
export {
  formatReviewCount,
  getCategoriesFromProducts,
  getDiscountPercent,
  getEffectivePrice,
  getHighlightedTitleParts,
  splitPriceParts,
} from './utils/formatting.js';
export { executeCatalogSearch } from './utils/searchPipeline.js';
export { getSimilarProducts, getSimilarProductsWithMeta } from './utils/similarProducts.js';
export {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from './utils/recentSearches.js';
