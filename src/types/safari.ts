import { SITE_CONFIG } from '../config/siteConfig';
import { FAQ_ITEMS, FaqItem } from '../data/content';

export type AccentPreset = 'antique-gold' | 'sandstone-amber' | 'forest-brass';

export type EnquiryStatus =
  | 'New enquiry'
  | 'Availability being checked'
  | 'Awaiting customer'
  | 'Submitted to official portal'
  | 'Permit confirmed'
  | 'Cancelled';

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New enquiry',
  'Availability being checked',
  'Awaiting customer',
  'Submitted to official portal',
  'Permit confirmed',
  'Cancelled',
];

export type RateStatus = 'published' | 'needs_verification' | 'unavailable';

export interface SiteSettings {
  siteTitle: string;
  logoText: string;
  accentPreset: AccentPreset;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtext: string;
  heroImageUrl: string;
  whatsappBusinessNumber: string;
  contactPhone: string;
  contactEmail: string;
  privacyDeletionEmail: string;
  officeAddress: string;
  faqs: FaqItem[];
  aboutText: string;
  privacyText: string;
  termsText: string;
  cancellationText: string;
  updatedAt?: unknown;
  updatedByEmail?: string;
}

export interface SafariRate {
  id: string;
  optionName: string;
  vehicleType: 'gypsy' | 'canter';
  maxGuests: number;
  visitorCategory: 'indian' | 'foreign';
  shift: 'morning' | 'afternoon' | 'both';
  currency: string;
  pricingMode: 'verified' | 'price_on_request';
  officialPermitCharge: number;
  serviceCharge: number;
  totalPayable: number;
  sourceUrl: string;
  sourceLabel: string;
  applicableConditions: string;
  validFrom: string;
  validUntil: string;
  lastVerifiedDate: string;
  status: RateStatus;
  updatedAt?: unknown;
  updatedByUid?: string;
  updatedByEmail?: string;
}

export interface RateAuditLog {
  id: string;
  rateId: string;
  optionName: string;
  action: 'created' | 'updated' | 'status_changed' | 'deleted';
  changedByUid: string;
  changedByEmail: string;
  summary: string;
  previousStatus: string;
  newStatus: string;
  previousTotal: number;
  newTotal: number;
  createdAt?: unknown;
}

export interface BookingEnquiry {
  id: string;
  visitorName: string;
  whatsappNumber: string;
  safariDate: string;
  preferredShift: 'morning' | 'afternoon';
  vehicleType: 'gypsy' | 'canter';
  guests: number;
  nationality: 'indian' | 'foreign';
  zonePreference: string;
  rateId: string;
  quotedPricingMode: 'verified' | 'price_on_request';
  quotedPermitCharge: number;
  quotedServiceCharge: number;
  quotedTotalPayable: number;
  quotedCurrency: string;
  channel: 'whatsapp';
  status: EnquiryStatus;
  officialConfirmationRef: string;
  officialPermitIssuedDate: string;
  internalNotes: string;
  consentAccepted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: 'admin';
  addedByUid: string;
  createdAt?: unknown;
}

export const ACCENT_PRESETS: Record<
  AccentPreset,
  { label: string; primary: string; hover: string; textOnLight: string }
> = {
  'antique-gold': {
    label: 'Antique Gold (Default)',
    primary: '#B89452',
    hover: '#C8A664',
    textOnLight: '#85652A',
  },
  'sandstone-amber': {
    label: 'Sandstone Amber',
    primary: '#C28B4E',
    hover: '#D29E62',
    textOnLight: '#8B5B25',
  },
  'forest-brass': {
    label: 'Forest Brass',
    primary: '#A89458',
    hover: '#BBA76B',
    textOnLight: '#6F5F2B',
  },
};

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isRateExpired(rate: SafariRate, todayIso = getTodayIsoDate()): boolean {
  if (!rate.validUntil || !/^\d{4}-\d{2}-\d{2}$/.test(rate.validUntil)) {
    return true;
  }
  return rate.validUntil < todayIso;
}

export function isRateActivelyVerified(rate: SafariRate, todayIso = getTodayIsoDate()): boolean {
  return (
    rate.status === 'published' &&
    rate.pricingMode === 'verified' &&
    rate.officialPermitCharge > 0 &&
    !isRateExpired(rate, todayIso)
  );
}

export function formatMoney(amount: number, currency = 'INR'): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString('en-IN')}`;
  }
}

export function validateWhatsAppNumber(raw: string): string | null {
  const trimmed = (raw || '').trim();
  return /^[1-9]\d{9,14}$/.test(trimmed) ? trimmed : null;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteTitle: 'THE BOOKING RANTHAMBORE – Independent Safari Rates & WhatsApp Assistance',
  logoText: SITE_CONFIG.brandName,
  accentPreset: 'antique-gold',
  heroEyebrow: 'Independent Safari Booking Assistance · Sawai Madhopur, Rajasthan',
  heroHeadline: 'Compare verified Ranthambore safari options & book on WhatsApp.',
  heroSubtext:
    'THE BOOKING RANTHAMBORE is an independent booking-assistance service—not the Rajasthan Forest Department or its official portal. Review transparent charges, enter your safari details, and send your enquiry on WhatsApp.',
  heroImageUrl: SITE_CONFIG.images.heroTiger.src,
  whatsappBusinessNumber: SITE_CONFIG.contactPlaceholders.whatsappBusinessNumber,
  contactPhone: SITE_CONFIG.contactPlaceholders.phoneDisplay,
  contactEmail: SITE_CONFIG.contactPlaceholders.emailDisplay,
  privacyDeletionEmail: SITE_CONFIG.contactPlaceholders.privacyDeletionEmail,
  officeAddress: SITE_CONFIG.contactPlaceholders.registeredEntityNote,
  faqs: FAQ_ITEMS.slice(0, 6),
  aboutText:
    'THE BOOKING RANTHAMBORE is an independent safari booking-assistance agency helping travellers compare Gypsy and Canter safari options near Sawai Madhopur, Rajasthan. We are not the Rajasthan Forest Department and not an official government portal. Official permits, inventory, zone allotment, shift timings, and park rules are governed strictly by the Rajasthan Forest Department FMDSS system.',
  privacyText:
    'We collect only the minimum details needed to handle your safari booking enquiry (name, WhatsApp/callback number, travel date, shift, vehicle preference, guest count, and visitor category). We never request or collect Aadhaar numbers, passport scans, payment card numbers, CVV codes, passwords, or Rajasthan SSO credentials through this website or WhatsApp. Contact our privacy email to request deletion of enquiry records under our retention policy.',
  termsText:
    'Submitting a booking request or sending a WhatsApp message is an enquiry only and does not constitute a confirmed Rajasthan Forest Department safari permit or proof of payment. A permit is confirmed only after it is officially issued through FMDSS and a genuine official confirmation reference is recorded. Wildlife sightings in Ranthambore are wild and never guaranteed.',
  cancellationText:
    'Official safari permit cancellations, modifications, and refund rules are governed solely by the Rajasthan Forest Department FMDSS portal. Any independent booking-assistance service charge is disclosed upfront before confirmation. Review active government rules on FMDSS before completing any permit booking.',
};

/**
 * Default catalog records prior to admin verification.
 * Intentionally set to price_on_request / needs_verification so no unverified
 * or invented charges are ever displayed until an admin enters source-backed FMDSS rates.
 */
export const DEFAULT_SAFARI_RATES: SafariRate[] = [
  {
    id: 'gypsy-indian-both',
    optionName: 'Open 4x4 Gypsy Safari',
    vehicleType: 'gypsy',
    maxGuests: 6,
    visitorCategory: 'indian',
    shift: 'both',
    currency: 'INR',
    pricingMode: 'price_on_request',
    officialPermitCharge: 0,
    serviceCharge: 0,
    totalPayable: 0,
    sourceUrl: SITE_CONFIG.officialLinks.fmdssPermitPortal,
    sourceLabel: 'Rajasthan Forest Department FMDSS Portal',
    applicableConditions:
      'Official FMDSS Gypsy limit is up to 6 visitors. Morning or afternoon shift; Oct–Jun season subject to Forest Department rules.',
    validFrom: '2026-10-01',
    validUntil: '2027-06-30',
    lastVerifiedDate: getTodayIsoDate(),
    status: 'needs_verification',
  },
  {
    id: 'canter-indian-both',
    optionName: 'Open 20-Seater Canter Safari',
    vehicleType: 'canter',
    maxGuests: 20,
    visitorCategory: 'indian',
    shift: 'both',
    currency: 'INR',
    pricingMode: 'price_on_request',
    officialPermitCharge: 0,
    serviceCharge: 0,
    totalPayable: 0,
    sourceUrl: SITE_CONFIG.officialLinks.fmdssPermitPortal,
    sourceLabel: 'Rajasthan Forest Department FMDSS Portal',
    applicableConditions:
      'Official FMDSS Canter limit is up to 20 visitors. Morning or afternoon shift; Oct–Jun season subject to Forest Department rules.',
    validFrom: '2026-10-01',
    validUntil: '2027-06-30',
    lastVerifiedDate: getTodayIsoDate(),
    status: 'needs_verification',
  },
  {
    id: 'gypsy-foreign-both',
    optionName: 'Open 4x4 Gypsy Safari (Foreign Visitor)',
    vehicleType: 'gypsy',
    maxGuests: 6,
    visitorCategory: 'foreign',
    shift: 'both',
    currency: 'INR',
    pricingMode: 'price_on_request',
    officialPermitCharge: 0,
    serviceCharge: 0,
    totalPayable: 0,
    sourceUrl: SITE_CONFIG.officialLinks.fmdssPermitPortal,
    sourceLabel: 'Rajasthan Forest Department FMDSS Portal',
    applicableConditions:
      'Official FMDSS Gypsy limit is up to 6 visitors. Foreign national permit category governed by Rajasthan Forest Department rules.',
    validFrom: '2026-10-01',
    validUntil: '2027-06-30',
    lastVerifiedDate: getTodayIsoDate(),
    status: 'needs_verification',
  },
  {
    id: 'canter-foreign-both',
    optionName: 'Open 20-Seater Canter Safari (Foreign Visitor)',
    vehicleType: 'canter',
    maxGuests: 20,
    visitorCategory: 'foreign',
    shift: 'both',
    currency: 'INR',
    pricingMode: 'price_on_request',
    officialPermitCharge: 0,
    serviceCharge: 0,
    totalPayable: 0,
    sourceUrl: SITE_CONFIG.officialLinks.fmdssPermitPortal,
    sourceLabel: 'Rajasthan Forest Department FMDSS Portal',
    applicableConditions:
      'Official FMDSS Canter limit is up to 20 visitors. Foreign national permit category governed by Rajasthan Forest Department rules.',
    validFrom: '2026-10-01',
    validUntil: '2027-06-30',
    lastVerifiedDate: getTodayIsoDate(),
    status: 'needs_verification',
  },
];

export const BOOTSTRAPPED_ADMIN_EMAIL = 'ff9785ff@gmail.com';
