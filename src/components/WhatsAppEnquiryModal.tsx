import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  formatMoney,
  validateWhatsAppNumber,
} from '../types/safari';

export interface WhatsAppEnquiryDraftInput {
  enquiryId?: string | null;
  savedToBackend: boolean;
  visitorName: string;
  callbackNumber: string;
  safariDate: string;
  shift: 'morning' | 'afternoon';
  vehicleType: 'gypsy' | 'canter';
  guests: number;
  nationality: 'indian' | 'foreign';
  preferredZone?: string;
  pricingMode: 'verified' | 'price_on_request';
  permitCharge: number;
  serviceCharge: number;
  totalPayable: number;
  currency: string;
  rateLastVerified?: string;
  rateExpired?: boolean;
}

interface WhatsAppEnquiryModalProps {
  draftInput: WhatsAppEnquiryDraftInput | null;
  businessWhatsAppNumber: string;
  onClose: () => void;
}

export function buildWhatsAppEnquiryMessage(input: WhatsAppEnquiryDraftInput): string {
  const shiftLabel = input.shift === 'morning' ? 'Morning' : 'Afternoon';
  const vehicleLabel = input.vehicleType === 'gypsy' ? 'Gypsy' : 'Canter';
  const categoryLabel = input.nationality === 'indian' ? 'Indian National' : 'Foreign National';
  const trimmedZone = input.preferredZone?.trim();

  const segments = [
    'Hello The Booking Ranthambore, I’d like to request assistance with a Ranthambore safari booking.',
    input.enquiryId ? `Request Ref: ${input.enquiryId}.` : '',
    `Name: ${input.visitorName.trim()}.`,
    `Callback / WhatsApp: ${input.callbackNumber.trim()}.`,
    `Date: ${input.safariDate}.`,
    `Preferred shift: ${shiftLabel}.`,
    `Vehicle: ${vehicleLabel}.`,
    `Guests: ${input.guests}.`,
    `Visitor category: ${categoryLabel}.`,
  ].filter(Boolean);

  if (trimmedZone) {
    segments.push(`Preferred zone: ${trimmedZone}.`);
  }

  if (input.pricingMode === 'verified' && !input.rateExpired && input.totalPayable > 0) {
    segments.push(
      `Shown price breakdown (${input.currency}): Safari/permit charge ${formatMoney(
        input.permitCharge,
        input.currency
      )} + Booking-assistance charge ${formatMoney(
        input.serviceCharge,
        input.currency
      )} = Total payable ${formatMoney(input.totalPayable, input.currency)}${
        input.rateLastVerified ? ` (last verified ${input.rateLastVerified})` : ''
      }.`
    );
  } else {
    segments.push('Price shown: Confirm current price on WhatsApp (no unverified rate quoted).');
  }

  segments.push(
    'Please confirm current official availability, applicable charges, and next steps. I understand this is a booking request/enquiry only and my safari permit is not confirmed until officially issued by the Rajasthan Forest Department.'
  );

  return segments.join(' ');
}

export function WhatsAppEnquiryModal({
  draftInput,
  businessWhatsAppNumber,
  onClose,
}: WhatsAppEnquiryModalProps) {
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!draftInput) return;
    setMessageText(buildWhatsAppEnquiryMessage(draftInput));
    setCopied(false);
  }, [draftInput]);

  useEffect(() => {
    if (!draftInput) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [draftInput, onClose]);

  if (!draftInput) return null;

  const configuredNumber = validateWhatsAppNumber(businessWhatsAppNumber);
  const trimmedMessage = messageText.trim();
  const waHref =
    configuredNumber && trimmedMessage.length > 0
      ? `https://wa.me/${configuredNumber}?text=${encodeURIComponent(trimmedMessage)}`
      : null;

  const showVerifiedPricing =
    draftInput.pricingMode === 'verified' &&
    !draftInput.rateExpired &&
    draftInput.totalPayable > 0;

  const handleReset = () => {
    setMessageText(buildWhatsAppEnquiryMessage(draftInput));
  };

  const handleCopy = async () => {
    if (!trimmedMessage) return;
    try {
      await navigator.clipboard.writeText(trimmedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-enquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B09]/85 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#C8A664]/35 bg-[#111C16] p-6 sm:p-8 text-[#F6F2EA] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#F6F2EA]/12 pb-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-[var(--accent-hover,#C8A664)]">
              Final Booking Request Review · Not a Confirmed Government Permit
            </p>
            <h3
              id="whatsapp-enquiry-modal-title"
              className="mt-2 font-serif text-3xl font-normal text-[#F6F2EA]"
            >
              Review request &amp; send on WhatsApp
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp booking review"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#F6F2EA]/15 text-[#D8D2C5] hover:border-[#C8A664] hover:text-[#F6F2EA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Request summary + transparent price breakdown */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-sm border border-[#F6F2EA]/12 bg-[#0B120E] p-4 sm:grid-cols-2">
          <div className="space-y-1.5 text-xs">
            <p className="font-semibold text-[var(--accent-hover,#C8A664)]">Booking Details</p>
            <p className="text-[#F6F2EA]">
              {draftInput.visitorName} · {draftInput.callbackNumber}
            </p>
            <p className="text-[#CFC9BD] tabular-nums">
              {draftInput.safariDate} ·{' '}
              <span className="capitalize">{draftInput.shift}</span> shift
            </p>
            <p className="text-[#CFC9BD] tabular-nums">
              {draftInput.vehicleType === 'gypsy' ? 'Gypsy (max 6)' : 'Canter (max 20)'} ·{' '}
              {draftInput.guests} {draftInput.guests === 1 ? 'guest' : 'guests'} ·{' '}
              {draftInput.nationality === 'indian' ? 'Indian National' : 'Foreign National'}
            </p>
            {draftInput.preferredZone && (
              <p className="text-[#CFC9BD]">Zone preference: {draftInput.preferredZone}</p>
            )}
            {draftInput.savedToBackend && draftInput.enquiryId && (
              <p className="pt-1 font-mono text-[11px] text-[#A8A296] tabular-nums">
                Saved Enquiry Ref: {draftInput.enquiryId}
              </p>
            )}
          </div>

          <div className="space-y-1.5 border-t border-[#F6F2EA]/10 pt-3 text-xs sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <p className="font-semibold text-[var(--accent-hover,#C8A664)]">
              Transparent Price Breakdown
            </p>
            {showVerifiedPricing ? (
              <dl className="space-y-1 tabular-nums">
                <div className="flex justify-between gap-2 text-[#CFC9BD]">
                  <dt>Safari / permit charge</dt>
                  <dd className="text-[#F6F2EA]">
                    {formatMoney(draftInput.permitCharge, draftInput.currency)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 text-[#CFC9BD]">
                  <dt>Booking-assistance charge</dt>
                  <dd className="text-[#F6F2EA]">
                    {formatMoney(draftInput.serviceCharge, draftInput.currency)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-[#F6F2EA]/12 pt-1.5 font-semibold text-[#F6F2EA]">
                  <dt>Total payable</dt>
                  <dd>{formatMoney(draftInput.totalPayable, draftInput.currency)}</dd>
                </div>
                {draftInput.rateLastVerified && (
                  <p className="pt-1 text-[11px] text-[#A8A296]">
                    Last verified: {draftInput.rateLastVerified}
                  </p>
                )}
              </dl>
            ) : (
              <div className="space-y-1">
                <p className="font-medium text-[#F6F2EA]">Confirm current price on WhatsApp</p>
                <p className="text-[11px] leading-relaxed text-[#A8A296]">
                  {draftInput.rateExpired
                    ? 'The previously stored tariff has expired and requires re-verification before quoting.'
                    : 'No verified official tariff is currently published for this option. We never guess or invent prices.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Non-permit & sensitive data warning */}
        <p className="mt-4 text-xs leading-relaxed text-[#CFC9BD]">
          This is a booking request only—not a confirmed government permit or proof of payment. Do
          not add Aadhaar/passport numbers, ID images, card details, passwords, or Rajasthan SSO
          credentials.
        </p>

        {/* Editable WhatsApp message preview */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="whatsapp-message-preview"
              className="block text-xs font-medium text-[#E5E0D5]"
            >
              Prefilled WhatsApp Message (Editable)
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-hover,#C8A664)] hover:text-[#F6F2EA] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset message</span>
            </button>
          </div>

          <textarea
            id="whatsapp-message-preview"
            rows={5}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            aria-describedby="whatsapp-preview-hint"
            className="mt-2 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] p-3.5 text-sm leading-relaxed text-[#F6F2EA] focus:border-[#C8A664]"
          />

          <p id="whatsapp-preview-hint" className="mt-2 text-xs text-[#A8A296]">
            {configuredNumber
              ? 'Clicking Continue opens WhatsApp with this message prefilled. You must tap Send inside WhatsApp.'
              : 'Configure your WhatsApp Business number in the Admin Panel or src/config/siteConfig.ts to activate direct WhatsApp launch.'}
          </p>
        </div>

        {/* Setup notice when WhatsApp Business number is missing or placeholder */}
        {!configuredNumber && (
          <div
            role="status"
            className="mt-4 rounded-sm border border-[#C8A664]/40 bg-[#1B170F] p-4 text-xs leading-relaxed text-[#E7DEC9]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A664]"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-[#F6F2EA]">
                  WhatsApp Business number setup required
                </p>
                <p className="mt-1">
                  The site owner has not yet entered a real WhatsApp Business number (international
                  format without <code className="font-mono">+</code> or spaces, e.g.{' '}
                  <code className="font-mono">91XXXXXXXXXX</code>). The broken WhatsApp action is
                  safely disabled until configured in the Admin Panel (Site Content &amp; Branding)
                  or <code className="font-mono">src/config/siteConfig.ts</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Modal Actions */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[#F6F2EA]/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!trimmedMessage}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-[#F6F2EA]/25 px-4 py-2 text-xs font-medium text-[#F6F2EA] hover:border-[#C8A664] hover:text-[#C8A664] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Message'}</span>
            </button>

            <a
              href={SITE_CONFIG.officialLinks.fmdssPermitPortal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-hover,#C8A664)] underline underline-offset-4 hover:text-[#F6F2EA] whitespace-nowrap"
            >
              <span>Official FMDSS Portal</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>

          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-[var(--accent-primary,#B89452)] px-6 py-2.5 text-sm font-semibold text-[#0B120E] hover:bg-[var(--accent-hover,#C8A664)] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Open WhatsApp &amp; Send</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-[#F6F2EA]/15 bg-[#0B120E] px-5 py-2.5 text-xs font-medium text-[#8F8A7F] cursor-not-allowed whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>
                {!configuredNumber
                  ? 'WhatsApp Number Not Configured'
                  : 'Enter a Message to Continue'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
