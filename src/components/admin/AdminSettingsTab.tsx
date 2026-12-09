import { useEffect, useState, FormEvent } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertCircle, Check, Plus, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { SITE_CONFIG } from '../../config/siteConfig';
import { useSiteData } from '../../context/SiteDataContext';
import { FaqItem } from '../../data/content';
import {
  ACCENT_PRESETS,
  AccentPreset,
  validateWhatsAppNumber,
} from '../../types/safari';

const LOCAL_HERO_OPTIONS = [
  { label: 'Ranthambore Tiger Trail (Default)', url: SITE_CONFIG.images.heroTiger.src },
  { label: 'Ranthambore Misty Lake & Pavilion', url: SITE_CONFIG.images.padamLake.src },
  { label: 'Ranthambore Fort Ramparts', url: SITE_CONFIG.images.fortRuins.src },
  { label: 'Ranthambore Safari Gypsy Track', url: SITE_CONFIG.images.safariGypsy.src },
];

export function AdminSettingsTab() {
  const { user, siteSettings, refreshPublicData } = useSiteData();

  const [siteTitle, setSiteTitle] = useState(siteSettings.siteTitle);
  const [logoText, setLogoText] = useState(siteSettings.logoText);
  const [accentPreset, setAccentPreset] = useState<AccentPreset>(siteSettings.accentPreset);
  const [heroEyebrow, setHeroEyebrow] = useState(siteSettings.heroEyebrow);
  const [heroHeadline, setHeroHeadline] = useState(siteSettings.heroHeadline);
  const [heroSubtext, setHeroSubtext] = useState(siteSettings.heroSubtext);
  const [heroImageUrl, setHeroImageUrl] = useState(siteSettings.heroImageUrl);
  const [whatsappBusinessNumber, setWhatsappBusinessNumber] = useState(
    siteSettings.whatsappBusinessNumber
  );
  const [contactPhone, setContactPhone] = useState(siteSettings.contactPhone);
  const [contactEmail, setContactEmail] = useState(siteSettings.contactEmail);
  const [privacyDeletionEmail, setPrivacyDeletionEmail] = useState(
    siteSettings.privacyDeletionEmail
  );
  const [officeAddress, setOfficeAddress] = useState(siteSettings.officeAddress);
  const [faqs, setFaqs] = useState<FaqItem[]>(siteSettings.faqs);
  const [aboutText, setAboutText] = useState(siteSettings.aboutText);
  const [privacyText, setPrivacyText] = useState(siteSettings.privacyText);
  const [termsText, setTermsText] = useState(siteSettings.termsText);
  const [cancellationText, setCancellationText] = useState(siteSettings.cancellationText);

  useEffect(() => {
    setSiteTitle(siteSettings.siteTitle);
    setLogoText(siteSettings.logoText);
    setAccentPreset(siteSettings.accentPreset);
    setHeroEyebrow(siteSettings.heroEyebrow);
    setHeroHeadline(siteSettings.heroHeadline);
    setHeroSubtext(siteSettings.heroSubtext);
    setHeroImageUrl(siteSettings.heroImageUrl);
    setWhatsappBusinessNumber(siteSettings.whatsappBusinessNumber);
    setContactPhone(siteSettings.contactPhone);
    setContactEmail(siteSettings.contactEmail);
    setPrivacyDeletionEmail(siteSettings.privacyDeletionEmail);
    setOfficeAddress(siteSettings.officeAddress);
    setFaqs(siteSettings.faqs);
    setAboutText(siteSettings.aboutText);
    setPrivacyText(siteSettings.privacyText);
    setTermsText(siteSettings.termsText);
    setCancellationText(siteSettings.cancellationText);
  }, [siteSettings]);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const validWa = validateWhatsAppNumber(whatsappBusinessNumber);

  const handleFaqChange = (index: number, field: 'question' | 'answer', value: string) => {
    setFaqs((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleAddFaq = () => {
    if (faqs.length >= 15) return;
    setFaqs((prev) => [
      ...prev,
      {
        id: `faq_${Date.now()}`,
        category: 'permits',
        categoryLabel: 'Permits & Official Portal',
        question: 'New FAQ Question',
        answer: 'Enter clear, verified answer here.',
      },
    ]);
  };

  const handleRemoveFaq = (index: number) => {
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFeedback(null);

    const safeImage =
      heroImageUrl.startsWith('/src/assets/images/') || heroImageUrl.startsWith('https://');
    if (!safeImage) {
      setFeedback({
        type: 'error',
        text: 'Hero image URL must be one of the local licensed assets or a valid https:// URL.',
      });
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'site_settings', 'main'), {
        siteTitle: siteTitle.trim().slice(0, 100),
        logoText: logoText.trim().slice(0, 60),
        accentPreset,
        heroEyebrow: heroEyebrow.trim().slice(0, 120),
        heroHeadline: heroHeadline.trim().slice(0, 180),
        heroSubtext: heroSubtext.trim().slice(0, 500),
        heroImageUrl: heroImageUrl.trim().slice(0, 300),
        whatsappBusinessNumber: whatsappBusinessNumber.trim().slice(0, 20),
        contactPhone: contactPhone.trim().slice(0, 100),
        contactEmail: contactEmail.trim().slice(0, 160),
        privacyDeletionEmail: privacyDeletionEmail.trim().slice(0, 160),
        officeAddress: officeAddress.trim().slice(0, 240),
        faqs: faqs.slice(0, 15),
        aboutText: aboutText.trim().slice(0, 3000),
        privacyText: privacyText.trim().slice(0, 4000),
        termsText: termsText.trim().slice(0, 4000),
        cancellationText: cancellationText.trim().slice(0, 3000),
        updatedAt: serverTimestamp(),
        updatedByEmail: user.email || 'admin',
      });
      await refreshPublicData();
      setFeedback({
        type: 'success',
        text: 'Site branding, WhatsApp number, FAQs, and policy text published live.',
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
      } catch {
        setFeedback({
          type: 'error',
          text: 'Could not save site settings. Verify field lengths and image URL.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl font-normal text-[#F6F2EA]">
            Site Content, Branding &amp; WhatsApp Setup
          </h2>
          <p className="mt-1 text-xs text-[#B6B0A4]">
            Manage website title, logo text, design-system accent, hero copy/image, WhatsApp
            Business number, contact details, FAQs, and policies.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-11 items-center justify-center rounded-sm bg-[#B89452] px-6 py-2.5 text-sm font-semibold text-[#0B120E] hover:bg-[#C8A664] disabled:opacity-60 self-start cursor-pointer"
        >
          {saving ? 'Publishing…' : 'Save & Publish Changes'}
        </button>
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

      {/* Branding & WhatsApp */}
      <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="set-title" className="block text-xs font-medium text-[#E5E0D5]">
            Website Title (Browser &amp; SEO)
          </label>
          <input
            id="set-title"
            type="text"
            required
            maxLength={100}
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
          />
        </div>

        <div>
          <label htmlFor="set-logo" className="block text-xs font-medium text-[#E5E0D5]">
            Logo Wordmark Text
          </label>
          <input
            id="set-logo"
            type="text"
            required
            maxLength={60}
            value={logoText}
            onChange={(e) => setLogoText(e.target.value)}
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
          />
        </div>

        <div>
          <label htmlFor="set-accent" className="block text-xs font-medium text-[#E5E0D5]">
            Accent Palette (Within Forest &amp; Gold System)
          </label>
          <select
            id="set-accent"
            value={accentPreset}
            onChange={(e) => setAccentPreset(e.target.value as AccentPreset)}
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
          >
            {(Object.keys(ACCENT_PRESETS) as AccentPreset[]).map((key) => (
              <option key={key} value={key}>
                {ACCENT_PRESETS[key].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="set-wa" className="block text-xs font-medium text-[#E5E0D5]">
            WhatsApp Business Number (International digits only, e.g. 919829012345)
          </label>
          <input
            id="set-wa"
            type="text"
            maxLength={20}
            value={whatsappBusinessNumber}
            onChange={(e) => setWhatsappBusinessNumber(e.target.value)}
            placeholder="91XXXXXXXXXX"
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm font-mono text-[#F6F2EA]"
          />
          <p className="mt-1 text-[11px] text-[#A8A296]">
            {validWa
              ? `Active wa.me target: https://wa.me/${validWa}`
              : 'Currently unconfigured (placeholder). Visitors will see a setup notice until replaced with digits only.'}
          </p>
        </div>
      </div>

      {/* Hero Content */}
      <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6 space-y-4">
        <h3 className="font-serif text-2xl font-normal text-[#F6F2EA]">Hero Section</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-eyebrow" className="block text-xs font-medium text-[#E5E0D5]">
              Hero Eyebrow
            </label>
            <input
              id="set-eyebrow"
              type="text"
              required
              maxLength={120}
              value={heroEyebrow}
              onChange={(e) => setHeroEyebrow(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
            />
          </div>

          <div>
            <label htmlFor="set-hero-preset" className="block text-xs font-medium text-[#E5E0D5]">
              Hero Image Asset
            </label>
            <select
              id="set-hero-preset"
              value={
                LOCAL_HERO_OPTIONS.some((o) => o.url === heroImageUrl) ? heroImageUrl : 'custom'
              }
              onChange={(e) => {
                if (e.target.value !== 'custom') setHeroImageUrl(e.target.value);
              }}
              className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
            >
              {LOCAL_HERO_OPTIONS.map((opt) => (
                <option key={opt.url} value={opt.url}>
                  {opt.label}
                </option>
              ))}
              <option value="custom">Custom HTTPS Image URL</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-hero-url" className="block text-xs font-medium text-[#E5E0D5]">
              Hero Image Path / HTTPS URL
            </label>
            <input
              id="set-hero-url"
              type="text"
              required
              maxLength={300}
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-xs font-mono text-[#F6F2EA]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-headline" className="block text-xs font-medium text-[#E5E0D5]">
              Hero Headline
            </label>
            <input
              id="set-headline"
              type="text"
              required
              maxLength={180}
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="set-subtext" className="block text-xs font-medium text-[#E5E0D5]">
              Hero Subtext
            </label>
            <textarea
              id="set-subtext"
              rows={2}
              required
              maxLength={500}
              value={heroSubtext}
              onChange={(e) => setHeroSubtext(e.target.value)}
              className="mt-1.5 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
            />
          </div>
        </div>
      </div>

      {/* Contact Details */}
      <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <h3 className="sm:col-span-2 font-serif text-2xl font-normal text-[#F6F2EA]">
          Public Contact Details
        </h3>
        <div>
          <label htmlFor="set-phone" className="block text-xs font-medium text-[#E5E0D5]">
            Phone Display
          </label>
          <input
            id="set-phone"
            type="text"
            maxLength={100}
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
          />
        </div>
        <div>
          <label htmlFor="set-email" className="block text-xs font-medium text-[#E5E0D5]">
            Enquiry Email
          </label>
          <input
            id="set-email"
            type="text"
            maxLength={160}
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
          />
        </div>
        <div>
          <label htmlFor="set-del-email" className="block text-xs font-medium text-[#E5E0D5]">
            Privacy &amp; Data Deletion Contact
          </label>
          <input
            id="set-del-email"
            type="text"
            maxLength={160}
            value={privacyDeletionEmail}
            onChange={(e) => setPrivacyDeletionEmail(e.target.value)}
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
          />
        </div>
        <div>
          <label htmlFor="set-address" className="block text-xs font-medium text-[#E5E0D5]">
            Business Name &amp; Office Address
          </label>
          <input
            id="set-address"
            type="text"
            maxLength={240}
            value={officeAddress}
            onChange={(e) => setOfficeAddress(e.target.value)}
            className="mt-1.5 block min-h-10 w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-sm text-[#F6F2EA]"
          />
        </div>
      </div>

      {/* FAQs Editor */}
      <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif text-2xl font-normal text-[#F6F2EA]">
            Compact FAQs ({faqs.length}/15)
          </h3>
          <button
            type="button"
            disabled={faqs.length >= 15}
            onClick={handleAddFaq}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-[#C8A664]/50 px-3 py-1.5 text-xs font-medium text-[#F6F2EA] hover:border-[#C8A664] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={faq.id} className="rounded-sm border border-[#F6F2EA]/10 bg-[#0B120E] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#C8A664] tabular-nums">FAQ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFaq(idx)}
                  className="inline-flex items-center gap-1 text-xs text-[#F29C85] hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Remove</span>
                </button>
              </div>
              <input
                type="text"
                aria-label={`FAQ ${idx + 1} question`}
                value={faq.question}
                onChange={(e) => handleFaqChange(idx, 'question', e.target.value)}
                className="block min-h-10 w-full rounded-sm border border-[#F6F2EA]/15 bg-[#111C16] px-3 py-2 text-sm text-[#F6F2EA]"
              />
              <textarea
                rows={2}
                aria-label={`FAQ ${idx + 1} answer`}
                value={faq.answer}
                onChange={(e) => handleFaqChange(idx, 'answer', e.target.value)}
                className="block w-full rounded-sm border border-[#F6F2EA]/15 bg-[#111C16] px-3 py-2 text-xs text-[#CFC9BD]"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Policies Editor */}
      <div className="rounded-sm border border-[#F6F2EA]/12 bg-[#111C16] p-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <h3 className="sm:col-span-2 font-serif text-2xl font-normal text-[#F6F2EA]">
          About, Terms, Privacy &amp; Cancellation Text
        </h3>
        <div>
          <label htmlFor="pol-about" className="block text-xs font-medium text-[#E5E0D5]">
            About
          </label>
          <textarea
            id="pol-about"
            rows={4}
            maxLength={3000}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="mt-1.5 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-xs text-[#F6F2EA]"
          />
        </div>
        <div>
          <label htmlFor="pol-privacy" className="block text-xs font-medium text-[#E5E0D5]">
            Privacy Policy
          </label>
          <textarea
            id="pol-privacy"
            rows={4}
            maxLength={4000}
            value={privacyText}
            onChange={(e) => setPrivacyText(e.target.value)}
            className="mt-1.5 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-xs text-[#F6F2EA]"
          />
        </div>
        <div>
          <label htmlFor="pol-terms" className="block text-xs font-medium text-[#E5E0D5]">
            Terms of Use
          </label>
          <textarea
            id="pol-terms"
            rows={4}
            maxLength={4000}
            value={termsText}
            onChange={(e) => setTermsText(e.target.value)}
            className="mt-1.5 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-xs text-[#F6F2EA]"
          />
        </div>
        <div>
          <label htmlFor="pol-cancel" className="block text-xs font-medium text-[#E5E0D5]">
            Cancellation Policy
          </label>
          <textarea
            id="pol-cancel"
            rows={4}
            maxLength={3000}
            value={cancellationText}
            onChange={(e) => setCancellationText(e.target.value)}
            className="mt-1.5 block w-full rounded-sm border border-[#F6F2EA]/20 bg-[#0B120E] px-3 py-2 text-xs text-[#F6F2EA]"
          />
        </div>
      </div>
    </form>
  );
}
