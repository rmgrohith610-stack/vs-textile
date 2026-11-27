export const BUSINESS_INFO = {
  name: 'VS TEXTILE',
  tagline: 'Welcome to VS TEXTILE – Your Style, Your Choice.',
  address: 'Pookara Street, Ariyalur, 631704, Tamil Nadu, India.',
  shortAddress: 'Pookara Street, Ariyalur 631704',
  phoneDisplay: '9943557282',
  phoneHref: 'tel:+919943557282',
  whatsappNumber: '919943557282',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=VS+TEXTILE+Pookara+Street+Ariyalur+631704+Tamil+Nadu+India',
  primaryOwnerEmail: 'rmgrohith610@gmail.com',
} as const;

export const DEFAULT_CATEGORY_NAMES = [
  'Sarees',
  'Shirts',
  'T-Shirts',
  'Pants',
  "Women's Wear",
  "Men's Wear",
  "Kids' Wear",
] as const;

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  imageDataUrl: string;
  inStock: boolean;
  featured: boolean;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductInput {
  name: string;
  price: number;
  category: string;
  description: string;
  imageDataUrl: string;
  inStock: boolean;
  featured: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminEmailEntry {
  id: string;
  email: string;
  label: string;
  addedBy: string;
  createdAt?: unknown;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function slugifyCategory(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'collection';
}

export function buildWhatsAppEnquiryUrl(product?: Product): string {
  const message = product
    ? `Hello VS TEXTILE, I am interested in "${product.name}" (${product.category}) listed at ${formatINR(product.price)}. Please share availability and purchase details.`
    : 'Hello VS TEXTILE, I would like to enquire about your clothing collections and pricing.';
  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
