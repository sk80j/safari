import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { AlertCircle, Check, RefreshCw, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  BookingEnquiry,
  ENQUIRY_STATUSES,
  EnquiryStatus,
  formatMoney,
  getTodayIsoDate,
} from '../../types/safari';

export function AdminEnquiriesTab() {
  const [enquiries, setEnquiries] = useState<BookingEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Edit form state for selected enquiry
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('New enquiry');
  const [editConfirmRef, setEditConfirmRef] = useState('');
  const [editIssuedDate, setEditIssuedDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const q = query(
        collection(db, 'booking_enquiries'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const rows: BookingEnquiry[] = snap.docs.map((d) => ({
        ...(d.data() as Omit<BookingEnquiry, 'id'>),
        id: d.id,
      }));
      setEnquiries(rows);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'booking_enquiries');
      } catch {
        setFeedback({
          type: 'error',
          text: 'Could not load booking enquiries. Verify you are signed in with an authorized admin account.',
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const selectEnquiry = (item: BookingEnquiry) => {
    setSelectedId(item.id);
    setEditStatus(item.status);
    setEditConfirmRef(item.officialConfirmationRef || '');
    setEditIssuedDate(item.officialPermitIssuedDate || '');
    setEditNotes(item.internalNotes || '');
    setConfirmDeleteId(null);
    setFeedback(null);
  };

  const selectedEnquiry = enquiries.find((e) => e.id === selectedId) || null;

  const filteredEnquiries =
    statusFilter === 'all'
      ? enquiries
      : enquiries.filter((item) => item.status === statusFilter);

  const handleSaveEnquiry = async () => {
    if (!selectedEnquiry) return;
    setFeedback(null);

    const trimmedRef = editConfirmRef.trim();
    const trimmedDate = editIssuedDate.trim();

    if (editStatus === 'Permit confirmed') {
      if (trimmedRef.length < 4) {
        setFeedback({
          type: 'error',
          text: 'Cannot mark as "Permit confirmed" without entering the genuine official Rajasthan Forest Department confirmation reference (at least 4 characters).',
        });
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
        setFeedback({
          type: 'error',
          text: 'Please enter the official permit issued date (YYYY-MM-DD) before confirming.',
        });
        return;
      }
    }

    setSaving(true);
    try {
      await updateDoc(doc(db, 'booking_enquiries', selectedEnquiry.id), {
        status: editStatus,
        officialConfirmationRef: trimmedRef.slice(0, 120),
        officialPermitIssuedDate: trimmedDate.slice(0, 10),
        internalNotes: editNotes.trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      });

      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selectedEnquiry.id
            ? {
                ...item,
                status: editStatus,
                officialConfirmationRef: trimmedRef.slice(0, 120),
                officialPermitIssuedDate: trimmedDate.slice(0, 10),
                internalNotes: editNotes.trim().slice(0, 1000),
              }
            : item
        )
      );
      setFeedback({ type: 'success', text: 'Enquiry status and notes saved.' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `booking_enquiries/${selectedEnquiry.id}`);
      } catch {
        setFeedback({
          type: 'error',
          text: 'Update rejected by server validation. Check status rules and confirmation reference.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEnquiry = async (enquiryId: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      await deleteDoc(doc(db, 'booking_enquiries', enquiryId));
      setEnquiries((prev) => prev.filter((e) => e.id !== enquiryId));
      if (selectedId === enquiryId) setSelectedId(null);
      setConfirmDeleteId(null);
      setFeedback({
        type: 'success',
        text: 'Customer enquiry permanently deleted under data retention policy.',
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `booking_enquiries/${enquiryId}`);
      } catch {
        setFeedback({ type: 'error', text: 'Could not delete enquiry record.' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-normal text-[#F6F2EA]">
            Customer Booking Enquiries
          </h2>
          <p className="mt-1 text-xs text-[#B6B0A4]">
            Protected PII records. Only mark “Permit confirmed” after issuing a genuine permit on
            FMDSS and recording its official confirmation reference.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadEnquiries()}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-sm border border-[#F6F2EA]/20 px-4 py-2 text-xs font-medium text-[#F6F2EA] hover:border-[#C8A664] whitespace-nowrap self-start cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', ...ENQUIRY_STATUSES] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`min-h-9 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              statusFilter === status
                ? 'bg-[#B89452] text-[#0B120E]'
                : 'border border-[#F6F2EA]/15 bg-[#111C16] text-[#CFC9BD] hover:border-[#C8A664]'
            }`}
          >
            {status === 'all' ? `All (${enquiries.length})` : status}
          </button>
        ))}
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left List */}
        <div className="lg:col-span-6 space-y-3">
          {loading ? (
            <div className="rounded-sm border border-[#F6F2EA]/10 bg-[#111C16] p-8 text-center text-xs text-[#B6B0A4]">
              Loading enquiries…
            </div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="rounded-sm border border-[#F6F2EA]/10 bg-[#111C16] p-8 text-center text-sm text-[#B6B0A4]">
              No booking enquiries found for this filter.
            </div>
          ) : (
            filteredEnquiries.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectEnquiry(item)}
                  className={`w-full rounded-sm border p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#C8A664] bg-[#16261D]'
                      : 'border-[#F6F2EA]/12 bg-[#111C16] hover:border-[#F6F2EA]/30'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-medium text-sm text-[#F6F2EA]">{item.visitorName}</p>
                    <span className="text-xs font-medium text-[#C8A664] whitespace-nowrap">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#CFC9BD] tabular-nums">
                    {item.safariDate} · <span className="capitalize">{item.preferredShift}</span> ·{' '}
                    <span className="capitalize">{item.vehicleType}</span> ({item.guests} guests) ·{' '}
                    {item.nationality === 'indian' ? 'Indian' : 'Foreign'}
                  </p>
                  <p className="mt-1 text-[11px] text-[#A8A296] tabular-nums">
                    WhatsApp: {item.whatsappNumber} · Ref: {item.id}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail / Status Transition Editor */}
        <div className="lg:col-span-6">
          {!selectedEnquiry ? (
            <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-8 text-center text-sm text-[#A8A296]">
              Select a booking enquiry on the left to review details, update status, record an
              official FMDSS confirmation reference, or delete under data retention rules.
            </div>
          ) : (
            <div className="rounded-sm border border-[#C8A664]/35 bg-[#111C16] p-6 space-y-5">
              <div className="border-b border-[#F6F2EA]/10 pb-4">
                <p className="font-mono text-xs text-[#A8A296] tabular-nums">
                  {selectedEnquiry.id}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-normal text-[#F6F2EA]">
                  {selectedEnquiry.visitorName}
                </h3>
                <p className="mt-1 text-xs text-[#CFC9BD] tabular-nums">
                  WhatsApp / Callback: {selectedEnquiry.whatsappNumber}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-[#A8A296]">Safari Date &amp; Shift</dt>
                  <dd className="mt-0.5 text-[#F6F2EA] tabular-nums capitalize">
                    {selectedEnquiry.safariDate} · {selectedEnquiry.preferredShift}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#A8A296]">Vehicle &amp; Guests</dt>
                  <dd className="mt-0.5 text-[#F6F2EA] tabular-nums capitalize">
                    {selectedEnquiry.vehicleType} · {selectedEnquiry.guests} guests
                  </dd>
                </div>
                <div>
                  <dt className="text-[#A8A296]">Nationality</dt>
                  <dd className="mt-0.5 text-[#F6F2EA] capitalize">
                    {selectedEnquiry.nationality}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#A8A296]">Quoted Pricing</dt>
                  <dd className="mt-0.5 text-[#F6F2EA] tabular-nums">
                    {selectedEnquiry.quotedPricingMode === 'verified'
                      ? `${formatMoney(
                          selectedEnquiry.quotedTotalPayable,
                          selectedEnquiry.quotedCurrency
                        )} (Permit ${formatMoney(
                          selectedEnquiry.quotedPermitCharge,
                          selectedEnquiry.quotedCurrency
                        )} + Service ${formatMoney(
                          selectedEnquiry.quotedServiceCharge,
                          selectedEnquiry.quotedCurrency
                        )})`
                      : 'Confirm current price on WhatsApp'}
                  </dd>
                </div>
                {selectedEnquiry.zonePreference && (
                  <div className="col-span-2">
                    <dt className="text-[#A8A296]">Zone Preference</dt>
                    <dd className="mt-0.5 text-[#F6F2EA]">{selectedEnquiry.zonePreference}</dd>
                  </div>
                )}
              </dl>

              <div className="space-y-4 border-t border-[#F6F2EA]/10 pt-4">
                <div>
                  <label htmlFor="admin-status" className="block text-xs font-medium text-[#E5E0D5]">
                    Booking Status
                  </label>
                  <select
                    id="admin-status"
                    value={editStatus}
                    onChange={(e) => {
                      const next = e.target.value as EnquiryStatus;
                      setEditStatus(next);
                      if (next === 'Permit confirmed' && !editIssuedDate) {
                        setEditIssuedDate(getTodayIsoDate());
                      }
                    }}
                    className="mt-1.5 block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] focus:border-[#C8A664]"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-confirm-ref"
                      className="block text-xs font-medium text-[#E5E0D5]"
                    >
                      Official FMDSS Confirmation Reference{' '}
                      {editStatus === 'Permit confirmed' && (
                        <span className="text-[#F29C85]">* Required</span>
                      )}
                    </label>
                    <input
                      id="admin-confirm-ref"
                      type="text"
                      maxLength={120}
                      placeholder="Official FMDSS permit / receipt ID"
                      value={editConfirmRef}
                      onChange={(e) => setEditConfirmRef(e.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] placeholder:text-[#7D786E] focus:border-[#C8A664]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-issued-date"
                      className="block text-xs font-medium text-[#E5E0D5]"
                    >
                      Official Permit Issued Date{' '}
                      {editStatus === 'Permit confirmed' && (
                        <span className="text-[#F29C85]">* Required</span>
                      )}
                    </label>
                    <input
                      id="admin-issued-date"
                      type="date"
                      value={editIssuedDate}
                      onChange={(e) => setEditIssuedDate(e.target.value)}
                      className="mt-1.5 block min-h-11 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] [color-scheme:dark] focus:border-[#C8A664]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-notes" className="block text-xs font-medium text-[#E5E0D5]">
                    Internal Staff Notes (Never store ID scans or card numbers)
                  </label>
                  <textarea
                    id="admin-notes"
                    rows={3}
                    maxLength={1000}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Record availability check results, callback notes, or official portal status..."
                    className="mt-1.5 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA] placeholder:text-[#7D786E] focus:border-[#C8A664]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F2EA]/10 pt-4">
                {confirmDeleteId === selectedEnquiry.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleDeleteEnquiry(selectedEnquiry.id)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-[#A8382B] px-3.5 py-2 text-xs font-semibold text-[#FFF4F2] hover:bg-[#C04436] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Confirm Permanent Delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-xs text-[#CFC9BD] underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedEnquiry.id)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#E07A5F]/40 px-3.5 py-2 text-xs font-medium text-[#F29C85] hover:bg-[#2A1410] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete (Retention Policy)</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveEnquiry()}
                  className="inline-flex min-h-11 items-center justify-center rounded-sm bg-[#B89452] px-6 py-2.5 text-sm font-semibold text-[#0B120E] hover:bg-[#C8A664] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving…' : 'Save Update'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
