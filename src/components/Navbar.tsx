import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Rates & Options', id: 'safari-rates' },
  { label: 'Book Safari', id: 'plan-safari' },
  { label: 'Visit Info', id: 'visit-info' },
  { label: 'FAQs', id: 'faqs' },
];

export function Navbar({ onNavigateSection }: NavbarProps) {
  const { siteSettings } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#0B120E]/95 backdrop-blur-md border-b border-[#F6F2EA]/10'
          : 'bg-gradient-to-b from-[#0B120E]/85 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('top');
          }}
          className="font-serif text-lg sm:text-xl font-medium tracking-[0.06em] text-[#F6F2EA] whitespace-nowrap shrink-0 hover:text-[var(--accent-hover,#C8A664)] transition-colors"
        >
          {siteSettings.logoText}
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D6D1C6]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[var(--accent-hover,#C8A664)] hover:text-[#F6F2EA] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('plan-safari')}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[var(--accent-primary,#B89452)] px-5 py-2.5 text-sm font-semibold text-[#0B120E] hover:bg-[var(--accent-hover,#C8A664)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book on WhatsApp
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#F6F2EA]/20 text-[#F6F2EA] hover:border-[var(--accent-hover,#C8A664)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#F6F2EA]/10 bg-[#0B120E] px-4 pb-6 pt-4 md:hidden"
        >
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="flex min-h-11 items-center border-b border-[#F6F2EA]/10 py-2 text-base text-[#E5E0D5] hover:text-[var(--accent-hover,#C8A664)]"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => handleLinkClick('plan-safari')}
              className="flex min-h-11 w-full items-center justify-center rounded-sm bg-[var(--accent-primary,#B89452)] px-5 py-3 text-sm font-semibold text-[#0B120E] hover:bg-[var(--accent-hover,#C8A664)] transition-colors cursor-pointer"
            >
              Book on WhatsApp
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
