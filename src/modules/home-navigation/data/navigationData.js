import { products as sharedProducts } from '../../../shared/mockData/products.js';

export const LANGUAGES = [
  { code: 'EN', label: 'English', shortLabel: 'EN', flag: '🇺🇸', greeting: 'Hello', signInPrompt: 'Sign in' },
  { code: 'HI', label: 'हिन्दी (Hindi)', shortLabel: 'HI', flag: '🇮🇳', greeting: 'नमस्ते', signInPrompt: 'साइन इन करें' },
  { code: 'TE', label: 'తెలుగు (Telugu)', shortLabel: 'TE', flag: '🇮🇳', greeting: 'నమస్కారం', signInPrompt: 'సైన్ ఇన్ చేయండి' },
];

export const CURRENCIES = [
  { code: 'INR', label: 'INR - Indian Rupee (₹)' },
  { code: 'USD', label: 'USD - U.S. Dollar ($)' },
];

export const DEFAULT_LOCATION = {
  id: 'addr-hyderabad',
  name: 'Member',
  city: 'Hyderabad',
  state: 'TS',
  postalCode: '500081',
  country: 'India',
  label: 'Home',
};

export const SAVED_ADDRESSES = [
  DEFAULT_LOCATION,
  {
    id: 'addr-bengaluru',
    name: 'Member',
    city: 'Bengaluru',
    state: 'KA',
    postalCode: '560001',
    country: 'India',
    label: 'Work',
  },
  {
    id: 'addr-mumbai',
    name: 'Member',
    city: 'Mumbai',
    state: 'MH',
    postalCode: '400001',
    country: 'India',
    label: 'Office',
  },
  {
    id: 'addr-delhi',
    name: 'Member',
    city: 'New Delhi',
    state: 'DL',
    postalCode: '110001',
    country: 'India',
    label: 'Family',
  },
];

export const SEARCH_CATEGORIES = [
  'All',
  'Headphones & Earbuds',
  'Televisions & Video Products',
  'Computer Monitors',
  'Office Electronics',
  "Men's Clothing",
  "Men's Shoes",
  "Girls' Clothing",
  "Boys' Clothing",
  'Vacuum Cleaners & Floor Care',
  'Toys & Games',
  'Video Games',
  'Wellness & Relaxation Products',
];

export const QUICK_LINKS = [
  { id: 'deals', label: "Today's Deals", filter: { mode: 'deals' } },
  { id: 'best-sellers', label: 'Best Sellers', filter: { mode: 'bestsellers' } },
  { id: 'headphones', label: 'Headphones & Earbuds', filter: { category: 'Headphones & Earbuds' } },
  { id: 'tv-video', label: 'Televisions & Video', filter: { category: 'Televisions & Video Products' } },
  { id: 'monitors', label: 'Monitors', filter: { category: 'Computer Monitors' } },
  { id: 'mens-clothing', label: "Men's Clothing", filter: { category: "Men's Clothing" } },
  { id: 'mens-shoes', label: "Men's Shoes", filter: { category: "Men's Shoes" } },
  { id: 'home-care', label: 'Floor Care', filter: { category: 'Vacuum Cleaners & Floor Care' } },
  { id: 'toys', label: 'Toys & Games', filter: { category: 'Toys & Games' } },
  { id: 'gaming', label: 'Video Games', filter: { category: 'Video Games' } },
  { id: 'customer-service', label: 'Customer Service', filter: { action: 'footer' } },
];

export const DRAWER_TRENDING = [
  { id: 'best-sellers', label: 'Best Sellers', filter: { mode: 'bestsellers' } },
  { id: 'deals', label: "Today's Deals", filter: { mode: 'deals' } },
  { id: 'all-catalog', label: 'Browse All Products', filter: {} },
];

export const DRAWER_CATEGORIES = [
  {
    id: 'electronics',
    label: 'Electronics & Tech',
    category: 'Headphones & Earbuds',
    subItems: [
      { label: 'Headphones & Earbuds', category: 'Headphones & Earbuds' },
      { label: 'Televisions & Video Products', category: 'Televisions & Video Products' },
      { label: 'Office Electronics', category: 'Office Electronics' },
      { label: 'Computer Monitors', category: 'Computer Monitors' },
    ],
  },
  {
    id: 'fashion',
    label: 'Fashion & Footwear',
    category: "Men's Clothing",
    subItems: [
      { label: "Men's Clothing", category: "Men's Clothing" },
      { label: "Men's Shoes", category: "Men's Shoes" },
      { label: "Men's Accessories", category: "Men's Accessories" },
      { label: "Girls' Clothing", category: "Girls' Clothing" },
      { label: "Boys' Clothing", category: "Boys' Clothing" },
    ],
  },
  {
    id: 'home-wellness',
    label: 'Home & Wellness',
    category: 'Vacuum Cleaners & Floor Care',
    subItems: [
      { label: 'Vacuum Cleaners & Floor Care', category: 'Vacuum Cleaners & Floor Care' },
      { label: 'Light Bulbs', category: 'Light Bulbs' },
      { label: 'Wellness & Relaxation Products', category: 'Wellness & Relaxation Products' },
    ],
  },
  {
    id: 'gaming-toys',
    label: 'Gaming & Toys',
    category: 'Video Games',
    subItems: [
      { label: 'Video Games', category: 'Video Games' },
      { label: 'PlayStation 4 Games & Consoles', category: 'PlayStation 4 Games, Consoles & Accessories' },
      { label: 'Toys & Games', category: 'Toys & Games' },
    ],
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
    id: 'slide-audio',
    eyebrow: 'Great Electronics Fest',
    title: 'Upgrade Your Audio & Entertainment.',
    subtitle: 'Bluetooth headphones, streaming players, and home audio with fast delivery across India.',
    cta: 'Shop Headphones & Earbuds',
    category: 'Headphones & Earbuds',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(19, 25, 33, 0.92) 0%, rgba(19, 25, 33, 0.65) 45%, rgba(19, 25, 33, 0.15) 100%)',
  },
  {
    id: 'slide-home',
    eyebrow: 'Home & Floor Care',
    title: 'Smart Appliances for Everyday Living',
    subtitle: 'Vacuum cleaners, smart lighting, and home essentials built to simplify your routine.',
    cta: 'Explore Floor Care',
    category: 'Vacuum Cleaners & Floor Care',
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.58) 48%, rgba(15, 23, 42, 0.12) 100%)',
  },
  {
    id: 'slide-monitors',
    eyebrow: 'Work & Creator Picks',
    title: 'Power Through Every Project',
    subtitle: 'Computer monitors, office electronics, and crisp displays priced for this week.',
    cta: 'Shop Computer Monitors',
    category: 'Computer Monitors',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(35, 47, 62, 0.92) 0%, rgba(35, 47, 62, 0.6) 46%, rgba(35, 47, 62, 0.12) 100%)',
  },
  {
    id: 'slide-fashion',
    eyebrow: 'Seasonal Essentials',
    title: 'Style That Moves With You',
    subtitle: "Men's apparel, everyday footwear, and family fashion ready to ship.",
    cta: "Shop Men's Shoes",
    category: "Men's Shoes",
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80',
    overlay: 'linear-gradient(95deg, rgba(19, 25, 33, 0.88) 0%, rgba(19, 25, 33, 0.55) 48%, rgba(19, 25, 33, 0.15) 100%)',
  },
];

export const DISCOVERY_CARDS = [
  {
    id: 'card-home-quad',
    type: 'quad',
    title: 'Revamp your home in style',
    linkLabel: 'Explore Floor Care',
    category: 'Vacuum Cleaners & Floor Care',
    items: [
      {
        label: 'Vacuum Cleaners',
        category: 'Vacuum Cleaners & Floor Care',
        image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Smart Lighting',
        category: 'Light Bulbs',
        image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Wellness Gear',
        category: 'Wellness & Relaxation Products',
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Security Cameras',
        category: 'Smart Home: Security Cameras and Systems',
        image: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  {
    id: 'card-electronics-quad',
    type: 'quad',
    title: 'Electronics, TVs & audio',
    linkLabel: 'See all Headphones',
    category: 'Headphones & Earbuds',
    items: [
      {
        label: 'Headphones & Earbuds',
        category: 'Headphones & Earbuds',
        image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Televisions & Video',
        category: 'Televisions & Video Products',
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Office Electronics',
        category: 'Office Electronics',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Computer Monitors',
        category: 'Computer Monitors',
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  {
    id: 'card-monitors-single',
    type: 'single',
    title: 'Top picks in monitors',
    linkLabel: 'See more',
    category: 'Computer Monitors',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=640&q=80',
    caption: 'Crisp workspace & gaming displays',
  },
  {
    id: 'card-account-promo',
    type: 'account',
    title: 'Your Norment Account',
    subtitle: 'Manage your saved addresses, track deliveries, and browse your wishlist.',
    ctaLabel: 'Go to Your Account',
  },
  {
    id: 'card-deals-single',
    type: 'single',
    title: 'Deals of the Day',
    linkLabel: 'Shop deals',
    mode: 'deals',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=640&q=80',
    caption: 'Verified markdowns across live inventory',
  },
  {
    id: 'card-fashion-quad',
    type: 'quad',
    title: 'Curated fashion & footwear',
    linkLabel: "Shop Men's Clothing",
    category: "Men's Clothing",
    items: [
      {
        label: "Men's Clothing",
        category: "Men's Clothing",
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: "Men's Shoes",
        category: "Men's Shoes",
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: "Girls' Clothing",
        category: "Girls' Clothing",
        image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: "Boys' Clothing",
        category: "Boys' Clothing",
        image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  {
    id: 'card-gaming-single',
    type: 'single',
    title: 'Gaming & consoles',
    linkLabel: 'Shop Video Games',
    category: 'Video Games',
    image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=640&q=80',
    caption: 'Consoles, titles & PlayStation gear',
  },
  {
    id: 'card-toys-quad',
    type: 'quad',
    title: 'Toys, tools & everyday gear',
    linkLabel: 'See Toys & Games',
    category: 'Toys & Games',
    items: [
      {
        label: 'Toys & Games',
        category: 'Toys & Games',
        image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Automotive Tools',
        category: 'Automotive Tools & Equipment',
        image: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: "Men's Accessories",
        category: "Men's Accessories",
        image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=400&q=80',
      },
      {
        label: 'Baby & Toddler',
        category: 'Baby & Toddler Toys',
        image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
];

export const FOOTER_COLUMNS = [
  {
    title: 'Get to Know Us',
    links: ['About Norment', 'Careers', 'Press Releases', 'Norment Science', 'Sustainability'],
  },
  {
    title: 'Connect with Us',
    links: ['Facebook', 'Twitter / X', 'Instagram', 'YouTube', 'Developer Blog'],
  },
  {
    title: 'Make Money with Us',
    links: [
      'Sell on Norment',
      'Become an Affiliate',
      'Fulfillment by Norment',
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
