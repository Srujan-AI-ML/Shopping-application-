import React, { useRef } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons.jsx';
import { ProductCard } from './ProductCard.jsx';

/**
 * @param {Object} props
 * @param {string} [props.id]
 * @param {string} props.title
 * @param {string} [props.actionLabel]
 * @param {any[]} props.products
 * @param {string} [props.currencyCode]
 * @param {() => void} [props.onActionClick]
 * @param {(product: any) => void} props.onAddToCart
 * @param {(product: any) => void} [props.onSelectProduct]
 */
export function ProductScroller({
  id,
  title,
  actionLabel = 'See all deals',
  products,
  currencyCode = 'INR',
  onActionClick,
  onAddToCart,
  onSelectProduct,
}) {
  const trackRef = useRef(null);

  const scrollByAmount = (direction) => {
    const node = trackRef.current;
    if (!node) return;
    const distance = Math.max(260, Math.floor(node.clientWidth * 0.78));
    node.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section id={id} className="hn-scroller-section" aria-label={title}>
      <div className="hn-scroller-header">
        <div className="hn-scroller-heading">
          <h3 className="hn-scroller-title">{title}</h3>
          {onActionClick && (
            <button type="button" className="hn-card-link" onClick={onActionClick}>
              {actionLabel}
            </button>
          )}
        </div>
      </div>

      <div className="hn-scroller-wrap">
        <button
          type="button"
          className="hn-scroller-arrow hn-scroller-arrow-prev"
          aria-label={`Scroll ${title} left`}
          onClick={() => scrollByAmount(-1)}
        >
          <ChevronLeftIcon size={24} />
        </button>

        <div className="hn-scroller-track" ref={trackRef}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currencyCode={currencyCode}
              onAddToCart={onAddToCart}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>

        <button
          type="button"
          className="hn-scroller-arrow hn-scroller-arrow-next"
          aria-label={`Scroll ${title} right`}
          onClick={() => scrollByAmount(1)}
        >
          <ChevronRightIcon size={24} />
        </button>
      </div>
    </section>
  );
}

export default ProductScroller;
