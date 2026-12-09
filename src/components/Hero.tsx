import { ArrowDownRight, ExternalLink } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onPlanSafari: () => void;
}

export function Hero({ onPlanSafari }: HeroProps) {
  const { siteSettings } = useSiteData();

  return (
    <section id="top" className="relative bg-[#0B120E]">
      {/* Compact editorial hero keeping primary booking journey close */}
      <div className="relative min-h-[76vh] flex items-end overflow-hidden pt-24 pb-14 sm:pb-20">
        <div className="absolute inset-0">
          <ResilientImage
            src={siteSettings.heroImageUrl || SITE_CONFIG.images.heroTiger.src}
            alt={SITE_CONFIG.images.heroTiger.alt}
            eager
            containerClassName="h-full w-full"
            className="h-full w-full object-cover object-center"
            fallbackTitle="Ranthambore National Park"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B120E] via-[#0B120E]/68 to-[#0B120E]/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B120E]/92 via-[#0B120E]/55 to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium tracking-[0.14em] text-[var(--accent-hover,#C8A664)]">
              {siteSettings.heroEyebrow}
            </p>

            <h1
              className="mt-4 font-serif font-normal leading-[1.08] tracking-tight text-[#F6F2EA]"
              style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4.25rem)' }}
            >
              {siteSettings.heroHeadline}
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#E3DDD1]">
              {siteSettings.heroSubtext}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onPlanSafari}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-sm bg-[var(--accent-primary,#B89452)] px-7 py-3.5 text-sm font-semibold text-[#0B120E] hover:bg-[var(--accent-hover,#C8A664)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Compare Rates &amp; Book</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={SITE_CONFIG.officialLinks.fmdssInventoryReport}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-sm border border-[#F6F2EA]/35 bg-[#0B120E]/55 px-6 py-3.5 text-sm font-medium text-[#F6F2EA] backdrop-blur-sm hover:border-[var(--accent-hover,#C8A664)] hover:text-[var(--accent-hover,#C8A664)] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Check official permit availability</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#C4BEB2]">
              Independent safari booking-assistance agent — not the Rajasthan Forest Department.
              Official availability, zone allotment, prices, and rules are controlled by the Forest
              Department. Wildlife sightings are never guaranteed.
            </p>
          </div>
        </div>
      </div>

      {/* Verified facts orientation strip */}
      <div className="border-y border-[#F6F2EA]/10 bg-[#111C16]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 divide-y divide-[#F6F2EA]/10 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
              <dt className="text-xs font-medium text-[var(--accent-hover,#C8A664)]">
                From Sawai Madhopur
              </dt>
              <dd className="mt-1 font-serif text-2xl sm:text-3xl text-[#F6F2EA] tabular-nums">
                {SITE_CONFIG.verifiedFacts.distanceFromSawaiMadhopurKm} km
              </dd>
              <p className="mt-0.5 text-xs text-[#B6B0A4]">Rajasthan Tourism</p>
            </div>

            <div className="py-5 pl-4 lg:px-6">
              <dt className="text-xs font-medium text-[var(--accent-hover,#C8A664)]">
                Published Season
              </dt>
              <dd className="mt-1 font-serif text-2xl sm:text-3xl text-[#F6F2EA]">Oct – Jun</dd>
              <p className="mt-0.5 text-xs text-[#B6B0A4]">Dates &amp; zones may change</p>
            </div>

            <div className="py-5 pr-4 lg:px-6">
              <dt className="text-xs font-medium text-[var(--accent-hover,#C8A664)]">
                Official Gypsy Limit
              </dt>
              <dd className="mt-1 font-serif text-2xl sm:text-3xl text-[#F6F2EA] tabular-nums">
                Up to {SITE_CONFIG.verifiedFacts.gypsyMaxCapacity}
              </dd>
              <p className="mt-0.5 text-xs text-[#B6B0A4]">Forest Department FMDSS</p>
            </div>

            <div className="py-5 pl-4 lg:px-6 lg:last:pr-0">
              <dt className="text-xs font-medium text-[var(--accent-hover,#C8A664)]">
                Official Canter Limit
              </dt>
              <dd className="mt-1 font-serif text-2xl sm:text-3xl text-[#F6F2EA] tabular-nums">
                Up to {SITE_CONFIG.verifiedFacts.canterMaxCapacity}
              </dd>
              <p className="mt-0.5 text-xs text-[#B6B0A4]">Forest Department FMDSS</p>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
