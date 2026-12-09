import { ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { PolicyKey } from '../data/content';
import { useSiteData } from '../context/SiteDataContext';

interface FooterProps {
  onOpenPolicy: (policy: PolicyKey) => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onOpenPolicy, onNavigateSection }: FooterProps) {
  const { siteSettings } = useSiteData();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0B120E] border-t border-[#F6F2EA]/12 text-[#CFC9BD]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Mandatory visible independence line */}
        <div className="rounded-sm border border-[#C8A664]/25 bg-[#111C16] p-5">
          <p className="text-sm font-medium leading-relaxed text-[#F6F2EA]">
            {SITE_CONFIG.independenceNotice}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#B6B0A4]">
            {siteSettings.logoText} is an independent safari booking-assistance agency—not the
            Government of Rajasthan or the Rajasthan Forest Department. Wildlife sightings are never
            guaranteed.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('top');
              }}
              className="font-serif text-2xl font-medium tracking-[0.06em] text-[#F6F2EA]"
            >
              {siteSettings.logoText}
            </a>
            <div className="mt-3 space-y-1 text-xs leading-relaxed text-[#A8A296]">
              <p>Phone: {siteSettings.contactPhone}</p>
              <p>Email: {siteSettings.contactEmail}</p>
              <p>Privacy deletion: {siteSettings.privacyDeletionEmail}</p>
              <p>{siteSettings.officeAddress}</p>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[var(--accent-hover,#C8A664)]">
              Policies
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('about')}
                  className="hover:text-[#F6F2EA] transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:text-[#F6F2EA] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('terms')}
                  className="hover:text-[#F6F2EA] transition-colors cursor-pointer"
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('cancellation')}
                  className="hover:text-[#F6F2EA] transition-colors cursor-pointer"
                >
                  Cancellation Policy
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[var(--accent-hover,#C8A664)]">
              Official Government Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href={SITE_CONFIG.officialLinks.fmdssPermitPortal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--accent-hover,#C8A664)] transition-colors"
                >
                  <span>Rajasthan Forest Department – FMDSS Permits</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.officialLinks.fmdssInventoryReport}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--accent-hover,#C8A664)] transition-colors"
                >
                  <span>FMDSS Permit Availability</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.officialLinks.rajasthanSso}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--accent-hover,#C8A664)] transition-colors"
                >
                  <span>Rajasthan SSO / Forest &amp; Wildlife</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.officialLinks.rajasthanTourism}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--accent-hover,#C8A664)] transition-colors"
                >
                  <span>Rajasthan Tourism – Ranthambore</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#F6F2EA]/10 pt-6 text-xs text-[#8F8A7F]">
          <p>
            © {year} {siteSettings.logoText}. Independent safari booking-assistance service.
          </p>
          <p>Sawai Madhopur, Rajasthan · Official permits issued via FMDSS only</p>
        </div>
      </div>
    </footer>
  );
}
