import { products as sharedProducts } from '../../../shared/mockData/products.js';

export const LANGUAGES = [
  { code: 'EN', label: 'English', shortLabel: 'EN', flag: '🇺🇸', greeting: 'Hello', signInPrompt: 'Sign in' },
  { code: 'HI', label: 'हिन्दी (Hindi)', shortLabel: 'HI', flag: '🇮🇳', greeting: 'नमस्ते', signInPrompt: 'साइन इन करें' },
  { code: 'TE', label: 'తెలుగు (Telugu)', shortLabel: 'TE', flag: '🇮🇳', greeting: 'నమస్కారం', signInPrompt: 'సైన్ ఇన్ చేయండి' },
];

export const CURRENCIES = [
  { code: 'USD', label: 'USD - U.S. Dollar ($)' },
  { code: 'INR', label: 'INR - Indian Rupee (₹)' },
];

export const DEFAULT_LOCATION = {
  id: 'addr-default',
  name: 'Alex',
  city: 'Seattle',
  state: 'WA',
  postalCode: '98101',
  country: 'United States',
  label: 'Home',
};

export const SAVED_ADDRESSES = [
  DEFAULT_LOCATION,
  {
    id: 'addr-hyderabad',
    name: 'Alex',
    city: 'Hyderabad',
    state: 'TS',
    postalCode: '500081',
    country: 'India',
    label: 'Work',
  },
  {
    id: 'addr-bengaluru',
    name: 'Alex',
    city: 'Bengaluru',
    state: 'KA',
    postalCode: '560001',
    country: 'India',
    label: 'Family',
  },
  {
    id: 'addr-austin',
    name: 'Alex',
    city: 'Austin',
    state: 'TX',
    postalCode: '78701',
    country: 'United States',
    label: 'Weekend',
  },
];

export const SEARCH_CATEGORIES = [
  'All',
  'Electronics',
  'Books',
  'Fashion',
  'Home & Kitchen',
  'Appliances',
  'Computers',
];

export const QUICK_LINKS = [
  { id: 'deals', label: "Today's Deals", filter: { mode: 'deals' } },
  { id: 'best-sellers', label: 'Best Sellers', filter: { mode: 'bestsellers' } },
  { id: 'mobiles', label: 'Mobiles', filter: { category: 'Mobiles' } },
  { id: 'electronics', label: 'Electronics', filter: { category: 'Electronics' } },
  { id: 'customer-service', label: 'Customer Service', filter: { action: 'footer' } },
  { id: 'home-kitchen', label: 'Home & Kitchen', filter: { category: 'Home & Kitchen' } },
  { id: 'fashion', label: 'Fashion', filter: { category: 'Fashion' } },
  { id: 'new-releases', label: 'New Releases', filter: { mode: 'new' } },
  { id: 'appliances', label: 'Appliances', filter: { category: 'Appliances' } },
  { id: 'computers', label: 'Computers', filter: { category: 'Computers' } },
  { id: 'books', label: 'Books', filter: { category: 'Books' } },
  { id: 'gift-cards', label: 'Gift Cards', filter: { mode: 'deals' } },
];

export const DRAWER_TRENDING = [
  { id: 'best-sellers', label: 'Best Sellers', filter: { mode: 'bestsellers' } },
  { id: 'new-releases', label: 'New Releases', filter: { mode: 'new' } },
  { id: 'movers-shakers', label: 'Movers & Shakers', filter: { mode: 'deals' } },
];

export const DRAWER_CATEGORIES = [
  {
    id: 'electronics',
    label: 'Electronics',
    category: 'Electronics',
    subItems: ['Headphones & Audio', 'E-Readers & Tablets', 'Power Banks & Chargers', 'Smart Accessories'],
  },
  {
    id: 'computers',
    label: 'Computers',
    category: 'Computers',
    subItems: ['Laptops & Ultrabooks', 'Monitors & Displays', 'Keyboards & Mice', 'Storage & Drives'],
  },
  {
    id: 'fashion',
    label: 'Fashion',
    category: 'Fashion',
    subItems: ['Men Apparel', 'Backpacks & Travel', 'Footwear & Activewear', 'Daily Essentials'],
  },
  {
    id: 'home-kitchen',
    label: 'Home & Kitchen',
    category: 'Home & Kitchen',
    subItems: ['Kitchen Appliances', 'Coffee & Espresso', 'Floor Care & Vacuums', 'Home Décor'],
  },
];

export const EXTRA_PRODUCTS = [
  {
    id: 'hn-prod-101',
    title: 'Samsung Galaxy S24 Ultra 5G (256GB, Titanium Gray) Unlocked Smartphone',
    brand: 'Samsung',
    category: 'Mobiles',
    price: 1299.99,
    discountPrice: 1049.99,
    rating: 4.8,
    reviewCount: 9420,
    stock: 26,
    dealLabel: 'Limited time deal',
    tag: 'Best Seller',
    images: [
      'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'hn-prod-102',
    title: 'Apple iPhone 15 (128GB) with Dynamic Island & 48MP Main Camera',
    brand: 'Apple',
    category: 'Mobiles',
    price: 799.0,
    discountPrice: 699.0,
    rating: 4.8,
    reviewCount: 15810,
    stock: 41,
    dealLabel: 'Deal of the Day',
    tag: 'New Release',
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'hn-prod-103',
    title: 'LG 7.0 Cu. Ft. Smart Front Load Washer & Inverter Heat Pump Dryer',
    brand: 'LG',
    category: 'Appliances',
    price: 899.0,
    discountPrice: 679.0,
    rating: 4.6,
    reviewCount: 3120,
    stock: 11,
    dealLabel: 'Top Deal',
    tag: 'New Release',
    images: [
      'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'hn-prod-104',
    title: 'Breville Barista Express Digital Air Fryer & Convection Oven',
    brand: 'Breville',
    category: 'Appliances',
    price: 279.95,
    discountPrice: 199.95,
    rating: 4.7,
    reviewCount: 6890,
    stock: 34,
    dealLabel: 'Limited time deal',
    tag: 'Best Seller',
    images: [
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'hn-prod-105',
    title: 'Bose SoundLink Flex Bluetooth Portable Waterproof Speaker',
    brand: 'Bose',
    category: 'Electronics',
    price: 149.0,
    discountPrice: 112.0,
    rating: 4.8,
    reviewCount: 11430,
    stock: 57,
    dealLabel: 'Flash Deal',
    tag: 'Best Seller',
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 'hn-prod-106',
    title: 'Keychron K2 Wireless Mechanical Keyboard with Hot-Swappable Switches',
    brand: 'Keychron',
    category: 'Computers',
    price: 99.0,
    discountPrice: 74.99,
    rating: 4.7,
    reviewCount: 4510,
    stock: 48,
    dealLabel: 'Limited time deal',
    tag: 'New Release',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    ],
  },
];

export const ALL_PRODUCTS = [
  ...sharedProducts.map((product, index) => ({
    ...product,
    dealLabel:
      index % 3 === 0
        ? 'Limited time deal'
        : index % 3 === 1
          ? 'Deal of the Day'
          : 'Top Deal',
    tag: index % 2 === 0 ? 'Best Seller' : 'New Release',
  })),
  ...EXTRA_PRODUCTS,
];

export const HERO_SLIDES = [
  {
    id: 'slide-electronics',
    eyebrow: 'Great Electronics Fest',
    title: 'Upgrade Your Tech. Save Up to 40%.',
    subtitle: 'Noise-canceling headphones, flagship smartphones, and smart accessories with fast delivery.',
    cta: 'Shop Electronics',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(19, 25, 33, 0.92) 0%, rgba(19, 25, 33, 0.65) 45%, rgba(19, 25, 33, 0.15) 100%)',
  },
  {
    id: 'slide-home',
    eyebrow: 'Home & Kitchen Refresh',
    title: 'Smart Appliances for Everyday Living',
    subtitle: 'Espresso brewers, pressure cookers, and cordless floor care built to simplify your routine.',
    cta: 'Explore Home & Kitchen',
    category: 'Home & Kitchen',
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.58) 48%, rgba(15, 23, 42, 0.12) 100%)',
  },
  {
    id: 'slide-computers',
    eyebrow: 'Work & Creator Picks',
    title: 'Power Through Every Project',
    subtitle: 'M3 laptops, QHD curved monitors, and ergonomic peripherals priced for this week only.',
    cta: 'Shop Computers',
    category: 'Computers',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(35, 47, 62, 0.92) 0%, rgba(35, 47, 62, 0.6) 46%, rgba(35, 47, 62, 0.12) 100%)',
  },
  {
    id: 'slide-fashion',
    eyebrow: 'Seasonal Essentials',
    title: 'Style That Moves With You',
    subtitle: 'Everyday denim, travel-ready backpacks, and responsive running shoes — up to 35% off.',
    cta: 'Shop Fashion',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(19, 25, 33, 0.88) 0%, rgba(19, 25, 33, 0.55) 48%, rgba(19, 25, 33, 0.15) 100%)',
  },
];

export const DISCOVERY_CARDS = [
  {
    id: 'card-home-quad',
    type: 'quad',
    title: 'Revamp your home in style',
    linkLabel: 'Explore all',
    category: 'Home & Kitchen',
    items: [
      {
        label: 'Pressure Cookers',
        category: 'Home & Kitchen',
        image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Espresso Machines',
        category: 'Home & Kitchen',
        image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Cordless Vacuums',
        category: 'Home & Kitchen',
        image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Smart Appliances',
        category: 'Appliances',
        image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  {
    id: 'card-electronics-quad',
    type: 'quad',
    title: 'Up to 60% off | Electronics & accessories',
    linkLabel: 'See all offers',
    category: 'Electronics',
    items: [
      {
        label: 'Headphones',
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'E-Readers',
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Power Banks',
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Bluetooth Speakers',
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  {
    id: 'card-laptops-single',
    type: 'single',
    title: 'Top picks in laptops',
    linkLabel: 'See more',
    category: 'Computers',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=640&q=80',
    caption: 'Ultra-thin M3 notebooks & displays',
  },
  {
    id: 'card-signin-promo',
    type: 'signin',
    title: 'Sign in for your best experience',
    subtitle: 'Access tailored recommendations, faster checkout, and real-time order tracking.',
    ctaLabel: 'Sign in securely',
    secondaryLink: 'New customer? Start here.',
  },
  {
    id: 'card-deals-single',
    type: 'single',
    title: 'Deals of the Day',
    linkLabel: 'Shop now',
    mode: 'deals',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=640&q=80',
    caption: 'Fresh markdowns updated every 24 hours',
  },
  {
    id: 'card-fashion-quad',
    type: 'quad',
    title: 'Curated fashion & travel gear',
    linkLabel: 'Shop Fashion',
    category: 'Fashion',
    items: [
      {
        label: 'Slim Fit Jeans',
        category: 'Fashion',
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Backpacks',
        category: 'Fashion',
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Running Shoes',
        category: 'Sports & Outdoors',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Water Bottles',
        category: 'Sports & Outdoors',
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  {
    id: 'card-mobiles-single',
    type: 'single',
    title: 'Flagship smartphones',
    linkLabel: 'Shop now',
    category: 'Mobiles',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=640&q=80',
    caption: 'Unlocked 5G devices with warranty',
  },
  {
    id: 'card-computers-quad',
    type: 'quad',
    title: 'Upgrade your desk setup',
    linkLabel: 'See all computer deals',
    category: 'Computers',
    items: [
      {
        label: 'Curved Monitors',
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Wireless Mice',
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Keyboards',
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Bestselling Books',
        category: 'Books',
        image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
];

export const FOOTER_COLUMNS = [
  {
    title: 'Get to Know Us',
    links: ['About ShopSphere', 'Careers', 'Press Releases', 'ShopSphere Science', 'Sustainability'],
  },
  {
    title: 'Connect with Us',
    links: ['Facebook', 'Twitter / X', 'Instagram', 'YouTube', 'Developer Blog'],
  },
  {
    title: 'Make Money with Us',
    links: [
      'Sell on ShopSphere',
      'Become an Affiliate',
      'Fulfillment by ShopSphere',
      'Advertise Your Products',
      'Supply Chain Partners',
    ],
  },
  {
    title: 'Let Us Help You',
    links: [
      'Your Account',
      'Returns & Replacements',
      'Track Your Package',
      '100% Purchase Protection',
      'Customer Service Help',
    ],
  },
];

export function matchesCategoryFilter(product, category) {
  if (!category || category === 'All') return true;
  if (category === 'Computers') {
    return (
      product.category === 'Computers' ||
      product.category === 'Computers & Accessories'
    );
  }
  return product.category.toLowerCase() === category.toLowerCase();
}
