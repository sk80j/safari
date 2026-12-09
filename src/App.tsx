/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteDataProvider } from './context/SiteDataContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BookingEnquirySection } from './components/BookingEnquirySection';
import { TrustAndVisitSection } from './components/TrustAndVisitSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { PolicyModal } from './components/PolicyModal';
import { AdminPanel } from './components/admin/AdminPanel';
import { PolicyKey } from './data/content';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname === '/admin' ||
    window.location.hash === '#admin'
  );
}

function AppShell() {
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);
  const [showAdmin, setShowAdmin] = useState<boolean>(() => isAdminRoute());

  useEffect(() => {
    const syncRoute = () => setShowAdmin(isAdminRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const exitAdmin = () => {
    window.history.pushState(null, '', '/');
    setShowAdmin(false);
    window.scrollTo({ top: 0 });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (showAdmin) {
    return <AdminPanel onExitAdmin={exitAdmin} />;
  }

  return (
    <div className="min-h-screen bg-[#0B120E] text-[#F6F2EA]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-[#B89452] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#0B120E]"
      >
        Skip to main content
      </a>

      <Navbar onNavigateSection={handleNavigateSection} />

      <main id="main-content">
        <Hero onPlanSafari={() => handleNavigateSection('safari-rates')} />
        <BookingEnquirySection onOpenPolicy={setActivePolicy} />
        <TrustAndVisitSection />
        <FaqSection />
      </main>

      <Footer
        onOpenPolicy={setActivePolicy}
        onNavigateSection={handleNavigateSection}
      />

      <PolicyModal
        policyKey={activePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SiteDataProvider>
        <AppShell />
      </SiteDataProvider>
    </ErrorBoundary>
  );
}
