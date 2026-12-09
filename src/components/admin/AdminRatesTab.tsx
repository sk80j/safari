import { useCallback, useEffect, useState, FormEvent } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { AlertCircle, Check, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { SITE_CONFIG } from '../../config/siteConfig';
import { useSiteData } from '../../context/SiteDataContext';
import {
  DEFAULT_SAFARI_RATES,
  formatMoney,
  getTodayIsoDate,
  isRateExpired,
  RateAuditLog,
  RateStatus,
  SafariRate,
} from '../../types/safari';

function makeSafeSlug(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function AdminRatesTab() {
  const { user, refreshPublicData } = useSiteData();
  const todayIso = getTodayIsoDate();

  const [rates, setRates] = useState<SafariRate[]>([]);
  const [auditLogs, setAuditLogs] = useState<RateAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  // Rate editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [optionName, setOptionName] = useState('Open 4x4 Gypsy Safari');
  const [vehicleType, setVehicleType] = useState<'gypsy' | 'canter'>('gypsy');
  const [maxGuests, setMaxGuests] = useState<number>(6);
  const [visitorCategory, setVisitorCategory] = useState<'indian' | 'foreign'>('indian');
  const [shift, setShift] = useState<'morning' | 'afternoon' | 'both'>('both');
  const [currency, setCurrency] = useState('INR');
  const [pricingMode, setPricingMode] = useState<'verified' | 'price_on_request'>(
    'price_on_request'
  );
  const [officialPermitCharge, setOfficialPermitCharge] = useState<number>(0);
  const [serviceCharge, setServiceCharge] = useState<number>(0);
  const [sourceUrl, setSourceUrl] = useState<string>(SITE_CONFIG.officialLinks.fmdssPermitPortal);
  const [sourceLabel, setSourceLabel] = useState('Rajasthan Forest Department FMDSS Portal');
  const [applicableConditions, setApplicableConditions] = useState(
    'Subject to Rajasthan Forest Department availability, timings, and seasonal directives.'
  );
  const [validFrom, setValidFrom] = useState(todayIso);
  const [validUntil, setValidUntil] = useState('2027-06-30');
  const [lastVerifiedDate, setLastVerifiedDate] = useState(todayIso);
  const [status, setStatus] = useState<RateStatus>('needs_verification');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ratesSnap, logsSnap] = await Promise.all([
        getDocs(query(collection(db, 'safari_rates'), limit(30))),
        getDocs(
          query(collection(db, 'rate_audit_logs'), orderBy('createdAt', 'desc'), limit(25))
        ),
      ]);

      setRates(
        ratesSnap.docs.map((d) => ({
          ...(d.data() as Omit<SafariRate, 'id'>),
          id: d.id,
        }))
      );
      setAuditLogs(
        logsSnap.docs.map((d) => ({
          ...(d.data() as Omit<RateAuditLog, 'id'>),
          id: d.id,
        }))
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'safari_rates');
      } catch {
        setFeedback({ type: 'error', text: 'Failed to load safari rates and audit logs.' });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const startNewRate = () => {
    setEditingId(null);
    setOptionName('Open 4x4 Gypsy Safari');
    setVehicleType('gypsy');
    setMaxGuests(6);
    setVisitorCategory('indian');
    setShift('both');
    setCurrency('INR');
    setPricingMode('price_on_request');
    setOfficialPermitCharge(0);
    setServiceCharge(0);
    setSourceUrl(SITE_CONFIG.officialLinks.fmdssPermitPortal);
    setSourceLabel('Rajasthan Forest Department FMDSS Portal');
    setApplicableConditions(
      'Official FMDSS vehicle capacity limit applies. Actual availability and rules governed by Rajasthan Forest Department.'
    );
    setValidFrom(todayIso);
    setValidUntil('2027-06-30');
    setLastVerifiedDate(todayIso);
    setStatus('needs_verification');
    setFeedback(null);
  };

  const selectRateForEdit = (rate: SafariRate) => {
    setEditingId(rate.id);
    setOptionName(rate.optionName);
    setVehicleType(rate.vehicleType);
    setMaxGuests(rate.maxGuests);
    setVisitorCategory(rate.visitorCategory);
    setShift(rate.shift);
    setCurrency(rate.currency);
    setPricingMode(rate.pricingMode);
    setOfficialPermitCharge(rate.officialPermitCharge);
    setServiceCharge(rate.serviceCharge);
    setSourceUrl(rate.sourceUrl);
    setSourceLabel(rate.sourceLabel);
    setApplicableConditions(rate.applicableConditions);
    setValidFrom(rate.validFrom);
    setValidUntil(rate.validUntil);
    setLastVerifiedDate(rate.lastVerifiedDate);
    setStatus(rate.status);
    setFeedback(null);
  };

  const handleSeedDefaultPlaceholders = async () => {
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_SAFARI_RATES) {
        const rateRef = doc(db, 'safari_rates', item.id);
        batch.set(rateRef, {
          optionName: item.optionName,
          vehicleType: item.vehicleType,
          maxGuests: item.maxGuests,
          visitorCategory: item.visitorCategory,
          shift: item.shift,
          currency: item.currency,
          pricingMode: item.pricingMode,
          officialPermitCharge: item.officialPermitCharge,
          serviceCharge: item.serviceCharge,
          totalPayable: item.totalPayable,
          sourceUrl: item.sourceUrl,
          sourceLabel: item.sourceLabel,
          applicableConditions: item.applicableConditions,
          validFrom: item.validFrom,
          validUntil: item.validUntil,
          lastVerifiedDate: todayIso,
          status: item.status,
          updatedAt: serverTimestamp(),
          updatedByUid: user.uid,
          updatedByEmail: user.email || 'admin',
        });

        const logRef = doc(db, 'rate_audit_logs', makeSafeSlug('log'));
        batch.set(logRef, {
          rateId: item.id,
          optionName: item.optionName,
          action: 'created',
          changedByUid: user.uid,
          changedByEmail: user.email || 'admin',
          summary: 'Initialized default Price-on-Request safari option awaiting official verification.',
          previousStatus: '',
          newStatus: item.status,
          previousTotal: 0,
          newTotal: 0,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await Promise.all([loadData(), refreshPublicData()]);
      setFeedback({
        type: 'success',
        text: 'Default Price-on-Request rate cards saved to Firestore. Edit any card to enter verified FMDSS charges.',
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'safari_rates');
      } catch {
        setFeedback({ type: 'error', text: 'Could not initialize default rate cards.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const officialMax = vehicleType === 'gypsy' ? 6 : 20;
    if (maxGuests < 1 || maxGuests > officialMax) {
      setFeedback({
        type: 'error',
        text: `Guest limit for ${vehicleType === 'gypsy' ? 'Gypsy' : 'Canter'} must be between 1 and ${officialMax}.`,
      });
      return;
    }

    if (!/^https:\/\/.+/.test(sourceUrl.trim())) {
      setFeedback({
        type: 'error',
        text: 'Source URL must be a valid https:// URL (prefer official FMDSS or Rajasthan Tourism pages).',
      });
      return;
    }

    const permitNum = pricingMode === 'verified' ? Math.max(0, Number(officialPermitCharge) || 0) : 0;
    const serviceNum = pricingMode === 'verified' ? Math.max(0, Number(serviceCharge) || 0) : 0;
    const totalNum = permitNum + serviceNum;

    if (pricingMode === 'verified' && permitNum <= 0) {
      setFeedback({
        type: 'error',
        text: 'A verified rate requires a positive official permit charge. Otherwise switch to "Price on request".',
      });
      return;
    }

    if (validUntil < validFrom) {
      setFeedback({
        type: 'error',
        text: 'Valid Until date must be on or after Valid From date.',
      });
      return;
    }

    setSaving(true);
    const rateId = editingId || makeSafeSlug(`${vehicleType}_${visitorCategory}`);
    const previous = rates.find((r) => r.id === rateId);

    try {
      const batch = writeBatch(db);
      const rateRef = doc(db, 'safari_rates', rateId);

      batch.set(rateRef, {
        optionName: optionName.trim().slice(0, 120),
        vehicleType,
        maxGuests: Math.trunc(maxGuests),
        visitorCategory,
        shift,
        currency: currency.trim().toUpperCase().slice(0, 3) || 'INR',
        pricingMode,
        officialPermitCharge: permitNum,
        serviceCharge: serviceNum,
        totalPayable: totalNum,
        sourceUrl: sourceUrl.trim().slice(0, 400),
        sourceLabel: sourceLabel.trim().slice(0, 140),
        applicableConditions: applicableConditions.trim().slice(0, 400),
        validFrom,
        validUntil,
        lastVerifiedDate,
        status,
        updatedAt: serverTimestamp(),
        updatedByUid: user.uid,
        updatedByEmail: user.email || 'admin',
      });

      const logRef = doc(db, 'rate_audit_logs', makeSafeSlug('log'));
      const action = !previous
        ? 'created'
        : previous.status !== status && previous.totalPayable === totalNum
          ? 'status_changed'
          : 'updated';

      batch.set(logRef, {
        rateId,
        optionName: optionName.trim().slice(0, 120),
        action,
        changedByUid: user.uid,
        changedByEmail: user.email || 'admin',
        summary:
          pricingMode === 'verified'
            ? `${action}: Total ${currency} ${totalNum} (Permit ${permitNum} + Service ${serviceNum}); status ${status}; verified ${lastVerifiedDate}; valid until ${validUntil}.`
            : `${action}: Set to Price on request; status ${status}; verified ${lastVerifiedDate}.`,
        previousStatus: previous?.status || '',
        newStatus: status,
        previousTotal: previous?.totalPayable || 0,
        newTotal: totalNum,
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      await Promise.all([loadData(), refreshPublicData()]);
      setEditingId(rateId);
      setFeedback({
        type: 'success',
        text: 'Safari rate saved and recorded in the immutable audit trail.',
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `safari_rates/${rateId}`);
      } catch {
        setFeedback({
          type: 'error',
          text: 'Could not save rate card. Verify all required fields and HTTPS source URL.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRate = async (rate: SafariRate) => {
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'safari_rates', rate.id));
      batch.set(doc(db, 'rate_audit_logs', makeSafeSlug('log')), {
        rateId: rate.id,
        optionName: rate.optionName,
        action: 'deleted',
        changedByUid: user.uid,
        changedByEmail: user.email || 'admin',
        summary: `Deleted rate card (${rate.vehicleType}/${rate.visitorCategory}).`,
        previousStatus: rate.status,
        newStatus: 'deleted',
        previousTotal: rate.totalPayable,
        newTotal: 0,
        createdAt: serverTimestamp(),
      });
      await batch.commit();
      if (editingId === rate.id) startNewRate();
      await Promise.all([loadData(), refreshPublicData()]);
      setFeedback({ type: 'success', text: 'Rate card removed and logged in audit trail.' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `safari_rates/${rate.id}`);
      } catch {
        setFeedback({ type: 'error', text: 'Could not delete rate card.' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-normal text-[#F6F2EA]">
            Safari Rate List &amp; Audit Trail
          </h2>
          <p className="mt-1 text-xs text-[#B6B0A4]">
            Enter source-backed official permit charges + transparent booking-assistance fees.
            Expired rates are automatically flagged and hidden from active quotes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {rates.length === 0 && !loading && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSeedDefaultPlaceholders()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#C8A664]/60 bg-[#15241B] px-4 py-2 text-xs font-semibold text-[#F6F2EA] hover:border-[#C8A664] cursor-pointer"
            >
              <span>Initialize 4 Default Cards (Price on Request)</span>
            </button>
          )}
          <button
            type="button"
            onClick={startNewRate}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-[#B89452] px-4 py-2 text-xs font-semibold text-[#0B120E] hover:bg-[#C8A664] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Rate Card</span>
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#F6F2EA]/20 px-3.5 py-2 text-xs text-[#F6F2EA] hover:border-[#C8A664] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-sm border p-3.5 text-xs ${
            feedback.type === 'error'
              ? 'border-[#E07A5F]/50 bg-[#2A1410] text-[#FADAD1]'
              : 'border-[#C8A664]/45 bg-[#15241B] text-[#E5E0D5]'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E07A5F]" />
          ) : (
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A664]" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Existing Rate Cards */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#C8A664]">
            Stored Rate Cards ({rates.length})
          </h3>
          {loading ? (
            <p className="text-xs text-[#A8A296]">Loading rate cards…</p>
          ) : rates.length === 0 ? (
            <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6 text-xs leading-relaxed text-[#B6B0A4]">
              No rate cards stored in Firestore yet. Public visitors currently see safe
              Price-on-Request defaults. Click “Initialize 4 Default Cards” or create a new verified
              rate card on the right.
            </div>
          ) : (
            rates.map((rate) => {
              const expired = isRateExpired(rate, todayIso);
              return (
                <div
                  key={rate.id}
                  className={`rounded-sm border p-4 ${
                    editingId === rate.id
                      ? 'border-[#C8A664] bg-[#16261D]'
                      : 'border-[#F6F2EA]/12 bg-[#111C16]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => selectRateForEdit(rate)}
                      className="text-left flex-1 cursor-pointer"
                    >
                      <p className="text-sm font-medium text-[#F6F2EA]">{rate.optionName}</p>
                      <p className="mt-0.5 text-xs text-[#CFC9BD] capitalize tabular-nums">
                        {rate.vehicleType} (max {rate.maxGuests}) · {rate.visitorCategory} ·{' '}
                        {rate.shift}
                      </p>
                      <p className="mt-1 text-xs font-semibold tabular-nums text-[#C8A664]">
                        {rate.pricingMode === 'verified'
                          ? `${formatMoney(rate.totalPayable, rate.currency)} (Permit ${rate.officialPermitCharge} + Service ${rate.serviceCharge})`
                          : 'Price on request'}
                      </p>
                      <p className="mt-1 text-[11px] text-[#A8A296] tabular-nums">
                        Status: <span className="text-[#E5E0D5]">{rate.status}</span>
                        {expired && (
                          <span className="ml-2 font-semibold text-[#F29C85]">EXPIRED</span>
                        )}{' '}
                        · Verified {rate.lastVerifiedDate}
                      </p>
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${rate.optionName}`}
                      onClick={() => void handleDeleteRate(rate)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#F6F2EA]/12 text-[#A8A296] hover:border-[#E07A5F] hover:text-[#F29C85] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Rate Editor Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSaveRate}
            className="rounded-sm border border-[#F6F2EA]/15 bg-[#111C16] p-6 space-y-5"
          >
            <div className="border-b border-[#F6F2EA]/10 pb-3">
              <h3 className="font-serif text-2xl font-normal text-[#F6F2EA]">
                {editingId ? `Edit Rate Card (${editingId})` : 'Create Verified Safari Rate Card'}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="rate-name" className="block text-xs font-medium text-[#E5E0D5]">
                  Option Name
                </label>
                <input
                  id="rate-name"
                  type="text"
                  required
                  maxLength={120}
                  value={optionName}
                  onChange={(e) => setOptionName(e.target.value)}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                />
              </div>

              <div>
                <label htmlFor="rate-vehicle" className="block text-xs font-medium text-[#E5E0D5]">
                  Vehicle Type
                </label>
                <select
                  id="rate-vehicle"
                  value={vehicleType}
                  onChange={(e) => {
                    const next = e.target.value as 'gypsy' | 'canter';
                    setVehicleType(next);
                    setMaxGuests(next === 'gypsy' ? 6 : 20);
                  }}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                >
                  <option value="gypsy">Gypsy (Official max 6)</option>
                  <option value="canter">Canter (Official max 20)</option>
                </select>
              </div>

              <div>
                <label htmlFor="rate-max-guests" className="block text-xs font-medium text-[#E5E0D5]">
                  Max Guests (1–{vehicleType === 'gypsy' ? 6 : 20})
                </label>
                <input
                  id="rate-max-guests"
                  type="number"
                  min={1}
                  max={vehicleType === 'gypsy' ? 6 : 20}
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(Number(e.target.value))}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="rate-category" className="block text-xs font-medium text-[#E5E0D5]">
                  Visitor Category
                </label>
                <select
                  id="rate-category"
                  value={visitorCategory}
                  onChange={(e) => setVisitorCategory(e.target.value as 'indian' | 'foreign')}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                >
                  <option value="indian">Indian National</option>
                  <option value="foreign">Foreign National</option>
                </select>
              </div>

              <div>
                <label htmlFor="rate-shift" className="block text-xs font-medium text-[#E5E0D5]">
                  Safari Shift
                </label>
                <select
                  id="rate-shift"
                  value={shift}
                  onChange={(e) => setShift(e.target.value as 'morning' | 'afternoon' | 'both')}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                >
                  <option value="both">Morning &amp; Afternoon</option>
                  <option value="morning">Morning Only</option>
                  <option value="afternoon">Afternoon Only</option>
                </select>
              </div>

              <div>
                <label htmlFor="rate-pricing-mode" className="block text-xs font-medium text-[#E5E0D5]">
                  Pricing Mode
                </label>
                <select
                  id="rate-pricing-mode"
                  value={pricingMode}
                  onChange={(e) =>
                    setPricingMode(e.target.value as 'verified' | 'price_on_request')
                  }
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                >
                  <option value="verified">Verified Source-Backed Rate</option>
                  <option value="price_on_request">Price on Request (Unverified)</option>
                </select>
              </div>

              <div>
                <label htmlFor="rate-status" className="block text-xs font-medium text-[#E5E0D5]">
                  Publication Status
                </label>
                <select
                  id="rate-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as RateStatus)}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                >
                  <option value="published">Published</option>
                  <option value="needs_verification">Needs Verification</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>

              {pricingMode === 'verified' && (
                <>
                  <div>
                    <label
                      htmlFor="rate-permit-charge"
                      className="block text-xs font-medium text-[#E5E0D5]"
                    >
                      Official Permit Charge ({currency})
                    </label>
                    <input
                      id="rate-permit-charge"
                      type="number"
                      min={0}
                      max={500000}
                      value={officialPermitCharge}
                      onChange={(e) => setOfficialPermitCharge(Number(e.target.value))}
                      className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rate-service-charge"
                      className="block text-xs font-medium text-[#E5E0D5]"
                    >
                      Booking-Assistance Charge ({currency})
                    </label>
                    <input
                      id="rate-service-charge"
                      type="number"
                      min={0}
                      max={500000}
                      value={serviceCharge}
                      onChange={(e) => setServiceCharge(Number(e.target.value))}
                      className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-2 rounded-sm border border-[#C8A664]/30 bg-[#0B120E] p-3 text-xs flex justify-between tabular-nums">
                    <span className="text-[#CFC9BD]">Computed Total Payable shown to visitor</span>
                    <span className="font-semibold text-[#C8A664]">
                      {formatMoney(
                        (Number(officialPermitCharge) || 0) + (Number(serviceCharge) || 0),
                        currency
                      )}
                    </span>
                  </div>
                </>
              )}

              <div className="sm:col-span-2">
                <label htmlFor="rate-source-url" className="block text-xs font-medium text-[#E5E0D5]">
                  Authoritative Source URL (https://)
                </label>
                <input
                  id="rate-source-url"
                  type="url"
                  required
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                />
              </div>

              <div>
                <label htmlFor="rate-source-label" className="block text-xs font-medium text-[#E5E0D5]">
                  Source Name
                </label>
                <input
                  id="rate-source-label"
                  type="text"
                  required
                  maxLength={140}
                  value={sourceLabel}
                  onChange={(e) => setSourceLabel(e.target.value)}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                />
              </div>

              <div>
                <label htmlFor="rate-currency" className="block text-xs font-medium text-[#E5E0D5]">
                  Currency (3-letter ISO)
                </label>
                <input
                  id="rate-currency"
                  type="text"
                  maxLength={3}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] uppercase"
                />
              </div>

              <div>
                <label htmlFor="rate-valid-from" className="block text-xs font-medium text-[#E5E0D5]">
                  Valid From
                </label>
                <input
                  id="rate-valid-from"
                  type="date"
                  required
                  value={validFrom}
                  onChange={(e) => setValidFrom(e.target.value)}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] [color-scheme:dark]"
                />
              </div>

              <div>
                <label htmlFor="rate-valid-until" className="block text-xs font-medium text-[#E5E0D5]">
                  Valid Until (Auto-expires after)
                </label>
                <input
                  id="rate-valid-until"
                  type="date"
                  required
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] [color-scheme:dark]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="rate-verified-date" className="block text-xs font-medium text-[#E5E0D5]">
                  Last Verified Date (Displayed publicly beside rate)
                </label>
                <input
                  id="rate-verified-date"
                  type="date"
                  required
                  value={lastVerifiedDate}
                  onChange={(e) => setLastVerifiedDate(e.target.value)}
                  className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] [color-scheme:dark]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="rate-conditions" className="block text-xs font-medium text-[#E5E0D5]">
                  Applicable Dates &amp; Conditions
                </label>
                <textarea
                  id="rate-conditions"
                  rows={2}
                  required
                  maxLength={400}
                  value={applicableConditions}
                  onChange={(e) => setApplicableConditions(e.target.value)}
                  className="mt-1.5 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-11 items-center justify-center rounded-sm bg-[#B89452] px-6 py-2.5 text-sm font-semibold text-[#0B120E] hover:bg-[#C8A664] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving & Logging Audit…' : 'Save Rate Card'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Immutable Audit Trail */}
      <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6">
        <h3 className="font-serif text-2xl font-normal text-[#F6F2EA]">
          Rate Change Audit Trail (Immutable)
        </h3>
        <p className="mt-1 text-xs text-[#A8A296]">
          Every rate creation, tariff update, status change, or deletion is permanently recorded.
        </p>

        {auditLogs.length === 0 ? (
          <p className="mt-4 text-xs text-[#A8A296]">No audit entries recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#F6F2EA]/12 text-[#C8A664]">
                  <th className="py-2 pr-4 font-semibold">Option</th>
                  <th className="py-2 pr-4 font-semibold">Action</th>
                  <th className="py-2 pr-4 font-semibold">Changed By</th>
                  <th className="py-2 font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6F2EA]/10 text-[#CFC9BD]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-medium text-[#F6F2EA]">{log.optionName}</td>
                    <td className="py-2.5 pr-4 capitalize">{log.action}</td>
                    <td className="py-2.5 pr-4">{log.changedByEmail}</td>
                    <td className="py-2.5">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
