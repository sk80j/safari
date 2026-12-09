import { useMemo, useState, FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  Shield,
  Users,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { SITE_CONFIG } from '../config/siteConfig';
import { PolicyKey } from '../data/content';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useSiteData } from '../context/SiteDataContext';
import {
  formatMoney,
  getTodayIsoDate,
  isRateActivelyVerified,
  isRateExpired,
  SafariRate,
  validateWhatsAppNumber,
} from '../types/safari';
import {
  WhatsAppEnquiryDraftInput,
  WhatsAppEnquiryModal,
} from './WhatsAppEnquiryModal';

interface BookingEnquirySectionProps {
  onOpenPolicy: (policy: PolicyKey) => void;
}

interface FormErrors {
  visitorName?: string;
  whatsappNumber?: string;
  safariDate?: string;
  guests?: string;
  zonePreference?: string;
  consent?: string;
  submit?: string;
}

function createSafeEnquiryId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `enq_${Date.now()}_${rand}`;
}

export function BookingEnquirySection({ onOpenPolicy }: BookingEnquirySectionProps) {
  const { siteSettings, safariRates, loadingPublicData } = useSiteData();
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  // Filter & selection state
  const [nationality, setNationality] = useState<'indian' | 'foreign'>('indian');
  const [vehicleType, setVehicleType] = useState<'gypsy' | 'canter'>('gypsy');
  const [shift, setShift] = useState<'morning' | 'afternoon'>('morning');
  const [selectedRateId, setSelectedRateId] = useState<string>('');

  // Short mobile-friendly booking form state
  const [visitorName, setVisitorName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [safariDate, setSafariDate] = useState('');
  const [guests, setGuests] = useState<number>(2);
  const [checkedOfficialZone, setCheckedOfficialZone] = useState(false);
  const [zonePreference, setZonePreference] = useState('');
  const [consent, setConsent] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [whatsAppDraft, setWhatsAppDraft] = useState<WhatsAppEnquiryDraftInput | null>(null);

  const maxGuests =
    vehicleType === 'gypsy'
      ? SITE_CONFIG.verifiedFacts.gypsyMaxCapacity
      : SITE_CONFIG.verifiedFacts.canterMaxCapacity;

  const visibleRates = useMemo(
    () => safariRates.filter((r) => r.visitorCategory === nationality),
    [safariRates, nationality]
  );

  // Resolve the active matching rate card for transparent price breakdown
  const matchedRate: SafariRate | null = useMemo(() => {
    if (selectedRateId) {
      const exact = safariRates.find(
        (r) =>
          r.id === selectedRateId &&
          r.vehicleType === vehicleType &&
          r.visitorCategory === nationality &&
          (r.shift === 'both' || r.shift === shift)
      );
      if (exact) return exact;
    }
    return (
      safariRates.find(
        (r) =>
          r.vehicleType === vehicleType &&
          r.visitorCategory === nationality &&
          (r.shift === shift || r.shift === 'both')
      ) || null
    );
  }, [safariRates, selectedRateId, vehicleType, nationality, shift]);

  const matchedRateExpired = matchedRate ? isRateExpired(matchedRate, todayIso) : false;
  const matchedRateVerified = matchedRate
    ? isRateActivelyVerified(matchedRate, todayIso)
    : false;

  const isOutsidePublishedSeason = useMemo(() => {
    if (!safariDate) return false;
    const parts = safariDate.split('-');
    if (parts.length !== 3) return false;
    const monthNum = Number(parts[1]);
    return monthNum >= 7 && monthNum <= 9;
  }, [safariDate]);

  const businessWaValid = Boolean(
    validateWhatsAppNumber(siteSettings.whatsappBusinessNumber)
  );

  const handleSelectRateCard = (rate: SafariRate) => {
    if (rate.status === 'unavailable') return;
    setSelectedRateId(rate.id);
    setNationality(rate.visitorCategory);
    setVehicleType(rate.vehicleType);
    if (rate.shift === 'morning' || rate.shift === 'afternoon') {
      setShift(rate.shift);
    }
    const nextMax =
      rate.vehicleType === 'gypsy'
        ? SITE_CONFIG.verifiedFacts.gypsyMaxCapacity
        : SITE_CONFIG.verifiedFacts.canterMaxCapacity;
    if (guests > nextMax) {
      setGuests(nextMax);
    }
    setErrors((prev) => ({ ...prev, guests: undefined }));
    document.getElementById('plan-safari')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleVehicleChange = (nextVehicle: 'gypsy' | 'canter') => {
    setVehicleType(nextVehicle);
    const nextMax =
      nextVehicle === 'gypsy'
        ? SITE_CONFIG.verifiedFacts.gypsyMaxCapacity
        : SITE_CONFIG.verifiedFacts.canterMaxCapacity;
    if (guests > nextMax) {
      setErrors((prev) => ({
        ...prev,
        guests: `An open ${nextVehicle === 'gypsy' ? 'Gypsy' : 'Canter'} accommodates up to ${nextMax} guests under Rajasthan Forest Department limits. Reduce guests to ${nextMax} or select Canter (up to 20).`,
      }));
    } else {
      setErrors((prev) => ({ ...prev, guests: undefined }));
    }
  };

  const adjustGuests = (delta: number) => {
    const next = Math.max(1, Math.min(maxGuests, guests + delta));
    setGuests(next);
    setErrors((prev) => ({ ...prev, guests: undefined }));
  };

  const validateBookingForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (visitorName.trim().length < 2) {
      nextErrors.visitorName = 'Please enter your full name.';
    }

    if (!/^[+\d\s()-]{7,25}$/.test(whatsappNumber.trim())) {
      nextErrors.whatsappNumber =
        'Enter a valid WhatsApp or callback phone number (7–20 digits).';
    }

    if (!safariDate) {
      nextErrors.safariDate = 'Please select your preferred safari date.';
    } else if (safariDate < todayIso) {
      nextErrors.safariDate = 'Safari date cannot be in the past.';
    }

    if (!Number.isInteger(guests) || guests < 1) {
      nextErrors.guests = 'Enter at least 1 guest.';
    } else if (guests > maxGuests) {
      nextErrors.guests =
        vehicleType === 'gypsy'
          ? `A Gypsy holds up to ${SITE_CONFIG.verifiedFacts.gypsyMaxCapacity} guests. Reduce guests or select Canter (up to 20).`
          : `A Canter holds up to ${SITE_CONFIG.verifiedFacts.canterMaxCapacity} guests per official Forest Department capacity.`;
    }

    if (checkedOfficialZone && zonePreference.trim().length > 100) {
      nextErrors.zonePreference = 'Keep zone preference under 100 characters.';
    }

    if (!consent) {
      nextErrors.consent =
        'Please confirm that you understand this is an independent booking enquiry and not a confirmed government permit.';
    }

    return nextErrors;
  };

  const handleBookOnWhatsApp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateBookingForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSaving(true);

    const pricingMode = matchedRateVerified ? 'verified' : 'price_on_request';
    const permitCharge = matchedRateVerified && matchedRate ? matchedRate.officialPermitCharge : 0;
    const serviceCharge = matchedRateVerified && matchedRate ? matchedRate.serviceCharge : 0;
    const totalPayable = permitCharge + serviceCharge;
    const currency = matchedRate?.currency || 'INR';

    const enquiryId = createSafeEnquiryId();
    let savedToBackend = false;

    try {
      await setDoc(doc(db, 'booking_enquiries', enquiryId), {
        visitorName: visitorName.trim().slice(0, 100),
        whatsappNumber: whatsappNumber.trim().slice(0, 25),
        safariDate,
        preferredShift: shift,
        vehicleType,
        guests,
        nationality,
        zonePreference: checkedOfficialZone ? zonePreference.trim().slice(0, 100) : '',
        rateId: matchedRate?.id || '',
        quotedPricingMode: pricingMode,
        quotedPermitCharge: permitCharge,
        quotedServiceCharge: serviceCharge,
        quotedTotalPayable: totalPayable,
        quotedCurrency: currency,
        channel: 'whatsapp',
        status: 'New enquiry',
        officialConfirmationRef: '',
        officialPermitIssuedDate: '',
        internalNotes: '',
        consentAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      savedToBackend = true;
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `booking_enquiries/${enquiryId}`);
      } catch {
        // Still allow the customer to review & copy/send their WhatsApp enquiry if offline
        savedToBackend = false;
      }
    } finally {
      setIsSaving(false);
    }

    setWhatsAppDraft({
      enquiryId: savedToBackend ? enquiryId : null,
      savedToBackend,
      visitorName: visitorName.trim(),
      callbackNumber: whatsappNumber.trim(),
      safariDate,
      shift,
      vehicleType,
      guests,
      nationality,
      preferredZone: checkedOfficialZone ? zonePreference.trim() : undefined,
      pricingMode,
      permitCharge,
      serviceCharge,
      totalPayable,
      currency,
      rateLastVerified: matchedRate?.lastVerifiedDate,
      rateExpired: matchedRateExpired,
    });
  };

  return (
    <section
      id="safari-rates"
      aria-labelledby="safari-rates-heading"
      className="bg-[#0B120E] py-16 sm:py-24 text-[#F6F2EA]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Short visible independence & official authority notice */}
        <div className="rounded-sm border border-[#C8A664]/35 bg-[#111C16] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-[0.12em] text-[var(--accent-hover,#C8A664)]">
                Independent Safari Booking Assistance · Not the Official Government Portal
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#DDD7CB]">
                We are an independent booking-assistance service—not the Rajasthan Forest
                Department. Actual permit availability, zone allotment, shift timings, official
                tariffs, and rules are controlled solely by the Forest Department via{' '}
                <span className="font-medium text-[#F6F2EA]">
                  “{SITE_CONFIG.verifiedFacts.fmdssParkLabel}”
                </span>
                .
              </p>
            </div>
            <a
              href={SITE_CONFIG.officialLinks.fmdssPermitPortal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-[#C8A664]/60 bg-[#0B120E] px-5 py-2.5 text-xs font-semibold text-[#F6F2EA] hover:border-[#C8A664] hover:text-[var(--accent-hover,#C8A664)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Book official safari permit (FMDSS)</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Step 1: Safari Options & Verified Rate List */}
        <div className="mt-14">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-[#F6F2EA]/12 pb-6">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-[var(--accent-hover,#C8A664)]">
                01. Safari Charges &amp; Verified Rate List
              </p>
              <h2
                id="safari-rates-heading"
                className="mt-2 font-serif text-3xl sm:text-5xl font-normal leading-tight text-[#F6F2EA]"
              >
                Compare safari options &amp; transparent charges.
              </h2>
            </div>

            {/* Visitor Category Filter */}
            <div
              role="tablist"
              aria-label="Filter rates by visitor category"
              className="inline-flex rounded-sm border border-[#F6F2EA]/15 bg-[#111C16] p-1 self-start sm:self-auto"
            >
              {(['indian', 'foreign'] as const).map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={nationality === cat}
                  onClick={() => setNationality(cat)}
                  className={`min-h-10 rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    nationality === cat
                      ? 'bg-[var(--accent-primary,#B89452)] text-[#0B120E]'
                      : 'text-[#CFC9BD] hover:text-[#F6F2EA]'
                  }`}
                >
                  {cat === 'indian' ? 'Indian Visitors' : 'Foreign Visitors'}
                </button>
              ))}
            </div>
          </div>

          {loadingPublicData ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {[0, 1].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-64 rounded-sm border border-[#F6F2EA]/10 bg-[#111C16] animate-pulse"
                />
              ))}
            </div>
          ) : visibleRates.length === 0 ? (
            <div className="mt-8 rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-8 text-center">
              <p className="font-serif text-2xl text-[#F6F2EA]">
                No verified rate cards listed for this category yet.
              </p>
              <p className="mt-2 text-sm text-[#CFC9BD]">
                Select your vehicle and date below to confirm current official charges on WhatsApp,
                or check the official Rajasthan Forest Department FMDSS portal.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {visibleRates.map((rate) => {
                const expired = isRateExpired(rate, todayIso);
                const verifiedActive = isRateActivelyVerified(rate, todayIso);
                const isSelected = matchedRate?.id === rate.id;
                const shiftText =
                  rate.shift === 'both'
                    ? 'Morning or Afternoon'
                    : rate.shift === 'morning'
                      ? 'Morning Shift'
                      : 'Afternoon Shift';

                return (
                  <article
                    key={rate.id}
                    className={`flex flex-col justify-between rounded-sm border p-6 sm:p-7 transition-colors ${
                      isSelected
                        ? 'border-[#C8A664]/70 bg-[#14221A]'
                        : 'border-[#F6F2EA]/12 bg-[#111C16]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-[var(--accent-hover,#C8A664)] tabular-nums">
                            {rate.vehicleType === 'gypsy' ? 'Gypsy · Up to 6 guests' : 'Canter · Up to 20 guests'}{' '}
                            · {shiftText}
                          </p>
                          <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-normal text-[#F6F2EA]">
                            {rate.optionName}
                          </h3>
                        </div>

                        {isSelected && rate.status !== 'unavailable' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-hover,#C8A664)] whitespace-nowrap">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Selected</span>
                          </span>
                        )}
                      </div>

                      {/* Transparent Price Display OR Honest Status */}
                      <div className="mt-5 border-y border-[#F6F2EA]/10 py-4">
                        {rate.status === 'unavailable' ? (
                          <div>
                            <p className="font-serif text-2xl text-[#C7C1B5]">
                              Currently Unavailable
                            </p>
                            <p className="mt-1 text-xs text-[#A8A296]">
                              Check the official FMDSS portal for current availability.
                            </p>
                          </div>
                        ) : expired ? (
                          <div>
                            <p className="text-xs font-semibold text-[#F29C85]">
                              Expired (valid until {rate.validUntil}) — Re-verification required
                            </p>
                            <p className="mt-1 font-serif text-2xl text-[#F6F2EA]">
                              Confirm current price on WhatsApp
                            </p>
                            <p className="mt-1 text-xs text-[#A8A296]">
                              We do not quote expired tariffs. Confirm live charges before booking.
                            </p>
                          </div>
                        ) : verifiedActive ? (
                          <dl className="space-y-1.5 text-sm tabular-nums">
                            <div className="flex justify-between gap-4 text-[#CFC9BD]">
                              <dt>Safari / official permit charge</dt>
                              <dd className="text-[#F6F2EA]">
                                {formatMoney(rate.officialPermitCharge, rate.currency)}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 text-[#CFC9BD]">
                              <dt>Booking-assistance charge</dt>
                              <dd className="text-[#F6F2EA]">
                                {formatMoney(rate.serviceCharge, rate.currency)}
                              </dd>
                            </div>
                            <div className="flex justify-between gap-4 border-t border-[#F6F2EA]/10 pt-2 text-base font-semibold text-[#F6F2EA]">
                              <dt>Total payable ({rate.currency})</dt>
                              <dd className="text-[var(--accent-hover,#C8A664)]">
                                {formatMoney(rate.totalPayable, rate.currency)}
                              </dd>
                            </div>
                          </dl>
                        ) : (
                          <div>
                            <p className="font-serif text-2xl text-[#F6F2EA]">
                              Price on request
                            </p>
                            <p className="mt-1 text-xs text-[#C8A664]">
                              Confirm current price on WhatsApp · Official rate not yet published here
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Verification Metadata & Source */}
                      <div className="mt-4 space-y-1.5 text-xs text-[#B6B0A4]">
                        <p className="leading-relaxed text-[#CFC9BD]">
                          {rate.applicableConditions}
                        </p>
                        <p className="tabular-nums">
                          Last verified: <span className="text-[#E5E0D5]">{rate.lastVerifiedDate}</span>{' '}
                          · Valid: {rate.validFrom} to {rate.validUntil}
                        </p>
                        <p>
                          Source:{' '}
                          <a
                            href={rate.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--accent-hover,#C8A664)] underline underline-offset-4 hover:text-[#F6F2EA]"
                          >
                            <span>{rate.sourceLabel}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#F6F2EA]/10 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[#A8A296]">
                        {verifiedActive
                          ? 'Source-backed rate card'
                          : 'Admin-verified rate pending'}
                      </span>
                      <button
                        type="button"
                        disabled={rate.status === 'unavailable'}
                        onClick={() => handleSelectRateCard(rate)}
                        className={`inline-flex min-h-10 items-center justify-center rounded-sm px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          rate.status === 'unavailable'
                            ? 'border border-[#F6F2EA]/12 text-[#7D786E] cursor-not-allowed'
                            : isSelected
                              ? 'bg-[var(--accent-primary,#B89452)] text-[#0B120E] cursor-pointer'
                              : 'border border-[#F6F2EA]/25 text-[#F6F2EA] hover:border-[#C8A664] hover:text-[var(--accent-hover,#C8A664)] cursor-pointer'
                        }`}
                      >
                        {rate.status === 'unavailable'
                          ? 'Unavailable'
                          : isSelected
                            ? 'Selected — Enter Details'
                            : 'Select Option'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Step 2: Short Mobile-Friendly Booking Form + Transparent Breakdown + WhatsApp Action */}
        <div
          id="plan-safari"
          className="mt-16 scroll-mt-24 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left: Short Booking Form */}
          <div className="lg:col-span-7">
            <form
              id="safari-booking-form"
              onSubmit={handleBookOnWhatsApp}
              noValidate
              className="rounded-sm border border-[#F6F2EA]/15 bg-[#111C16] p-6 sm:p-8"
            >
              <div className="border-b border-[#F6F2EA]/10 pb-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-[var(--accent-hover,#C8A664)]">
                  02. Enter Safari Booking Details
                </p>
                <h3 className="mt-1.5 font-serif text-3xl font-normal text-[#F6F2EA]">
                  Request booking assistance on WhatsApp
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B6B0A4]">
                  Short enquiry form — no ID scans, payment cards, passwords, or Rajasthan SSO
                  credentials requested.
                </p>
              </div>

              {Object.values(errors).some(Boolean) && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-sm border border-[#E07A5F]/50 bg-[#2A1410] p-3.5 text-xs text-[#FADAD1]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E07A5F]" aria-hidden="true" />
                  <span>
                    {errors.submit || 'Please complete the highlighted booking details below.'}
                  </span>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Visitor Name */}
                <div>
                  <label htmlFor="visitor-name" className="block text-xs font-medium text-[#E5E0D5]">
                    Visitor Name <span className="text-[#C8A664]">*</span>
                  </label>
                  <input
                    id="visitor-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Full name"
                    value={visitorName}
                    onChange={(e) => {
                      setVisitorName(e.target.value);
                      setErrors((prev) => ({ ...prev, visitorName: undefined }));
                    }}
                    aria-invalid={Boolean(errors.visitorName)}
                    className="mt-2 block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-[#7D786E] focus:border-[#C8A664]"
                  />
                  {errors.visitorName && (
                    <p className="mt-1 text-xs text-[#F29C85]">{errors.visitorName}</p>
                  )}
                </div>

                {/* WhatsApp / Callback Number */}
                <div>
                  <label
                    htmlFor="whatsapp-callback"
                    className="block text-xs font-medium text-[#E5E0D5]"
                  >
                    WhatsApp / Callback Number <span className="text-[#C8A664]">*</span>
                  </label>
                  <input
                    id="whatsapp-callback"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+91 ..."
                    value={whatsappNumber}
                    onChange={(e) => {
                      setWhatsappNumber(e.target.value);
                      setErrors((prev) => ({ ...prev, whatsappNumber: undefined }));
                    }}
                    aria-invalid={Boolean(errors.whatsappNumber)}
                    className="mt-2 block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-[#7D786E] focus:border-[#C8A664]"
                  />
                  {errors.whatsappNumber && (
                    <p className="mt-1 text-xs text-[#F29C85]">{errors.whatsappNumber}</p>
                  )}
                </div>

                {/* Safari Date */}
                <div>
                  <label htmlFor="safari-date" className="block text-xs font-medium text-[#E5E0D5]">
                    Safari Date <span className="text-[#C8A664]">*</span>
                  </label>
                  <input
                    id="safari-date"
                    type="date"
                    min={todayIso}
                    required
                    value={safariDate}
                    onChange={(e) => {
                      setSafariDate(e.target.value);
                      setErrors((prev) => ({ ...prev, safariDate: undefined }));
                    }}
                    aria-invalid={Boolean(errors.safariDate)}
                    className="mt-2 block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3.5 py-2.5 text-sm text-[#F6F2EA] [color-scheme:dark] focus:border-[#C8A664]"
                  />
                  {errors.safariDate ? (
                    <p className="mt-1 text-xs text-[#F29C85]">{errors.safariDate}</p>
                  ) : isOutsidePublishedSeason ? (
                    <p className="mt-1 text-xs text-[#E3C17B]">
                      Season is published as Oct–Jun; verify current seasonal access on FMDSS.
                    </p>
                  ) : null}
                </div>

                {/* Preferred Shift */}
                <fieldset>
                  <legend className="block text-xs font-medium text-[#E5E0D5]">
                    Preferred Shift <span className="text-[#C8A664]">*</span>
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(['morning', 'afternoon'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={shift === option}
                        onClick={() => setShift(option)}
                        className={`min-h-11 rounded-sm border px-3 py-2 text-sm font-medium capitalize transition-colors cursor-pointer ${
                          shift === option
                            ? 'border-[#C8A664] bg-[#B89452]/15 text-[#F6F2EA]'
                            : 'border-[#F6F2EA]/20 bg-[#0B120E] text-[#C2BCB0] hover:border-[#F6F2EA]/40'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </fieldset>

                {/* Vehicle */}
                <fieldset>
                  <legend className="block text-xs font-medium text-[#E5E0D5]">
                    Vehicle Type <span className="text-[#C8A664]">*</span>
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={vehicleType === 'gypsy'}
                      onClick={() => handleVehicleChange('gypsy')}
                      className={`min-h-11 rounded-sm border px-3 py-2 text-left transition-colors cursor-pointer ${
                        vehicleType === 'gypsy'
                          ? 'border-[#C8A664] bg-[#B89452]/15 text-[#F6F2EA]'
                          : 'border-[#F6F2EA]/20 bg-[#0B120E] text-[#C2BCB0] hover:border-[#F6F2EA]/40'
                      }`}
                    >
                      <span className="block text-sm font-medium">Gypsy</span>
                      <span className="block text-[11px] text-[#C8A664] tabular-nums">Up to 6</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={vehicleType === 'canter'}
                      onClick={() => handleVehicleChange('canter')}
                      className={`min-h-11 rounded-sm border px-3 py-2 text-left transition-colors cursor-pointer ${
                        vehicleType === 'canter'
                          ? 'border-[#C8A664] bg-[#B89452]/15 text-[#F6F2EA]'
                          : 'border-[#F6F2EA]/20 bg-[#0B120E] text-[#C2BCB0] hover:border-[#F6F2EA]/40'
                      }`}
                    >
                      <span className="block text-sm font-medium">Canter</span>
                      <span className="block text-[11px] text-[#C8A664] tabular-nums">Up to 20</span>
                    </button>
                  </div>
                </fieldset>

                {/* Guest Count */}
                <div>
                  <label htmlFor="guest-count" className="block text-xs font-medium text-[#E5E0D5]">
                    Guests (Max {maxGuests}) <span className="text-[#C8A664]">*</span>
                  </label>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease guests"
                      onClick={() => adjustGuests(-1)}
                      disabled={guests <= 1}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] text-[#F6F2EA] hover:border-[#C8A664] disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <div className="relative flex-1">
                      <Users
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A296]"
                        aria-hidden="true"
                      />
                      <input
                        id="guest-count"
                        type="number"
                        min={1}
                        max={maxGuests}
                        value={guests}
                        onChange={(e) => {
                          const parsed = Number.parseInt(e.target.value, 10);
                          setGuests(Number.isNaN(parsed) ? 1 : parsed);
                          setErrors((prev) => ({ ...prev, guests: undefined }));
                        }}
                        aria-invalid={Boolean(errors.guests)}
                        className="block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] pl-9 pr-3 py-2.5 text-sm text-[#F6F2EA] tabular-nums focus:border-[#C8A664]"
                      />
                    </div>
                    <button
                      type="button"
                      aria-label="Increase guests"
                      onClick={() => adjustGuests(1)}
                      disabled={guests >= maxGuests}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] text-[#F6F2EA] hover:border-[#C8A664] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  {errors.guests && (
                    <p className="mt-1 text-xs text-[#F29C85]">{errors.guests}</p>
                  )}
                </div>

                {/* Nationality (Pricing Category) */}
                <fieldset className="sm:col-span-2">
                  <legend className="block text-xs font-medium text-[#E5E0D5]">
                    Nationality (for official pricing category) <span className="text-[#C8A664]">*</span>
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={nationality === 'indian'}
                      onClick={() => setNationality('indian')}
                      className={`min-h-11 rounded-sm border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        nationality === 'indian'
                          ? 'border-[#C8A664] bg-[#B89452]/15 text-[#F6F2EA]'
                          : 'border-[#F6F2EA]/20 bg-[#0B120E] text-[#C2BCB0] hover:border-[#F6F2EA]/40'
                      }`}
                    >
                      Indian National
                    </button>
                    <button
                      type="button"
                      aria-pressed={nationality === 'foreign'}
                      onClick={() => setNationality('foreign')}
                      className={`min-h-11 rounded-sm border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        nationality === 'foreign'
                          ? 'border-[#C8A664] bg-[#B89452]/15 text-[#F6F2EA]'
                          : 'border-[#F6F2EA]/20 bg-[#0B120E] text-[#C2BCB0] hover:border-[#F6F2EA]/40'
                      }`}
                    >
                      Foreign National
                    </button>
                  </div>
                </fieldset>

                {/* Zone Preference (only if official availability checked) */}
                <div className="sm:col-span-2 rounded-sm border border-[#F6F2EA]/12 bg-[#0B120E]/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-start gap-2.5 text-xs text-[#DDD7CB] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkedOfficialZone}
                        onChange={(e) => setCheckedOfficialZone(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded-sm border-[#F6F2EA]/30 bg-[#0B120E] accent-[#B89452]"
                      />
                      <span>Add a zone preference (only if checked on official FMDSS availability)</span>
                    </label>
                    <a
                      href={SITE_CONFIG.officialLinks.fmdssInventoryReport}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-hover,#C8A664)] underline underline-offset-4 whitespace-nowrap"
                    >
                      <span>Check FMDSS</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>

                  {checkedOfficialZone && (
                    <div className="mt-3">
                      <label htmlFor="zone-preference" className="sr-only">
                        Zone preference
                      </label>
                      <input
                        id="zone-preference"
                        type="text"
                        maxLength={100}
                        placeholder="Enter zone observed as open on FMDSS"
                        value={zonePreference}
                        onChange={(e) => setZonePreference(e.target.value)}
                        className="block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-[#7D786E] focus:border-[#C8A664]"
                      />
                      {errors.zonePreference && (
                        <p className="mt-1 text-xs text-[#F29C85]">{errors.zonePreference}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Consent */}
                <div className="sm:col-span-2">
                  <label className="flex items-start gap-3 text-xs leading-relaxed text-[#DDD7CB] cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        setErrors((prev) => ({ ...prev, consent: undefined }));
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-[#F6F2EA]/30 bg-[#0B120E] accent-[#B89452]"
                    />
                    <span>
                      I understand {siteSettings.logoText} is an independent booking-assistance
                      service (not the Forest Department), this WhatsApp request is{' '}
                      <strong className="text-[#F6F2EA]">not a confirmed government permit</strong>,
                      wildlife sightings are never guaranteed, and I agree to the{' '}
                      <button
                        type="button"
                        onClick={() => onOpenPolicy('privacy')}
                        className="text-[var(--accent-hover,#C8A664)] underline underline-offset-2 cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                      .
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="mt-1 text-xs text-[#F29C85]">{errors.consent}</p>
                  )}
                </div>
              </div>

              {/* Primary WhatsApp CTA inside form for mobile accessibility */}
              <div className="mt-7 border-t border-[#F6F2EA]/10 pt-6">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex min-h-12 w-full items-center justify-center gap-2.5 rounded-sm bg-[var(--accent-primary,#B89452)] px-6 py-3.5 text-sm font-semibold text-[#0B120E] hover:bg-[var(--accent-hover,#C8A664)] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSaving
                      ? 'Preparing Booking Review…'
                      : 'Book on WhatsApp · Review & Send Request'}
                  </span>
                </button>
                <p className="mt-3 text-xs leading-relaxed text-[#B6B0A4]">
                  Sending a WhatsApp message is a booking enquiry only—not a confirmed safari permit
                  or proof of payment. {!businessWaValid && 'WhatsApp number setup is currently pending by the site owner.'}
                </p>
              </div>
            </form>
          </div>

          {/* Right: Sticky Transparent Price Summary & Trust Card */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 space-y-5">
              <div className="rounded-sm border border-[#C8A664]/35 bg-[#111C16] p-6 sm:p-7">
                <p className="text-xs font-semibold tracking-[0.14em] text-[var(--accent-hover,#C8A664)]">
                  03. Transparent Price Breakdown
                </p>
                <h3 className="mt-2 font-serif text-3xl font-normal text-[#F6F2EA]">
                  {vehicleType === 'gypsy' ? 'Open 4x4 Gypsy' : 'Open 20-Seater Canter'}
                </h3>
                <p className="mt-1 text-xs text-[#B6B0A4] tabular-nums">
                  {nationality === 'indian' ? 'Indian National' : 'Foreign National'} ·{' '}
                  <span className="capitalize">{shift}</span> shift · {guests}{' '}
                  {guests === 1 ? 'guest' : 'guests'} (max {maxGuests})
                </p>

                <div className="mt-5 border-y border-[#F6F2EA]/12 py-5">
                  {matchedRateVerified && matchedRate ? (
                    <dl className="space-y-2.5 text-sm tabular-nums">
                      <div className="flex justify-between gap-4 text-[#CFC9BD]">
                        <dt>Safari / official permit charge</dt>
                        <dd className="text-[#F6F2EA]">
                          {formatMoney(matchedRate.officialPermitCharge, matchedRate.currency)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 text-[#CFC9BD]">
                        <dt>Booking-assistance charge</dt>
                        <dd className="text-[#F6F2EA]">
                          {formatMoney(matchedRate.serviceCharge, matchedRate.currency)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-[#F6F2EA]/12 pt-3 text-lg font-semibold text-[#F6F2EA]">
                        <dt>Total payable ({matchedRate.currency})</dt>
                        <dd className="text-[var(--accent-hover,#C8A664)]">
                          {formatMoney(matchedRate.totalPayable, matchedRate.currency)}
                        </dd>
                      </div>
                      <p className="pt-2 text-xs text-[#A8A296]">
                        Last verified: <span className="text-[#E5E0D5]">{matchedRate.lastVerifiedDate}</span>{' '}
                        · Valid until {matchedRate.validUntil}
                      </p>
                    </dl>
                  ) : (
                    <div>
                      <p className="font-serif text-2xl text-[#F6F2EA]">
                        Confirm current price on WhatsApp
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#CFC9BD]">
                        {matchedRateExpired
                          ? `The stored tariff expired on ${matchedRate?.validUntil}. We require re-verification instead of quoting an outdated price.`
                          : 'Official tariff is not yet published for this option. We never guess or copy unverified competitor prices.'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-4">
                  <button
                    type="submit"
                    form="safari-booking-form"
                    disabled={isSaving}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-sm bg-[var(--accent-primary,#B89452)] px-5 py-3 text-sm font-semibold text-[#0B120E] hover:bg-[var(--accent-hover,#C8A664)] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{isSaving ? 'Preparing Review…' : 'Book on WhatsApp'}</span>
                  </button>

                  <div className="space-y-3 text-xs leading-relaxed text-[#CFC9BD]">
                    <div className="flex items-start gap-2.5">
                      <Shield
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-hover,#C8A664)]"
                        aria-hidden="true"
                      />
                      <p>
                        <strong className="text-[#F6F2EA]">Permit confirmation process:</strong> After
                        receiving your WhatsApp request, our team checks official FMDSS availability
                        and confirms charges. A booking is marked{' '}
                        <span className="text-[#F6F2EA]">Permit confirmed</span> only after the
                        genuine Forest Department permit is issued.
                      </p>
                    </div>
                    <p className="text-[#A8A296]">
                      Prefer booking directly yourself? Use the official{' '}
                      <a
                        href={SITE_CONFIG.officialLinks.fmdssPermitPortal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--accent-hover,#C8A664)] underline underline-offset-4 hover:text-[#F6F2EA]"
                      >
                        Rajasthan Forest Department FMDSS portal
                      </a>
                      .
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <WhatsAppEnquiryModal
        draftInput={whatsAppDraft}
        businessWhatsAppNumber={siteSettings.whatsappBusinessNumber}
        onClose={() => setWhatsAppDraft(null)}
      />
    </section>
  );
}
