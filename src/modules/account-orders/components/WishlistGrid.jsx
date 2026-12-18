import { useEffect, useMemo, useState } from 'react';
import { products } from '../../../shared/mockData/products.js';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import {
  PRIORITY_OPTIONS,
  PRIORITY_RANK,
  createWishlistItem,
  formatShortDate,
  getProductById,
  getUnitPrice,
  loadUserWishlists,
  saveUserWishlists,
} from '../utils/wishlistStorage.js';
import { WishlistProductModal } from './WishlistProductModal.jsx';
import {
  CompareProductsModal,
  ListSettingsModal,
  ShareListModal,
} from './WishlistModals.jsx';

export function WishlistGrid() {
  const { user, wishlist, toggleWishlist, addToCart } = useStore();
  const [lists, setLists] = useState(() => loadUserWishlists(user));
  const [activeListId, setActiveListId] = useState(() => {
    const initial = loadUserWishlists(user);
    return (initial.find((l) => l.isDefault) || initial[0])?.id || '';
  });

  // Toolbar states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [brandFilter, setBrandFilter] = useState('All');
  const [maxPriceFilter, setMaxPriceFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [purchasedFilter, setPurchasedFilter] = useState('All');
  const [sortBy, setSortBy] = useState('manual');
  const [viewMode, setViewMode] = useState('grid');

  // Selection, menus, modals & notifications
  const [selectedIds, setSelectedIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showCatalogue, setShowCatalogue] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [detailProductId, setDetailProductId] = useState(null);
  const [listModalMode, setListModalMode] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const [statusBanner, setStatusBanner] = useState(null);

  // Reload user-scoped wishlists when user changes
  useEffect(() => {
    const loaded = loadUserWishlists(user);
    setLists(loaded);
    setActiveListId((loaded.find((l) => l.isDefault) || loaded[0])?.id || '');
    setSelectedIds([]);
    setConfirmClear(false);
    setOpenMenuId(null);
  }, [user?.id]);

  // Persist lists to localStorage & keep StoreContext.wishlist counter in sync
  useEffect(() => {
    saveUserWishlists(user?.id || 'guest', lists);

    const uniqueProductIds = new Set();
    lists.forEach((list) => {
      list.items.forEach((item) => uniqueProductIds.add(item.productId));
    });

    const desiredProducts = Array.from(uniqueProductIds)
      .map((id) => getProductById(id))
      .filter(Boolean);

    const currentIds = new Set(wishlist.map((p) => p.id));
    desiredProducts.forEach((p) => {
      if (!currentIds.has(p.id)) {
        toggleWishlist(p);
      }
    });
    wishlist.forEach((p) => {
      if (!uniqueProductIds.has(p.id)) {
        toggleWishlist(p);
      }
    });
  }, [lists, user?.id]);

  const activeList = useMemo(
    () => lists.find((l) => l.id === activeListId) || lists[0],
    [lists, activeListId]
  );

  const updateLists = (updater) => {
    setLists((prev) =>
      updater(prev).map((list) => ({ ...list, updatedAt: new Date().toISOString() }))
    );
  };

  const updateActiveList = (updater) => {
    if (!activeList) return;
    updateLists((prev) =>
      prev.map((list) =>
        list.id === activeList.id ? updater(list) : list
      )
    );
  };

  // Resolve items with live product catalogue data
  const resolvedItems = useMemo(() => {
    if (!activeList) return [];
    return activeList.items.map((item) => ({
      item,
      product: getProductById(item.productId),
    }));
  }, [activeList]);

  // Filter options derived from active list
  const categories = useMemo(() => {
    const set = new Set(
      resolvedItems.map((r) => r.product?.category).filter(Boolean)
    );
    return ['All', ...Array.from(set)];
  }, [resolvedItems]);

  const brands = useMemo(() => {
    const set = new Set(
      resolvedItems.map((r) => r.product?.brand).filter(Boolean)
    );
    return ['All', ...Array.from(set)];
  }, [resolvedItems]);

  // Totals & price drop alerts
  const metrics = useMemo(() => {
    let totalValue = 0;
    let potentialSavings = 0;
    const priceDrops = [];

    resolvedItems.forEach(({ item, product }) => {
      if (!product) return;
      const qty = Math.max(1, item.desiredQty || 1);
      const current = getUnitPrice(product);
      totalValue += current * qty;

      if (product.price > current) {
        potentialSavings += (product.price - current) * qty;
      }
      if (current < item.savedPrice) {
        priceDrops.push({
          title: product.title,
          diff: (item.savedPrice - current).toFixed(2),
        });
      }
    });

    return {
      totalValue,
      potentialSavings,
      priceDrops,
    };
  }, [resolvedItems]);

  // Apply search, filters & sorting
  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const maxPrice = Number(maxPriceFilter);

    const filtered = resolvedItems.filter(({ item, product }) => {
      if (activeList?.isGiftList && !activeList.keepPurchasedItems && item.purchased) {
        return false;
      }

      const title = (product?.title || item.titleSnapshot || '').toLowerCase();
      const brand = (product?.brand || '').toLowerCase();
      const note = (item.note || '').toLowerCase();
      if (q && !title.includes(q) && !brand.includes(q) && !note.includes(q)) {
        return false;
      }

      if (categoryFilter !== 'All' && product?.category !== categoryFilter) {
        return false;
      }
      if (brandFilter !== 'All' && product?.brand !== brandFilter) {
        return false;
      }

      const unitPrice = product ? getUnitPrice(product) : item.savedPrice;
      if (maxPriceFilter && !Number.isNaN(maxPrice) && unitPrice > maxPrice) {
        return false;
      }

      if (availabilityFilter === 'In Stock' && (!product || product.stock <= 0)) {
        return false;
      }
      if (availabilityFilter === 'Out of Stock' && (!product || product.stock > 0)) {
        return false;
      }
      if (availabilityFilter === 'Discontinued' && product) {
        return false;
      }

      if (purchasedFilter === 'Purchased' && !item.purchased) {
        return false;
      }
      if (purchasedFilter === 'Unpurchased' && item.purchased) {
        return false;
      }

      return true;
    });

    if (sortBy === 'manual') return filtered;

    return [...filtered].sort((a, b) => {
      const priceA = a.product ? getUnitPrice(a.product) : a.item.savedPrice;
      const priceB = b.product ? getUnitPrice(b.product) : b.item.savedPrice;
      const discA = a.product
        ? ((a.product.price - priceA) / a.product.price) * 100
        : 0;
      const discB = b.product
        ? ((b.product.price - priceB) / b.product.price) * 100
        : 0;

      switch (sortBy) {
        case 'newest':
          return new Date(b.item.addedAt) - new Date(a.item.addedAt);
        case 'oldest':
          return new Date(a.item.addedAt) - new Date(b.item.addedAt);
        case 'price-asc':
          return priceA - priceB;
        case 'price-desc':
          return priceB - priceA;
        case 'priority':
          return (
            (PRIORITY_RANK[b.item.priority] || 0) -
            (PRIORITY_RANK[a.item.priority] || 0)
          );
        case 'rating':
          return (b.product?.rating || 0) - (a.product?.rating || 0);
        case 'discount':
          return discB - discA;
        default:
          return 0;
      }
    });
  }, [
    resolvedItems,
    activeList,
    searchQuery,
    categoryFilter,
    brandFilter,
    maxPriceFilter,
    availabilityFilter,
    purchasedFilter,
    sortBy,
  ]);

  // Handlers
  const handleToggleProductInActiveList = (product) => {
    if (!activeList) return;
    const exists = activeList.items.some((i) => i.productId === product.id);
    if (exists) {
      handleRemoveItem(product.id);
      return;
    }
    const newItem = createWishlistItem(product);
    updateActiveList((list) => ({
      ...list,
      items: [newItem, ...list.items],
    }));
    setStatusBanner({
      text: `Saved "${product.title}" to ${activeList.name}.`,
    });
  };

  const handleUpdateItem = (productId, patch) => {
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) =>
        item.productId === productId ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleRemoveItem = (productId) => {
    if (!activeList) return;
    const removed = activeList.items.find((i) => i.productId === productId);
    if (!removed) return;

    updateActiveList((list) => ({
      ...list,
      items: list.items.filter((i) => i.productId !== productId),
    }));
    setSelectedIds((prev) => prev.filter((id) => id !== productId));
    setOpenMenuId(null);

    const p = getProductById(productId);
    setStatusBanner({
      text: `Removed "${p?.title || removed.titleSnapshot || 'item'}" from ${activeList.name}.`,
      undoListId: activeList.id,
      undoItems: [removed],
    });
  };

  const handleUndoRemove = () => {
    if (!statusBanner?.undoItems?.length || !statusBanner.undoListId) return;
    const { undoListId, undoItems } = statusBanner;
    updateLists((prev) =>
      prev.map((list) => {
        if (list.id !== undoListId) return list;
        const existingIds = new Set(list.items.map((i) => i.productId));
        const toRestore = undoItems.filter((i) => !existingIds.has(i.productId));
        return { ...list, items: [...toRestore, ...list.items] };
      })
    );
    setStatusBanner({ text: 'Restored removed item(s) to wishlist.' });
  };

  const handleAddToCart = (item, product) => {
    if (!product || product.stock <= 0) return;
    addToCart(product, Math.max(1, item.desiredQty || 1), item.selectedVariants || {});
    setStatusBanner({
      text: `Added "${product.title}" (Qty: ${item.desiredQty || 1}) to cart.`,
    });
  };

  const handleMoveToCart = (item, product) => {
    if (!product || product.stock <= 0) return;
    addToCart(product, Math.max(1, item.desiredQty || 1), item.selectedVariants || {});
    updateActiveList((list) => ({
      ...list,
      items: list.items.filter((i) => i.productId !== item.productId),
    }));
    setSelectedIds((prev) => prev.filter((id) => id !== item.productId));
    setStatusBanner({
      text: `Moved "${product.title}" to your cart.`,
      undoListId: activeList.id,
      undoItems: [item],
    });
  };

  const handleAddAllAvailableToCart = () => {
    const available = visibleEntries.filter(
      ({ product }) => product && product.stock > 0
    );
    if (available.length === 0) return;
    available.forEach(({ item, product }) => {
      addToCart(product, Math.max(1, item.desiredQty || 1), item.selectedVariants || {});
    });
    setStatusBanner({
      text: `Added ${available.length} available item(s) to your cart.`,
    });
  };

  const handleRemoveSelected = () => {
    if (selectedIds.length === 0 || !activeList) return;
    const removed = activeList.items.filter((i) => selectedIds.includes(i.productId));
    updateActiveList((list) => ({
      ...list,
      items: list.items.filter((i) => !selectedIds.includes(i.productId)),
    }));
    setSelectedIds([]);
    setStatusBanner({
      text: `Removed ${removed.length} selected item(s).`,
      undoListId: activeList.id,
      undoItems: removed,
    });
  };

  const handleClearWishlist = () => {
    if (!activeList || activeList.items.length === 0) return;
    const removed = [...activeList.items];
    updateActiveList((list) => ({ ...list, items: [] }));
    setSelectedIds([]);
    setConfirmClear(false);
    setStatusBanner({
      text: `Cleared all ${removed.length} item(s) from ${activeList.name}.`,
      undoListId: activeList.id,
      undoItems: removed,
    });
  };

  const handleMoveOrCopyToList = (item, targetListId, mode) => {
    const targetList = lists.find((l) => l.id === targetListId);
    if (!targetList) return;
    const alreadyInTarget = targetList.items.some(
      (i) => i.productId === item.productId
    );

    updateLists((prev) =>
      prev.map((list) => {
        if (list.id === targetListId && !alreadyInTarget) {
          return { ...list, items: [{ ...item }, ...list.items] };
        }
        if (mode === 'move' && list.id === activeList.id) {
          return {
            ...list,
            items: list.items.filter((i) => i.productId !== item.productId),
          };
        }
        return list;
      })
    );

    setOpenMenuId(null);
    setStatusBanner({
      text: alreadyInTarget
        ? `Item is already in "${targetList.name}" (duplicates prevented).`
        : `${mode === 'move' ? 'Moved' : 'Copied'} item to "${targetList.name}".`,
    });
  };

  const handleReorderItem = (productId, direction) => {
    if (!activeList) return;
    const idx = activeList.items.findIndex((i) => i.productId === productId);
    const nextIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || nextIdx < 0 || nextIdx >= activeList.items.length) return;

    const reordered = [...activeList.items];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(nextIdx, 0, moved);
    updateActiveList((list) => ({ ...list, items: reordered }));
    setSortBy('manual');
    setOpenMenuId(null);
  };

  const handleSaveListModal = (formData) => {
    if (listModalMode === 'create') {
      const now = new Date().toISOString();
      const newList = {
        id: `wl-${Date.now()}`,
        ...formData,
        createdAt: now,
        updatedAt: now,
        items: [],
      };
      setLists((prev) => {
        const base = formData.isDefault
          ? prev.map((l) => ({ ...l, isDefault: false }))
          : prev;
        return [...base, newList];
      });
      setActiveListId(newList.id);
      setStatusBanner({ text: `Created wishlist "${newList.name}".` });
    } else if (activeList) {
      updateLists((prev) =>
        prev.map((l) => {
          if (l.id === activeList.id) {
            return { ...l, ...formData };
          }
          return formData.isDefault ? { ...l, isDefault: false } : l;
        })
      );
      setStatusBanner({ text: `Updated settings for "${formData.name}".` });
    }
    setListModalMode(null);
  };

  const handleDeleteList = (listId) => {
    if (lists.length <= 1) return;
    const deleted = lists.find((l) => l.id === listId);
    const remaining = lists.filter((l) => l.id !== listId);
    if (!remaining.some((l) => l.isDefault)) {
      remaining[0].isDefault = true;
    }
    setLists(remaining);
    setActiveListId(remaining[0].id);
    setListModalMode(null);
    setStatusBanner({ text: `Deleted wishlist "${deleted?.name || ''}".` });
  };

  // Similar products from catalogue based on categories in active list
  const similarProducts = useMemo(() => {
    const activeIds = new Set((activeList?.items || []).map((i) => i.productId));
    const activeCats = new Set(
      resolvedItems.map((r) => r.product?.category).filter(Boolean)
    );
    const matching = products.filter(
      (p) => !activeIds.has(p.id) && (activeCats.size === 0 || activeCats.has(p.category))
    );
    return (matching.length > 0 ? matching : products.filter((p) => !activeIds.has(p.id))).slice(
      0,
      4
    );
  }, [activeList, resolvedItems]);

  const activeItemIds = new Set((activeList?.items || []).map((i) => i.productId));
  const detailItem = activeList?.items.find((i) => i.productId === detailProductId) || null;
  const detailProduct = detailItem ? getProductById(detailItem.productId) : null;
  const selectedItemsForCompare = (activeList?.items || []).filter((i) =>
    selectedIds.includes(i.productId)
  );
  const otherLists = lists.filter((l) => l.id !== activeList?.id);

  return (
    <section className="ao-wl-shell" aria-label="Your Wishlists">
      {/* Top Amazon-inspired Wishlist Navigation */}
      <div className="ao-wl-topbar">
        <div className="ao-wl-topbar-left">
          <h3 className="ao-wl-heading">Your Lists</h3>
          <span className="ao-wl-meta-chip">
            Value: <strong>${metrics.totalValue.toFixed(2)}</strong>
          </span>
          {metrics.potentialSavings > 0 && (
            <span className="ao-wl-savings-chip">
              Potential Savings: <strong>${metrics.potentialSavings.toFixed(2)}</strong>
            </span>
          )}
        </div>

        <div className="ao-wl-topbar-actions">
          <button
            type="button"
            className="ao-wl-btn-yellow"
            onClick={() => setListModalMode('create')}
          >
            + Create List
          </button>
          <button
            type="button"
            className="ao-amz-btn-secondary"
            onClick={() => setShowShareModal(true)}
          >
            Share List
          </button>
          <button
            type="button"
            className="ao-amz-btn-secondary"
            onClick={() => setListModalMode('manage')}
          >
            Manage List
          </button>
          <button
            type="button"
            className="ao-amz-btn-secondary"
            onClick={() => setShowCatalogue((prev) => !prev)}
          >
            {showCatalogue ? 'Hide Catalogue' : '+ Add from Catalogue'}
          </button>
          {selectedItemsForCompare.length >= 2 && (
            <button
              type="button"
              className="ao-wl-btn-navy"
              onClick={() => setShowCompareModal(true)}
            >
              Compare ({selectedItemsForCompare.length})
            </button>
          )}
        </div>
      </div>

      {/* Price Drop In-App Notification */}
      {activeList?.notifyPriceDrop && metrics.priceDrops.length > 0 && (
        <div className="ao-wl-alert-bar" role="status">
          <span>
            <strong>Price Drop Alert:</strong> {metrics.priceDrops[0].title} dropped by $
            {metrics.priceDrops[0].diff} since you saved it!
          </span>
        </div>
      )}

      {/* Status & Undo Banner */}
      {statusBanner && (
        <div className="ao-alert ao-alert--success" role="status" style={{ marginBottom: '16px' }}>
          <span>{statusBanner.text}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {statusBanner.undoItems && (
              <button
                type="button"
                className="ao-amz-link"
                onClick={handleUndoRemove}
              >
                Undo
              </button>
            )}
            <button
              type="button"
              className="ao-alert-dismiss"
              aria-label="Dismiss notification"
              onClick={() => setStatusBanner(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Catalogue Browser Drawer for Adding/Removing via Heart Icons */}
      {showCatalogue && (
        <div className="ao-wl-catalogue-drawer">
          <div className="ao-wl-catalogue-head">
            <div>
              <strong>ShopSphere Product Catalogue</strong>
              <span className="ao-field-hint" style={{ marginLeft: '8px' }}>
                Click the heart icon to add or remove items in &ldquo;{activeList?.name}&rdquo;.
              </span>
            </div>
            <button
              type="button"
              className="ao-amz-link"
              onClick={() => setShowCatalogue(false)}
            >
              Close
            </button>
          </div>
          <div className="ao-wl-catalogue-grid">
            {products.map((product) => {
              const saved = activeItemIds.has(product.id);
              return (
                <div key={product.id} className="ao-wl-catalogue-card">
                  <img
                    src={product.images?.[0]}
                    alt={product.title}
                    className="ao-wl-catalogue-img"
                    loading="lazy"
                  />
                  <div className="ao-wl-catalogue-info">
                    <span className="ao-wl-catalogue-title">{product.title}</span>
                    <span className="ao-wl-catalogue-price">
                      ${getUnitPrice(product).toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`ao-wl-heart-btn ${saved ? 'ao-wl-heart-btn--active' : ''}`.trim()}
                    aria-label={saved ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
                    onClick={() => handleToggleProductInActiveList(product)}
                  >
                    {saved ? '♥' : '♡'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Split: Sidebar + Content */}
      <div className="ao-wl-layout">
        {/* Sidebar for switching between saved lists */}
        <aside className="ao-wl-sidebar" aria-label="Saved wishlists">
          <div className="ao-wl-sidebar-title">Saved Lists ({lists.length})</div>
          <ul className="ao-wl-list-nav">
            {lists.map((list) => {
              const isActive = list.id === activeList?.id;
              return (
                <li key={list.id}>
                  <button
                    type="button"
                    className={`ao-wl-list-btn ${isActive ? 'ao-wl-list-btn--active' : ''}`.trim()}
                    onClick={() => {
                      setActiveListId(list.id);
                      setSelectedIds([]);
                      setConfirmClear(false);
                    }}
                  >
                    <div className="ao-wl-list-btn-top">
                      <span className="ao-wl-list-name">{list.name}</span>
                      <span className="ao-wl-list-count">{list.items.length}</span>
                    </div>
                    <div className="ao-wl-list-btn-meta">
                      {list.isDefault && <span className="ao-wl-tag">Default</span>}
                      {list.isGiftList && <span className="ao-wl-tag ao-wl-tag--gift">Gift</span>}
                      <span>{list.privacy}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Active List Main Area */}
        <div className="ao-wl-main">
          {activeList && (
            <div className="ao-wl-list-banner">
              <div>
                <div className="ao-wl-list-title-row">
                  <h4 className="ao-wl-list-title">{activeList.name}</h4>
                  {activeList.isDefault && <span className="ao-wl-tag">Default</span>}
                  {activeList.isGiftList && (
                    <span className="ao-wl-tag ao-wl-tag--gift">
                      Gift List{activeList.occasion ? ` • ${activeList.occasion}` : ''}
                    </span>
                  )}
                  <span className="ao-wl-tag">{activeList.privacy}</span>
                </div>
                {activeList.description && (
                  <p className="ao-wl-list-desc">{activeList.description}</p>
                )}
                {activeList.isGiftList && activeList.recipientName && (
                  <p className="ao-wl-gift-summary">
                    Recipient: <strong>{activeList.recipientName}</strong>
                    {activeList.giftMessage ? ` — "${activeList.giftMessage}"` : ''}
                  </p>
                )}
                <div className="ao-wl-list-dates">
                  Created {formatShortDate(activeList.createdAt)} • Updated{' '}
                  {formatShortDate(activeList.updatedAt)}
                </div>
              </div>
            </div>
          )}

          {/* Search, Filters & Sort Bar */}
          <div className="ao-wl-toolbar">
            <input
              type="search"
              className="ao-input ao-wl-search"
              aria-label="Search within wishlist"
              placeholder="Search items, brands, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <select
              aria-label="Filter by category"
              className="ao-select ao-select--compact"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by brand"
              className="ao-select ao-select--compact"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Brands' : b}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={0}
              aria-label="Max price filter"
              className="ao-input ao-wl-maxprice"
              placeholder="Max $"
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(e.target.value)}
            />

            <select
              aria-label="Filter by availability"
              className="ao-select ao-select--compact"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
            >
              <option value="All">All Availability</option>
              <option value="In Stock">In Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Discontinued">Discontinued</option>
            </select>

            <select
              aria-label="Filter by purchased status"
              className="ao-select ao-select--compact"
              value={purchasedFilter}
              onChange={(e) => setPurchasedFilter(e.target.value)}
            >
              <option value="All">All Items</option>
              <option value="Unpurchased">Unpurchased</option>
              <option value="Purchased">Purchased</option>
            </select>

            <select
              aria-label="Sort wishlist"
              className="ao-select ao-select--compact"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="manual">Sort: Custom Order</option>
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="priority">Sort: Priority</option>
              <option value="rating">Sort: Highest Rating</option>
              <option value="discount">Sort: Biggest Discount</option>
            </select>

            <div className="ao-wl-view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`ao-wl-view-btn ${viewMode === 'grid' ? 'ao-wl-view-btn--active' : ''}`.trim()}
                onClick={() => setViewMode('grid')}
              >
                Grid
              </button>
              <button
                type="button"
                className={`ao-wl-view-btn ${viewMode === 'list' ? 'ao-wl-view-btn--active' : ''}`.trim()}
                onClick={() => setViewMode('list')}
              >
                List
              </button>
            </div>
          </div>

          {/* Bulk Action Bar */}
          {activeList && activeList.items.length > 0 && (
            <div className="ao-wl-bulk-bar">
              <div className="ao-wl-bulk-left">
                <label className="ao-checkbox-label" style={{ fontSize: '12px' }}>
                  <input
                    type="checkbox"
                    className="ao-checkbox"
                    checked={
                      visibleEntries.length > 0 &&
                      visibleEntries.every(({ item }) =>
                        selectedIds.includes(item.productId)
                      )
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(visibleEntries.map(({ item }) => item.productId));
                      } else {
                        setSelectedIds([]);
                      }
                    }}
                  />
                  Select All ({visibleEntries.length})
                </label>

                {selectedIds.length > 0 && (
                  <>
                    <button
                      type="button"
                      className="ao-amz-link"
                      onClick={handleRemoveSelected}
                    >
                      Remove Selected ({selectedIds.length})
                    </button>
                    {selectedItemsForCompare.length >= 2 && (
                      <button
                        type="button"
                        className="ao-amz-link"
                        onClick={() => setShowCompareModal(true)}
                      >
                        Compare Selected ({selectedItemsForCompare.length})
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="ao-wl-bulk-right">
                <button
                  type="button"
                  className="ao-amz-btn-secondary ao-amz-btn-xs"
                  onClick={handleAddAllAvailableToCart}
                >
                  Add All Available to Cart
                </button>
                {confirmClear ? (
                  <span className="ao-wl-clear-confirm">
                    <span>Clear all items?</span>
                    <button
                      type="button"
                      className="ao-amz-btn-danger ao-amz-btn-xs"
                      onClick={handleClearWishlist}
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      className="ao-amz-btn-secondary ao-amz-btn-xs"
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    className="ao-wl-link-danger"
                    onClick={() => setConfirmClear(true)}
                  >
                    Clear Wishlist
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Empty / Filtered Empty / Product Grid or List */}
          {activeList?.items.length === 0 ? (
            <div className="ao-wl-empty">
              <h4 className="ao-empty-title">This wishlist is empty</h4>
              <p className="ao-empty-desc">
                Save products you love by clicking the heart icon in our product catalogue.
              </p>
              <button
                type="button"
                className="ao-wl-btn-yellow"
                onClick={() => setShowCatalogue(true)}
              >
                Continue Shopping
              </button>
            </div>
          ) : visibleEntries.length === 0 ? (
            <div className="ao-wl-empty">
              <h4 className="ao-empty-title">No items match your filters</h4>
              <p className="ao-empty-desc">
                Try clearing your search or filter selections.
              </p>
              <button
                type="button"
                className="ao-amz-btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('All');
                  setBrandFilter('All');
                  setMaxPriceFilter('');
                  setAvailabilityFilter('All');
                  setPurchasedFilter('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div
              className={
                viewMode === 'list' ? 'ao-wl-list-view' : 'ao-wl-grid-view'
              }
            >
              {visibleEntries.map(({ item, product }, index) => {
                const isDiscontinued = !product;
                const unitPrice = product ? getUnitPrice(product) : item.savedPrice;
                const hasDiscount =
                  product &&
                  typeof product.discountPrice === 'number' &&
                  product.discountPrice < product.price;
                const discountPct = hasDiscount
                  ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
                  : 0;
                const hasPriceDrop = !isDiscontinued && unitPrice < item.savedPrice;
                const inStock = !isDiscontinued && (product.stock ?? 0) > 0;
                const remainingQty = Math.max(
                  0,
                  (item.desiredQty || 1) - (item.purchasedQty || 0)
                );
                const isSelected = selectedIds.includes(item.productId);

                return (
                  <article
                    key={item.productId}
                    className={`ao-wl-card ${
                      viewMode === 'list' ? 'ao-wl-card--list' : ''
                    } ${item.purchased ? 'ao-wl-card--purchased' : ''}`.trim()}
                  >
                    <div className="ao-wl-card-top-controls">
                      <input
                        type="checkbox"
                        className="ao-checkbox"
                        aria-label={`Select ${product?.title || item.titleSnapshot}`}
                        checked={isSelected}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds((prev) => [...prev, item.productId]);
                          } else {
                            setSelectedIds((prev) =>
                              prev.filter((id) => id !== item.productId)
                            );
                          }
                        }}
                      />

                      <div className="ao-wl-card-top-right">
                        <button
                          type="button"
                          className="ao-wl-heart-btn ao-wl-heart-btn--active"
                          aria-label={`Remove ${product?.title || item.titleSnapshot} from wishlist`}
                          onClick={() => handleRemoveItem(item.productId)}
                        >
                          ♥
                        </button>

                        <div className="ao-wl-menu-wrap">
                          <button
                            type="button"
                            className="ao-wl-dots-btn"
                            aria-label="More product actions"
                            aria-expanded={openMenuId === item.productId}
                            onClick={() =>
                              setOpenMenuId(
                                openMenuId === item.productId ? null : item.productId
                              )
                            }
                          >
                            ⋮
                          </button>

                          {openMenuId === item.productId && (
                            <div className="ao-wl-menu" role="menu">
                              <button
                                type="button"
                                className="ao-wl-menu-item"
                                onClick={() => {
                                  setDetailProductId(item.productId);
                                  setOpenMenuId(null);
                                }}
                              >
                                View Full Details
                              </button>
                              <button
                                type="button"
                                className="ao-wl-menu-item"
                                onClick={() => {
                                  handleUpdateItem(item.productId, {
                                    purchased: !item.purchased,
                                    purchasedQty: !item.purchased
                                      ? item.desiredQty
                                      : 0,
                                  });
                                  setOpenMenuId(null);
                                }}
                              >
                                {item.purchased
                                  ? 'Mark as Unpurchased'
                                  : 'Mark as Purchased'}
                              </button>
                              <button
                                type="button"
                                className="ao-wl-menu-item"
                                disabled={index === 0}
                                onClick={() => handleReorderItem(item.productId, 'up')}
                              >
                                Move Up
                              </button>
                              <button
                                type="button"
                                className="ao-wl-menu-item"
                                disabled={index === visibleEntries.length - 1}
                                onClick={() => handleReorderItem(item.productId, 'down')}
                              >
                                Move Down
                              </button>
                              {otherLists.map((target) => (
                                <button
                                  key={`move-${target.id}`}
                                  type="button"
                                  className="ao-wl-menu-item"
                                  onClick={() =>
                                    handleMoveOrCopyToList(item, target.id, 'move')
                                  }
                                >
                                  Move to {target.name}
                                </button>
                              ))}
                              {otherLists.map((target) => (
                                <button
                                  key={`copy-${target.id}`}
                                  type="button"
                                  className="ao-wl-menu-item"
                                  onClick={() =>
                                    handleMoveOrCopyToList(item, target.id, 'copy')
                                  }
                                >
                                  Copy to {target.name}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="ao-wl-media-btn"
                      onClick={() => setDetailProductId(item.productId)}
                      aria-label={`Open details for ${product?.title || item.titleSnapshot}`}
                    >
                      {product?.images?.[0] && !failedImages[item.productId] ? (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="ao-wl-img"
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [item.productId]: true,
                            }))
                          }
                        />
                      ) : (
                        <div className="ao-wl-img-fallback">
                          {isDiscontinued ? 'Discontinued' : product.brand}
                        </div>
                      )}
                      {hasDiscount && (
                        <span className="ao-wl-discount-pill">-{discountPct}%</span>
                      )}
                    </button>

                    <div className="ao-wl-card-body">
                      <div className="ao-wl-brand-row">
                        <span className="ao-wl-brand">
                          {product?.brand || 'Discontinued'}
                        </span>
                        <span
                          className={`ao-wl-stock ${
                            inStock ? 'ao-wl-stock--in' : 'ao-wl-stock--out'
                          }`.trim()}
                        >
                          {isDiscontinued
                            ? 'Discontinued'
                            : inStock
                            ? 'In Stock'
                            : 'Out of Stock'}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="ao-wl-title-link"
                        onClick={() => setDetailProductId(item.productId)}
                      >
                        {product?.title || item.titleSnapshot}
                      </button>

                      {typeof product?.rating === 'number' && (
                        <div className="ao-wl-rating">
                          <span className="ao-wl-stars">★ {product.rating.toFixed(1)}</span>
                          <span className="ao-wl-reviews">
                            ({product.reviewCount.toLocaleString()})
                          </span>
                        </div>
                      )}

                      <div className="ao-wl-price-block">
                        <span className="ao-wl-price-now">${unitPrice.toFixed(2)}</span>
                        {hasDiscount && (
                          <span className="ao-wl-price-was">${product.price.toFixed(2)}</span>
                        )}
                        {hasPriceDrop && (
                          <span className="ao-wl-price-drop-badge">
                            -${(item.savedPrice - unitPrice).toFixed(2)} drop
                          </span>
                        )}
                      </div>

                      {Array.isArray(product?.variants) && product.variants.length > 0 && (
                        <div className="ao-wl-variants-box">
                          {product.variants.map((variant) => (
                            <label key={variant.label} className="ao-wl-variant-row">
                              <span>{variant.label}</span>
                              <select
                                className="ao-select ao-select--compact"
                                value={
                                  item.selectedVariants?.[variant.label] ||
                                  variant.options[0]
                                }
                                onChange={(e) =>
                                  handleUpdateItem(item.productId, {
                                    selectedVariants: {
                                      ...(item.selectedVariants || {}),
                                      [variant.label]: e.target.value,
                                    },
                                  })
                                }
                              >
                                {variant.options.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </label>
                          ))}
                        </div>
                      )}

                      <div className="ao-wl-item-controls">
                        <label className="ao-wl-mini-field">
                          <span>Priority</span>
                          <select
                            className="ao-select ao-select--compact"
                            value={item.priority}
                            onChange={(e) =>
                              handleUpdateItem(item.productId, {
                                priority: e.target.value,
                              })
                            }
                          >
                            {PRIORITY_OPTIONS.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="ao-wl-mini-field">
                          <span>Qty</span>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            className="ao-input ao-wl-qty-input"
                            value={item.desiredQty}
                            onChange={(e) =>
                              handleUpdateItem(item.productId, {
                                desiredQty: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                          />
                        </label>
                      </div>

                      <input
                        type="text"
                        className="ao-input ao-wl-note-input"
                        aria-label={`Personal note for ${product?.title || item.titleSnapshot}`}
                        placeholder="Add note or comment..."
                        value={item.note}
                        onChange={(e) =>
                          handleUpdateItem(item.productId, { note: e.target.value })
                        }
                      />

                      <div className="ao-wl-item-footer-meta">
                        <span>Added {formatShortDate(item.addedAt)}</span>
                        {(activeList.isGiftList || item.purchased) && (
                          <span>
                            {item.purchased
                              ? 'Purchased ✓'
                              : `Remaining: ${remainingQty}`}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="ao-wl-card-actions">
                      <button
                        type="button"
                        className="ao-wl-btn-yellow ao-wl-action-main"
                        disabled={!inStock}
                        onClick={() => handleAddToCart(item, product)}
                      >
                        Add to Cart
                      </button>
                      <button
                        type="button"
                        className="ao-amz-btn-secondary ao-amz-btn-xs"
                        disabled={!inStock}
                        onClick={() => handleMoveToCart(item, product)}
                      >
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        className="ao-wl-link-danger"
                        onClick={() => handleRemoveItem(item.productId)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Similar Products from Catalogue */}
          {similarProducts.length > 0 && (
            <div className="ao-wl-similar-section">
              <h4 className="ao-wl-similar-title">Similar Products You Might Like</h4>
              <div className="ao-wl-similar-grid">
                {similarProducts.map((sim) => (
                  <div key={sim.id} className="ao-wl-similar-card">
                    <img
                      src={sim.images?.[0]}
                      alt={sim.title}
                      className="ao-wl-similar-img"
                      loading="lazy"
                    />
                    <div className="ao-wl-similar-info">
                      <span className="ao-wl-similar-name">{sim.title}</span>
                      <span className="ao-wl-similar-price">
                        ${getUnitPrice(sim).toFixed(2)} • ★ {sim.rating.toFixed(1)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="ao-wl-heart-btn"
                      aria-label={`Save ${sim.title} to wishlist`}
                      onClick={() => handleToggleProductInActiveList(sim)}
                    >
                      ♡
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {detailItem && (
        <WishlistProductModal
          item={detailItem}
          product={detailProduct}
          onClose={() => setDetailProductId(null)}
          onUpdateItem={handleUpdateItem}
          onAddToCart={handleAddToCart}
          onMoveToCart={handleMoveToCart}
          onRemoveItem={handleRemoveItem}
        />
      )}

      {listModalMode && (
        <ListSettingsModal
          mode={listModalMode}
          list={activeList}
          canDelete={lists.length > 1}
          onClose={() => setListModalMode(null)}
          onSave={handleSaveListModal}
          onDelete={handleDeleteList}
        />
      )}

      {showShareModal && activeList && (
        <ShareListModal
          list={activeList}
          onClose={() => setShowShareModal(false)}
          onUpdateSettings={(patch) =>
            updateActiveList((list) => ({ ...list, ...patch }))
          }
        />
      )}

      {showCompareModal && (
        <CompareProductsModal
          items={selectedItemsForCompare}
          onClose={() => setShowCompareModal(false)}
          onAddToCart={handleAddToCart}
          onAddAlternative={(alt) => {
            handleToggleProductInActiveList(alt);
          }}
        />
      )}
    </section>
  );
}

export default WishlistGrid;
