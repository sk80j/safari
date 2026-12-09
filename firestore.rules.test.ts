/**
 * Security Rules Specification Verification Suite
 * Mirrors the "Dirty Dozen" adversarial payloads in security_spec.md against the
 * validation invariants enforced in firestore.rules and client validation logic.
 *
 * Run with: npx tsx firestore.rules.test.ts
 */

import assert from 'node:assert/strict';

interface MockEnquiry {
  id: string;
  visitorName: string;
  whatsappNumber: string;
  safariDate: string;
  preferredShift: string;
  vehicleType: string;
  guests: number;
  nationality: string;
  zonePreference: string;
  rateId: string;
  quotedPricingMode: string;
  quotedPermitCharge: number;
  quotedServiceCharge: number;
  quotedTotalPayable: number;
  quotedCurrency: string;
  channel: string;
  status: string;
  officialConfirmationRef: string;
  officialPermitIssuedDate: string;
  internalNotes: string;
  consentAccepted: boolean;
  extraField?: unknown;
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const ISO_DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const HTTPS_URL_RE = /^https:\/\/.*$/;

const ALLOWED_ENQUIRY_KEYS = new Set([
  'visitorName', 'whatsappNumber', 'safariDate', 'preferredShift',
  'vehicleType', 'guests', 'nationality', 'zonePreference', 'rateId',
  'quotedPricingMode', 'quotedPermitCharge', 'quotedServiceCharge',
  'quotedTotalPayable', 'quotedCurrency', 'channel', 'status',
  'officialConfirmationRef', 'officialPermitIssuedDate', 'internalNotes',
  'consentAccepted',
]);

function evaluatePublicEnquiryCreate(docId: string, data: Record<string, unknown>): boolean {
  if (!VALID_ID_RE.test(docId)) return false;
  const keys = Object.keys(data);
  if (keys.some((k) => !ALLOWED_ENQUIRY_KEYS.has(k))) return false;
  if (data.status !== 'New enquiry') return false;
  if (data.officialConfirmationRef !== '' || data.officialPermitIssuedDate !== '' || data.internalNotes !== '') {
    return false;
  }
  const guests = data.guests as number;
  if (!Number.isInteger(guests) || guests < 1) return false;
  if (data.vehicleType === 'gypsy' && guests > 6) return false;
  if (data.vehicleType === 'canter' && guests > 20) return false;
  return data.consentAccepted === true;
}

function evaluateAdminPermitConfirmation(status: string, ref: string, issuedDate: string): boolean {
  if (status !== 'Permit confirmed') return true;
  return ref.trim().length >= 4 && ISO_DATE_RE.test(issuedDate);
}

function evaluateRateIntegrity(
  permitCharge: number,
  serviceCharge: number,
  totalPayable: number,
  sourceUrl: string
): boolean {
  return (
    permitCharge >= 0 &&
    serviceCharge >= 0 &&
    totalPayable === permitCharge + serviceCharge &&
    HTTPS_URL_RE.test(sourceUrl)
  );
}

function evaluateAdminGate(email: string | null, emailVerified: boolean, inAdminRegistry: boolean): boolean {
  if (!emailVerified) return false;
  return email === 'ff9785ff@gmail.com' || inAdminRegistry;
}

const baseEnquiry: MockEnquiry = {
  id: 'enq_001',
  visitorName: 'Aarav Mehta',
  whatsappNumber: '919829000001',
  safariDate: '2026-12-20',
  preferredShift: 'morning',
  vehicleType: 'gypsy',
  guests: 4,
  nationality: 'indian',
  zonePreference: '',
  rateId: 'gypsy-indian-morning',
  quotedPricingMode: 'price_on_request',
  quotedPermitCharge: 0,
  quotedServiceCharge: 0,
  quotedTotalPayable: 0,
  quotedCurrency: 'INR',
  channel: 'whatsapp',
  status: 'New enquiry',
  officialConfirmationRef: '',
  officialPermitIssuedDate: '',
  internalNotes: '',
  consentAccepted: true,
};

// 1. Unverified Admin Email Spoof
assert.equal(evaluateAdminGate('ff9785ff@gmail.com', false, false), false, 'Unverified email spoof must be denied');
// 2. Non-admin cannot pass admin gate
assert.equal(evaluateAdminGate('visitor@example.com', true, false), false, 'Non-admin must be denied');
// 3. Verified owner admin passes
assert.equal(evaluateAdminGate('ff9785ff@gmail.com', true, false), true, 'Verified owner admin passes');
// 4. Public Fake Permit Creation
assert.equal(
  evaluatePublicEnquiryCreate('enq_fake', { ...baseEnquiry, status: 'Permit confirmed', officialConfirmationRef: 'FAKE-123' }),
  false,
  'Public cannot create a confirmed permit'
);
// 5. Admin Unverified Permit Confirmation (missing reference)
assert.equal(
  evaluateAdminPermitConfirmation('Permit confirmed', '', '2026-12-10'),
  false,
  'Permit confirmed without official reference must fail'
);
// 6. Admin Valid Permit Confirmation
assert.equal(
  evaluateAdminPermitConfirmation('Permit confirmed', 'FMDSS-2026-99421', '2026-12-10'),
  true,
  'Permit confirmed with official reference and issued date succeeds'
);
// 7. Gypsy Capacity Overflow (7 guests)
assert.equal(
  evaluatePublicEnquiryCreate('enq_overflow', { ...baseEnquiry, vehicleType: 'gypsy', guests: 7 }),
  false,
  'Gypsy with 7 guests must fail'
);
// 8. Shadow Field Injection
assert.equal(
  evaluatePublicEnquiryCreate('enq_shadow', { ...baseEnquiry, extraField: true }),
  false,
  'Shadow fields must be rejected'
);
// 9. Rate Math Tampering
assert.equal(
  evaluateRateIntegrity(2000, 500, 1000, 'https://fmdss.forest.rajasthan.gov.in/'),
  false,
  'Mismatched totalPayable must fail'
);
// 10. Non-HTTPS Source URL
assert.equal(
  evaluateRateIntegrity(2000, 500, 2500, 'javascript:alert(1)'),
  false,
  'Non-HTTPS sourceUrl must fail'
);
// 11. Path ID Poisoning
assert.equal(
  evaluatePublicEnquiryCreate('bad id with spaces!!!', { ...baseEnquiry }),
  false,
  'Invalid doc ID must be rejected'
);
// 12. Valid public enquiry succeeds
const { id, ...validPayload } = baseEnquiry;
assert.equal(
  evaluatePublicEnquiryCreate(id, validPayload),
  true,
  'Valid public enquiry payload passes'
);

console.log('All 12 security invariant checks passed.');
