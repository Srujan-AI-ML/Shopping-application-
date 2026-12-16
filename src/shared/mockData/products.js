export const products = [
  {
    id: 'prod-001',
    title: 'Sony WH-1000XM5 Wireless Industry Leading Noise Canceling Headphones',
    brand: 'Sony',
    category: 'Electronics',
    price: 399.99,
    discountPrice: 328.00,
    rating: 4.8,
    reviewCount: 14820,
    stock: 42,
    images: [
      'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Black', 'Silver', 'Midnight Blue'] },
    ],
    description:
      'Industry-leading noise cancellation powered by two processors controlling eight microphones, crystal-clear hands-free calling, and up to 30 hours of battery life.',
  },
  {
    id: 'prod-002',
    title: 'Apple MacBook Air 13.6" Laptop with M3 Chip (8GB RAM, 256GB SSD)',
    brand: 'Apple',
    category: 'Computers & Accessories',
    price: 1099.00,
    discountPrice: 949.00,
    rating: 4.9,
    reviewCount: 6412,
    stock: 18,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Midnight', 'Starlight', 'Space Gray', 'Silver'] },
      { label: 'Storage', options: ['256GB', '512GB'] },
    ],
    description:
      'Supercharged by the M3 chip, the 13.6-inch MacBook Air features a brilliant Liquid Retina display, up to 18 hours of battery life, and a silent fanless design.',
  },
  {
    id: 'prod-003',
    title: 'Logitech MX Master 3S Wireless Performance Mouse with Ultra-Fast Scrolling',
    brand: 'Logitech',
    category: 'Computers & Accessories',
    price: 99.99,
    discountPrice: 84.99,
    rating: 4.7,
    reviewCount: 9310,
    stock: 115,
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Graphite', 'Pale Gray'] },
    ],
    description:
      'Ergonomic wireless mouse with an 8000 DPI track-on-glass sensor, quiet clicks, and MagSpeed electromagnetic scrolling across up to 3 devices.',
  },
  {
    id: 'prod-004',
    title: 'Kindle Paperwhite (16 GB) – 6.8" Glare-Free Display & Adjustable Warm Light',
    brand: 'Amazon',
    category: 'Electronics',
    price: 149.99,
    discountPrice: 124.99,
    rating: 4.8,
    reviewCount: 38240,
    stock: 74,
    images: [
      'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Black', 'Agave Green', 'Denim'] },
      { label: 'Edition', options: ['With Lockscreen Ads', 'Without Lockscreen Ads'] },
    ],
    description:
      'Purpose-built for reading with a 300 ppi glare-free display, waterproof IPX8 design, USB-C charging, and up to 10 weeks of battery life.',
  },
  {
    id: 'prod-005',
    title: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker, Slow Cooker, 6 Quart',
    brand: 'Instant Pot',
    category: 'Home & Kitchen',
    price: 99.95,
    discountPrice: 79.95,
    rating: 4.7,
    reviewCount: 54120,
    stock: 63,
    images: [
      'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Size', options: ['3 Quart', '6 Quart', '8 Quart'] },
    ],
    description:
      '7-in-1 functionality: pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer with 13 customizable smart programs.',
  },
  {
    id: 'prod-006',
    title: 'Nespresso VertuoPlus Coffee and Espresso Machine by Breville',
    brand: 'Nespresso',
    category: 'Home & Kitchen',
    price: 199.00,
    discountPrice: 149.00,
    rating: 4.6,
    reviewCount: 11290,
    stock: 29,
    images: [
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Matte Black', 'Silver', 'Ink Black'] },
    ],
    description:
      'Brews 5 cup sizes from espresso to Alto with Centrifusion extraction technology, rapid 25-second heat-up, and an automatic capsule ejection system.',
  },
  {
    id: 'prod-007',
    title: 'Nike Men\'s Air Zoom Pegasus 40 Running Shoes',
    brand: 'Nike',
    category: 'Sports & Outdoors',
    price: 130.00,
    discountPrice: 104.99,
    rating: 4.6,
    reviewCount: 4180,
    stock: 52,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Black/White', 'Crimson/Volt', 'Navy/Gray'] },
      { label: 'Size', options: ['8', '9', '10', '11', '12'] },
    ],
    description:
      'Springy ride for any run with dual Zoom Air units, React foam midsole for responsive cushioning, and breathable engineered mesh upper.',
  },
  {
    id: 'prod-008',
    title: 'Hydro Flask Wide Mouth Vacuum Insulated Stainless Steel Water Bottle (32 oz)',
    brand: 'Hydro Flask',
    category: 'Sports & Outdoors',
    price: 44.95,
    discountPrice: 35.96,
    rating: 4.9,
    reviewCount: 22950,
    stock: 190,
    images: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Obsidian', 'Pacific', 'Alpine', 'Mesa'] },
      { label: 'Capacity', options: ['24 oz', '32 oz', '40 oz'] },
    ],
    description:
      'TempShield double-wall vacuum insulation keeps beverages cold up to 24 hours and hot up to 12 hours. BPA-free, dishwasher safe, with Flex Straw Cap.',
  },
  {
    id: 'prod-009',
    title: 'Levi\'s Men\'s 511 Slim Fit Stretch Jeans',
    brand: 'Levi\'s',
    category: 'Fashion',
    price: 69.50,
    discountPrice: 49.99,
    rating: 4.5,
    reviewCount: 18430,
    stock: 88,
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Wash', options: ['Dark Indigo', 'Black', 'Medium Stonewash'] },
      { label: 'Size', options: ['30x30', '32x30', '32x32', '34x32'] },
    ],
    description:
      'Modern slim fit with room to move, crafted from Levi\'s Flex stretch denim for all-day comfort and classic five-pocket styling.',
  },
  {
    id: 'prod-010',
    title: 'Fjällräven Kånken Classic Backpack for Everyday & Travel (16L)',
    brand: 'Fjällräven',
    category: 'Fashion',
    price: 90.00,
    discountPrice: 76.50,
    rating: 4.8,
    reviewCount: 15320,
    stock: 47,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Ochre', 'Graphite', 'Forest Green', 'Frost Green'] },
    ],
    description:
      'Iconic Scandinavian daypack made from water-resistant Vinylon F fabric with a removable seat pad, two side pockets, and front zippered compartment.',
  },
  {
    id: 'prod-011',
    title: 'Samsung 27" Odyssey G5 QHD 165Hz 1ms Curved Gaming Monitor',
    brand: 'Samsung',
    category: 'Computers & Accessories',
    price: 329.99,
    discountPrice: 249.99,
    rating: 4.6,
    reviewCount: 5190,
    stock: 23,
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Size', options: ['27-Inch', '32-Inch'] },
    ],
    description:
      '1000R curved QHD (2560x1440) display with 165Hz refresh rate, 1ms MPRT response time, AMD FreeSync Premium, and HDR10 support.',
  },
  {
    id: 'prod-012',
    title: 'Anker 737 Power Bank (PowerCore 24K) 140W 3-Port Portable Charger',
    brand: 'Anker',
    category: 'Electronics',
    price: 149.99,
    discountPrice: 109.99,
    rating: 4.8,
    reviewCount: 7840,
    stock: 64,
    images: [
      'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Black'] },
    ],
    description:
      'Ultra-powerful two-way charging with 140W USB-C PD 3.1 output, 24,000mAh capacity, and a smart digital display showing real-time wattage and recharge time.',
  },
  {
    id: 'prod-013',
    title: 'Dyson V11 Origin Cordless Stick Vacuum Cleaner',
    brand: 'Dyson',
    category: 'Home & Kitchen',
    price: 569.99,
    discountPrice: 449.99,
    rating: 4.7,
    reviewCount: 8920,
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Color', options: ['Nickel/Blue'] },
    ],
    description:
      'Fade-free suction power with Motorbar cleaner head that de-tangles hair, LCD screen reporting run time, and up to 60 minutes of cordless cleaning.',
  },
  {
    id: 'prod-014',
    title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones',
    brand: 'Avery',
    category: 'Books',
    price: 27.00,
    discountPrice: 14.99,
    rating: 4.9,
    reviewCount: 124500,
    stock: 310,
    images: [
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Format', options: ['Hardcover', 'Paperback', 'Kindle'] },
    ],
    description:
      'New York Times bestseller by James Clear offering a practical framework for improving every day through tiny changes and habit systems.',
  },
  {
    id: 'prod-015',
    title: 'CeraVe Moisturizing Cream for Dry to Very Dry Skin (19 oz)',
    brand: 'CeraVe',
    category: 'Beauty & Personal Care',
    price: 19.99,
    discountPrice: 16.48,
    rating: 4.8,
    reviewCount: 96400,
    stock: 210,
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    ],
    variants: [
      { label: 'Size', options: ['16 oz', '19 oz'] },
    ],
    description:
      'Developed with dermatologists, formulated with 3 essential ceramides and hyaluronic acid to hydrate and restore the protective skin barrier.',
  },
];
