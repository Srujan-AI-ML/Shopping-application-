import React from 'react';

export function ProductDetail() {
  return React.createElement(
    'section',
    { 'data-module': 'product-detail' },
    React.createElement('h2', null, 'Product Detail'),
    React.createElement('p', null, 'Placeholder component for the product-detail module.')
  );
}

export default ProductDetail;
