export const STORAGE_KEYS = {
  USER: 'medbazzar_user',
  TOKEN: 'medbazzar_token',
  ADMIN: 'medbazzar_admin',
  ADMIN_TOKEN: 'medbazzar_admin_token',
  CART: 'medbazzar_cart',
  WISHLIST: 'medbazzar_wishlist',
  // Legacy keys for seamless one-time migration
  LEGACY_USER: 'user-data',
  LEGACY_ADMIN: 'ADMIN',
  LEGACY_CART: 'cart-products',
} as const;

export const FREE_DELIVERY_THRESHOLD = 499;
export const DELIVERY_FEE = 49;

export const WEIGHT_TYPES = ['mg', 'ml', 'liter', 'mm', 'gm', 'kg'] as const;

export const PRODUCT_TYPES = [
  'Tablet',
  'Capsule',
  'Respule',
  'Syrup',
  'Drop',
  'Lotion',
  'Powder',
  'Oil',
  'Gel',
  'Spray',
  'Cream',
  'Juice',
  'Bar',
  'Inhaler',
  'Injection',
  'Patches',
  'Other',
] as const;

export const PACKAGING_TYPES = ['Single', 'Strip', 'Bottles', 'Box'] as const;

export const OFFER_TYPES = [
  'Deal of the day!',
  'Flat 50!',
  'DEAL60!',
] as const;

export const BANNER_TYPES = [
  'General',
  'Brand',
  'Trending',
  'Latest',
  'Populor',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const STORE_INFO = {
  name: 'MedBazzar',
  email: 'support@medbazzar.in',
  phone: '+91 1800-123-4567',
  tagline: 'Genuine medicines & healthcare essentials delivered fast.',
} as const;
