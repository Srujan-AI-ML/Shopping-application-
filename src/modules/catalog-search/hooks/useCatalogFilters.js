import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { getCategoriesFromProducts } from '../utils/formatting.js';
import { executeCatalogSearch } from '../utils/searchPipeline.js';
import { getSimilarProductsWithMeta } from '../utils/similarProducts.js';
import { useRecentSearches } from './useRecentSearches.js';

const SKELETON_DELAY_MS = 200;

/**
 * Central state & query pipeline hook for Norment CatalogSearchPage.
 * Syncs search queries with StoreContext and simulates brief async loading skeletons.
 */
export function useCatalogFilters(
  products,
  {
    initialCategory = 'All',
    initialQuery = '',
    initialMode = '',
    initialSort = 'featured',
    initialPage = 1,
    initialMinPrice = '',
    initialMaxPrice = '',
    initialMinRating = 0,
    initialInStock = false,
    initialBrands = [],
    defaultPageSize = 24,
    defaultViewMode = 'grid',
    onUrlSync = undefined,
  } = {}
) {
  const { searchQuery, setSearchQuery } = useStore();
  const { recentSearches, addSearch, removeSearch, clearAll } = useRecentSearches();

  const resolvedInitialQuery = initialQuery || searchQuery || '';
  const [inputValue, setInputValue] = useState(resolvedInitialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(resolvedInitialQuery);
  const [disableAutoCorrect, setDisableAutoCorrect] = useState(false);

  const [categoryScope, setCategoryScope] = useState(initialCategory || 'All');
  const [collectionMode, setCollectionMode] = useState(initialMode || '');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState(initialBrands);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [minRating, setMinRating] = useState(Number(initialMinRating) || 0);
  const [inStockOnly, setInStockOnly] = useState(Boolean(initialInStock));

  const [sortBy, setSortBy] = useState(initialSort || 'featured');
  const [viewMode, setViewMode] = useState(defaultViewMode);
  const [page, setPage] = useState(Number(initialPage) || 1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setCategoryScope(initialCategory || 'All');
    setSelectedCategories([]);
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setCollectionMode(initialMode || '');
    setPage(1);
  }, [initialMode]);

  useEffect(() => {
    if (initialQuery !== undefined && initialQuery !== submittedQuery) {
      setSubmittedQuery(initialQuery);
      setInputValue(initialQuery);
      setDisableAutoCorrect(false);
      setPage(1);
    }
  }, [initialQuery]);

  // Sync if StoreContext.searchQuery changes externally (e.g., from header navigation)
  useEffect(() => {
    if (searchQuery !== submittedQuery) {
      setSubmittedQuery(searchQuery);
      setInputValue(searchQuery);
      setDisableAutoCorrect(false);
      setPage(1);
    }
  }, [searchQuery, submittedQuery]);

  // Sync URL query parameters when filters/search/sort/page change
  useEffect(() => {
    onUrlSync?.({
      q: submittedQuery,
      category: categoryScope !== 'All' ? categoryScope : '',
      mode: collectionMode,
      sort: sortBy !== 'featured' ? sortBy : '',
      page: page > 1 ? String(page) : '',
      minPrice,
      maxPrice,
      minRating: minRating > 0 ? String(minRating) : '',
      inStock: inStockOnly ? '1' : '',
      brands: selectedBrands.join(','),
    });
  }, [
    submittedQuery,
    categoryScope,
    collectionMode,
    sortBy,
    page,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    selectedBrands,
    onUrlSync,
  ]);

  // Brief simulated loading delay so skeleton cards are visible during search/filter transitions
  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, SKELETON_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [
    submittedQuery,
    categoryScope,
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
    page,
    pageSize,
    disableAutoCorrect,
  ]);

  const allCategories = useMemo(() => getCategoriesFromProducts(products), [products]);

  const scopedProducts = useMemo(() => {
    if (collectionMode === 'deals') {
      return products.filter(
        (p) => typeof p.discountPrice === 'number' && p.discountPrice < p.price
      );
    }
    if (collectionMode === 'bestsellers') {
      return products.filter((p) => p.isBestSeller || (p.reviewCount || 0) >= 500);
    }
    return products;
  }, [products, collectionMode]);

  const searchResults = useMemo(
    () =>
      executeCatalogSearch(scopedProducts, {
        query: submittedQuery,
        categoryScope,
        selectedCategories,
        selectedBrands,
        minPrice,
        maxPrice,
        minRating,
        inStockOnly,
        sortBy,
        page,
        pageSize,
        disableAutoCorrect,
      }),
    [
      scopedProducts,
      submittedQuery,
      categoryScope,
      selectedCategories,
      selectedBrands,
      minPrice,
      maxPrice,
      minRating,
      inStockOnly,
      sortBy,
      page,
      pageSize,
      disableAutoCorrect,
    ]
  );

  // Compute similar/popular fallback items whenever results are empty or fewer than 4
  const similarFallback = useMemo(() => {
    if (searchResults.total >= 4) {
      return { items: [], sourceStep: 'popular', matchedCategory: null };
    }
    const excludeIds = searchResults.items.map((p) => p.id);
    const fallbackScope =
      categoryScope !== 'All'
        ? categoryScope
        : selectedCategories[0] || 'All';

    return getSimilarProductsWithMeta(
      searchResults.effectiveQuery || submittedQuery,
      products,
      12,
      {
        excludeIds,
        categoryScope: fallbackScope,
      }
    );
  }, [
    products,
    searchResults.total,
    searchResults.items,
    searchResults.effectiveQuery,
    submittedQuery,
    categoryScope,
    selectedCategories,
  ]);

  const submitSearch = (nextQuery, nextScope = categoryScope) => {
    const cleaned = String(nextQuery || '').trim();
    setInputValue(cleaned);
    setSubmittedQuery(cleaned);
    setSearchQuery(cleaned);
    setCategoryScope(nextScope || 'All');
    setDisableAutoCorrect(false);
    setPage(1);
    if (cleaned) addSearch(cleaned);
  };

  const changeCategoryScope = (nextScope) => {
    setCategoryScope(nextScope);
    setSelectedCategories([]);
    setPage(1);
  };

  const toggleCategory = (categoryName) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((c) => c !== categoryName)
        : [...prev, categoryName]
    );
    setPage(1);
  };

  const toggleBrand = (brandName) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName]
    );
    setPage(1);
  };

  const applyPriceRange = (nextMin, nextMax) => {
    setMinPrice(nextMin);
    setMaxPrice(nextMax);
    setPage(1);
  };

  const changeMinRating = (ratingValue) => {
    setMinRating(ratingValue);
    setPage(1);
  };

  const toggleInStock = (checked) => {
    setInStockOnly(checked);
    setPage(1);
  };

  const changeSortBy = (nextSort) => {
    setSortBy(nextSort);
    setPage(1);
  };

  const changePageSize = (nextSize) => {
    setPageSize(nextSize);
    setPage(1);
  };

  const clearFilters = () => {
    setCategoryScope('All');
    setCollectionMode('');
    setSelectedCategories([]);
    setSelectedBrands([]);
    setMinPrice('');
    setMaxPrice('');
    setMinRating(0);
    setInStockOnly(false);
    setPage(1);
  };

  const resetAll = () => {
    clearFilters();
    setInputValue('');
    setSubmittedQuery('');
    setSearchQuery('');
    setDisableAutoCorrect(false);
    setSortBy('featured');
    setPage(1);
  };

  const activeChips = [];
  if (collectionMode === 'deals') {
    activeChips.push({
      key: 'mode-deals',
      label: "Today's Deals",
      onRemove: () => {
        setCollectionMode('');
        setPage(1);
      },
    });
  } else if (collectionMode === 'bestsellers') {
    activeChips.push({
      key: 'mode-bestsellers',
      label: 'Best Sellers',
      onRemove: () => {
        setCollectionMode('');
        setPage(1);
      },
    });
  }
  if (categoryScope && categoryScope !== 'All') {
    activeChips.push({
      key: `scope-${categoryScope}`,
      label: `Department: ${categoryScope}`,
      onRemove: () => changeCategoryScope('All'),
    });
  }
  selectedCategories.forEach((cat) => {
    activeChips.push({
      key: `cat-${cat}`,
      label: cat,
      onRemove: () => toggleCategory(cat),
    });
  });
  selectedBrands.forEach((brand) => {
    activeChips.push({
      key: `brand-${brand}`,
      label: `Brand: ${brand}`,
      onRemove: () => toggleBrand(brand),
    });
  });
  if (minPrice !== '' || maxPrice !== '') {
    const priceLabel =
      minPrice !== '' && maxPrice !== ''
        ? `₹${minPrice} - ₹${maxPrice}`
        : minPrice !== ''
          ? `₹${minPrice} & Above`
          : `Under ₹${maxPrice}`;
    activeChips.push({
      key: 'price-range',
      label: `Price: ${priceLabel}`,
      onRemove: () => applyPriceRange('', ''),
    });
  }
  if (minRating > 0) {
    activeChips.push({
      key: 'min-rating',
      label: `${minRating} ${minRating === 1 ? 'Star' : 'Stars'} & Up`,
      onRemove: () => changeMinRating(0),
    });
  }
  if (inStockOnly) {
    activeChips.push({
      key: 'in-stock',
      label: 'In Stock Only',
      onRemove: () => toggleInStock(false),
    });
  }

  return {
    inputValue,
    setInputValue,
    submittedQuery,
    categoryScope,
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
    viewMode,
    setViewMode,
    page,
    setPage,
    pageSize,
    isLoading,
    allCategories,
    similarFallback,
    searchResults,
    activeChips,
    hasActiveFilters: activeChips.length > 0,
    recentSearches,
    removeRecentSearch: removeSearch,
    clearRecentSearches: clearAll,
    submitSearch,
    changeCategoryScope,
    toggleCategory,
    toggleBrand,
    applyPriceRange,
    changeMinRating,
    toggleInStock,
    changeSortBy,
    changePageSize,
    clearFilters,
    resetAll,
    searchOriginalInstead: () => {
      setDisableAutoCorrect(true);
      setPage(1);
    },
  };
}
