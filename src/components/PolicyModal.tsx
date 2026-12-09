import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { PolicyKey } from '../data/content';
import { SITE_CONFIG } from '../config/siteConfig';
import { useSiteData } from '../context/SiteDataContext';

interface PolicyModalProps {
  policyKey: PolicyKey | null;
  onClose: () => void;
}

const POLICY_META: Record<PolicyKey, { title: string; subtitle: string }> = {
  about: {
    title: 'About THE BOOKING RANTHAMBORE',
    subtitle: 'Independent safari booking-assistance agency',
  },
  privacy: {
    title: 'Privacy Policy & Data Retention',
    subtitle: 'Minimal data collection and deletion requests',
  },
  terms: {
    title: 'Terms of Use',
    subtitle: 'Independent enquiry scope and official Forest Department authority',
  },
  cancellation: {
    title: 'Cancellation & Refund Policy',
    subtitle: 'Official permits governed by the Rajasthan Forest Department',
  },
};

export function PolicyModal({ policyKey, onClose }: PolicyModalProps) {
  const { siteSettings } = useSiteData();

  useEffect(() => {
    if (!policyKey) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [policyKey, onClose]);

  if (!policyKey) return null;

  const meta = POLICY_META[policyKey];
  const bodyByPolicy: Record<PolicyKey, string> = {
    about: siteSettings.aboutText,
    privacy: `${siteSettings.privacyText}\n\nData deletion contact: ${siteSettings.privacyDeletionEmail}`,
    terms: siteSettings.termsText,
    cancellation: siteSettings.cancellationText,
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B09]/85 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#F6F2EA]/18 bg-[#111C16] p-6 sm:p-8 text-[#F6F2EA] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#F6F2EA]/12 pb-5">
          <div>
            <p className="text-xs font-medium text-[var(--accent-hover,#C8A664)]">
              {meta.subtitle}
            </p>
            <h3
              id="policy-modal-title"
              className="mt-1.5 font-serif text-3xl font-normal text-[#F6F2EA]"
            >
              {meta.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close document"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#F6F2EA]/15 text-[#D8D2C5] hover:border-[#C8A664] hover:text-[#F6F2EA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-4 whitespace-pre-line text-sm leading-relaxed text-[#CFC9BD]">
          {bodyByPolicy[policyKey]}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#F6F2EA]/12 pt-5">
          <a
            href={SITE_CONFIG.officialLinks.fmdssPermitPortal}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-hover,#C8A664)] underline underline-offset-4 hover:text-[#F6F2EA]"
          >
            <span>Open Official Rajasthan Forest Department FMDSS Portal</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#F6F2EA]/25 px-5 py-2 text-xs font-medium text-[#F6F2EA] hover:border-[#C8A664] hover:text-[#C8A664] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
