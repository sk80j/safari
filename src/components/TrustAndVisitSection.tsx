import { ExternalLink, ShieldCheck, MapPin, Calendar } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useSiteData } from '../context/SiteDataContext';
import { ResilientImage } from './ResilientImage';

export function TrustAndVisitSection() {
  const { siteSettings } = useSiteData();

  return (
    <section
      id="visit-info"
      aria-labelledby="visit-info-heading"
      className="bg-[#F4EFE6] py-16 sm:py-24 text-[#141916]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end border-b border-[#141916]/12 pb-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-[var(--accent-on-light,#85652A)]">
              Ranthambore Essentials &amp; Trust
            </p>
            <h2
              id="visit-info-heading"
              className="mt-3 font-serif text-3xl sm:text-5xl font-normal leading-[1.1] text-[#141916]"
            >
              Wild habitat, honest expectations &amp; official rules.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-relaxed text-[#424B45]">
              Ranthambore National Park is a wild dry-deciduous reserve of hills, lakes, and
              historic sandstone ruins—{' '}
              <span className="font-semibold text-[#141916]">
                14 km from Sawai Madhopur
              </span>{' '}
              per Rajasthan Tourism. Sightings of tigers, leopards, sloth bears, deer, crocodiles,
              and birds are possible, never guaranteed.
            </p>
          </div>
        </div>

        {/* Two clean editorial photographs (removing verbose filler chapters) */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <figure>
            <div className="aspect-[4/3] overflow-hidden rounded-sm">
              <ResilientImage
                src={SITE_CONFIG.images.padamLake.src}
                alt={SITE_CONFIG.images.padamLake.alt}
                containerClassName="h-full w-full"
                className="h-full w-full object-cover"
                fallbackTitle="Ranthambore Lakes & Woodland"
              />
            </div>
            <figcaption className="mt-2.5 text-xs text-[#556058]">
              {SITE_CONFIG.images.padamLake.caption}
            </figcaption>
          </figure>

          <figure>
            <div className="aspect-[4/3] overflow-hidden rounded-sm">
              <ResilientImage
                src={SITE_CONFIG.images.fortRuins.src}
                alt={SITE_CONFIG.images.fortRuins.alt}
                containerClassName="h-full w-full"
                className="h-full w-full object-cover"
                fallbackTitle="Ranthambore Fort & Forest Canopy"
              />
            </div>
            <figcaption className="mt-2.5 text-xs text-[#556058]">
              {SITE_CONFIG.images.fortRuins.caption}
            </figcaption>
          </figure>
        </div>

        {/* Compact verified travel & trust facts */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-sm border border-[#141916]/12 bg-[#FAF8F3] p-6">
            <MapPin className="h-5 w-5 text-[var(--accent-on-light,#85652A)]" aria-hidden="true" />
            <h3 className="mt-3 font-serif text-2xl font-normal text-[#141916]">
              Sawai Madhopur Arrival
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#424B45]">
              Located 14 km from Sawai Madhopur railway station and town. Accessible by broad-gauge
              rail and Rajasthan highways from Jaipur and Kota. Allow buffer time before park entry.
            </p>
          </div>

          <div className="rounded-sm border border-[#141916]/12 bg-[#FAF8F3] p-6">
            <Calendar className="h-5 w-5 text-[var(--accent-on-light,#85652A)]" aria-hidden="true" />
            <h3 className="mt-3 font-serif text-2xl font-normal text-[#141916]">
              Season &amp; Official Rules
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#424B45]">
              Rajasthan Tourism publishes the season as October through June, though opening dates,
              shifts, zones, and fees are governed by the Forest Department and can change.
            </p>
          </div>

          <div className="rounded-sm border border-[#141916]/12 bg-[#FAF8F3] p-6">
            <ShieldCheck
              className="h-5 w-5 text-[var(--accent-on-light,#85652A)]"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-serif text-2xl font-normal text-[#141916]">
              ID &amp; Booking Desk
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#424B45]">
              Carry the valid original ID required by your official permit. Never share ID scans,
              card details, or SSO passwords on this site or WhatsApp.
            </p>
            <p className="mt-3 text-xs text-[#556058] break-words">
              Desk: {siteSettings.contactPhone} · {siteSettings.contactEmail}
            </p>
          </div>
        </div>

        {/* Direct Official Sources Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#141916]/12 pt-6 text-xs">
          <span className="font-medium text-[#424B45]">Verified Official Government Sources:</span>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={SITE_CONFIG.officialLinks.fmdssPermitPortal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#141916] underline decoration-[#85652A] underline-offset-4 hover:text-[#85652A]"
            >
              <span>FMDSS Permit Portal</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={SITE_CONFIG.officialLinks.fmdssInventoryReport}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#141916] underline decoration-[#85652A] underline-offset-4 hover:text-[#85652A]"
            >
              <span>FMDSS Availability</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={SITE_CONFIG.officialLinks.rajasthanSso}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#141916] underline decoration-[#85652A] underline-offset-4 hover:text-[#85652A]"
            >
              <span>Rajasthan SSO</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={SITE_CONFIG.officialLinks.rajasthanTourism}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#141916] underline decoration-[#85652A] underline-offset-4 hover:text-[#85652A]"
            >
              <span>Rajasthan Tourism</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
