import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import DOMPurify from 'dompurify';
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES } from './constants';
import type { ProductDetail } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const serverURL = (import.meta.env.VITE_SERVER_URL || '').replace(/\/+$/, '');

export function getImageUrl(filename?: string | null): string {
  if (!filename) return '';
  const trimmed = String(filename).trim();
  if (!trimmed) return '';
  if (/^(https?:|blob:|data:)/i.test(trimmed)) return trimmed;
  // Take first file if comma-separated
  const first = trimmed.split(',')[0]?.trim();
  if (!first) return '';
  // Guard against path traversal characters
  const safeName = first.replace(/\.\./g, '').replace(/^\/+/, '');
  return serverURL ? `${serverURL}/images/${safeName}` : `/images/${safeName}`;
}

export function getImageList(multi?: string | null, fallback?: string | null): string[] {
  const source = multi || fallback || '';
  if (!source) return [];
  return source
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => getImageUrl(s))
    .filter(Boolean);
}

export function formatCurrency(amount: number | string | undefined | null): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
  }).format(num);
}

export function getEffectivePrice(item: Pick<ProductDetail, 'price' | 'offerprice'>): number {
  const price = Number(item.price) || 0;
  const offer = Number(item.offerprice) || 0;
  return offer > 0 && offer < price ? offer : price;
}

export function getDiscountPercent(item: Pick<ProductDetail, 'price' | 'offerprice'>): number {
  const price = Number(item.price) || 0;
  const offer = Number(item.offerprice) || 0;
  if (price <= 0 || offer <= 0 || offer >= price) return 0;
  return Math.round(((price - offer) / price) * 100);
}

export function sanitizeHtml(dirty?: string | null): string {
  if (!dirty) return '';
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'a', 'span', 'div',
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'style'],
  });
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}" is not a supported image type (JPEG, PNG, WebP, GIF only).`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB limit.`;
  }
  return null;
}

export function isValidPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.trim());
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true; // optional in some forms
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPincode(pincode: string): boolean {
  return /^\d{6}$/.test(pincode.trim());
}

export function safeJsonParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatWeight(weight?: string | number, weighttype?: string): string {
  const w = weight !== undefined && weight !== null ? String(weight).trim() : '';
  const t = weighttype ? String(weighttype).trim() : '';
  if (!w && !t) return '';
  return `${w}${t ? ` ${t}` : ''}`;
}

export function formatAddress(raw?: string): string {
  if (!raw) return '';
  return raw
    .split('*')
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ');
}
