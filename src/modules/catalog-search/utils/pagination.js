/**
 * Pagination slicing and ellipsis page-range helpers.
 */

/**
 * Slices a sorted result list into the requested page and returns range metadata.
 * @param {Array<object>} sortedProducts
 * @param {number} page
 * @param {number} pageSize
 */
export function paginateItems(sortedProducts, page = 1, pageSize = 24) {
  const total = sortedProducts.length;
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safePageSize;
  const items = sortedProducts.slice(startIndex, startIndex + safePageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
    startItem: total === 0 ? 0 : startIndex + 1,
    endItem: total === 0 ? 0 : startIndex + items.length,
  };
}

/**
 * Builds an array of page numbers and 'ellipsis' markers for pagination UI.
 * @param {number} currentPage
 * @param {number} totalPages
 * @returns {Array<number | 'ellipsis'>}
 */
export function buildPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);

  return pages;
}
