import { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

export function FaqSection() {
  const { siteSettings } = useSiteData();
  const items = siteSettings.faqs || [];
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (items.length === 0) return null;

  return (
    <section
      id="faqs"
      aria-labelledby="faqs-heading"
      className="bg-[#111C16] py-16 sm:py-24 text-[#F6F2EA] border-t border-[#F6F2EA]/10"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#F6F2EA]/12 pb-8">
          <p className="text-xs font-semibold tracking-[0.14em] text-[var(--accent-hover,#C8A664)]">
            Compact FAQ
          </p>
          <h2
            id="faqs-heading"
            className="mt-2 font-serif text-3xl sm:text-5xl font-normal leading-tight text-[#F6F2EA]"
          >
            Permits, vehicles, charges &amp; rules.
          </h2>
        </div>

        <div className="mt-2 divide-y divide-[#F6F2EA]/12">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div key={item.id} className="py-4">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-start justify-between gap-6 py-2 text-left cursor-pointer group"
                  >
                    <span className="font-serif text-2xl font-normal text-[#F6F2EA] group-hover:text-[var(--accent-hover,#C8A664)] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`mt-1.5 h-5 w-5 shrink-0 text-[#B6B0A4] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[var(--accent-hover,#C8A664)]' : ''
                      }`}
                    />
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="mt-2.5 pr-8 text-sm sm:text-base leading-relaxed text-[#CFC9BD]"
                  >
                    <p>{item.answer}</p>
                    {item.officialLinkHref && item.officialLinkLabel && (
                      <a
                        href={item.officialLinkHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-hover,#C8A664)] underline underline-offset-4 hover:text-[#F6F2EA]"
                      >
                        <span>{item.officialLinkLabel}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
