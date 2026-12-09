import React, { useCallback, useEffect, useState } from 'react';
import { ThemeProvider } from './contexts/ThemeContext.tsx';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { apiRequest } from './lib/api.ts';
import { Header, type PublicRoute } from './components/Header.tsx';
import { OperationalRibbon } from './components/OperationalRibbon.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage, type PublicBundle } from './pages/public/HomePage.tsx';
import { AboutOrganizationPage } from './pages/public/AboutOrganizationPage.tsx';
import { ServicesPage } from './pages/public/ServicesPage.tsx';
import { ProductsPage } from './pages/public/ProductsPage.tsx';
import { UpdatesPage } from './pages/public/UpdatesPage.tsx';
import { ReportsDownloadsPage } from './pages/public/ReportsDownloadsPage.tsx';
import { FaqContactPrivacyPage } from './pages/public/FaqContactPrivacyPage.tsx';
import { MembershipApplyPage } from './pages/public/MembershipApplyPage.tsx';
import { MemberPortal } from './pages/member/MemberPortal.tsx';
import { AdminDashboard } from './pages/admin/AdminDashboard.tsx';
import type {
  BoardMember,
  FaqItem,
  GalleryAlbum,
  MembershipType,
} from './types/ecosystem.ts';

interface FullHomepageResponse extends PublicBundle {
  membershipTypes: MembershipType[];
  boardMembers: BoardMember[];
  gallery: GalleryAlbum[];
  faqs: FaqItem[];
}

function routeFromPath(pathname: string): PublicRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const map: Record<string, PublicRoute> = {
    '/': 'home',
    '/about': 'about',
    '/services': 'services',
    '/products': 'products',
    '/updates': 'updates',
    '/reports': 'reports',
    '/contact': 'contact',
    '/privacy': 'privacy',
    '/apply': 'apply',
    '/member': 'member',
    '/admin': 'admin',
  };
  return map[clean] ?? 'home';
}

function pathFromRoute(route: PublicRoute): string {
  return route === 'home' ? '/' : `/${route}`;
}

function EcosystemApp() {
  const { lang } = useLanguage();
  const [route, setRoute] = useState<PublicRoute>(() => routeFromPath(window.location.pathname));
  const [bundle, setBundle] = useState<FullHomepageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPublicBundle = useCallback(async () => {
    setError(null);
    try {
      const data = await apiRequest<FullHomepageResponse>('/public/homepage');
      setBundle(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load cooperative data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPublicBundle();
  }, [fetchPublicBundle]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(routeFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const titles: Record<PublicRoute, { en: string; np: string }> = {
      home: { en: 'Paurakhi Cooperative | Digital Ecosystem', np: 'पौरखी सहकारी संस्था लि.' },
      about: { en: 'About & Governance | Paurakhi Cooperative', np: 'परिचय र सुशासन | पौरखी सहकारी' },
      services: { en: 'Services & Membership Plans | Paurakhi Cooperative', np: 'सेवा र सदस्यता | पौरखी सहकारी' },
      products: { en: 'Agricultural Produce Showcase | Paurakhi Cooperative', np: 'कृषि उत्पादन प्रदर्शनी | पौरखी सहकारी' },
      updates: { en: 'News, Notices & Events | Paurakhi Cooperative', np: 'समाचार र सूचना | पौरखी सहकारी' },
      reports: { en: 'Reports & Disclosures | Paurakhi Cooperative', np: 'प्रतिवेदन र प्रकाशन | पौरखी सहकारी' },
      contact: { en: 'Contact & FAQ | Paurakhi Cooperative', np: 'सम्पर्क र प्रश्नोत्तर | पौरखी सहकारी' },
      privacy: { en: 'Privacy Policy | Paurakhi Cooperative', np: 'गोपनीयता नीति | पौरखी सहकारी' },
      apply: { en: 'Membership Application | Paurakhi Cooperative', np: 'सदस्यता आवेदन | पौरखी सहकारी' },
      member: { en: 'Member Portal | Paurakhi Cooperative', np: 'सदस्य पोर्टल | पौरखी सहकारी' },
      admin: { en: 'Administration Dashboard | Paurakhi Cooperative', np: 'प्रशासन ड्यासबोर्ड | पौरखी सहकारी' },
    };
    document.title = titles[route][lang];
  }, [route, lang]);

  const navigate = (next: PublicRoute) => {
    setRoute(next);
    const nextPath = pathFromRoute(next);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    if (next !== 'member' && next !== 'admin') {
      void fetchPublicBundle();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F3] text-[#202820] dark:bg-[#17251C] dark:text-[#F2F5F1] transition-colors">
      <Header currentRoute={route} onNavigate={navigate} />
      <OperationalRibbon currentRoute={route} onNavigate={navigate} />

      <div className="flex-1">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
            <div className="h-64 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] animate-pulse border border-[#202820]/10 dark:border-[#F2F5F1]/10" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-40 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] animate-pulse" />
              <div className="h-40 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] animate-pulse" />
              <div className="h-40 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] animate-pulse" />
            </div>
          </div>
        ) : error || !bundle ? (
          <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
            <p className="text-sm text-red-700 dark:text-red-300">{error || 'Unable to load cooperative data.'}</p>
            <button
              type="button"
              onClick={() => void fetchPublicBundle()}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {route === 'home' && <HomePage data={bundle} onNavigate={navigate} />}
            {route === 'about' && (
              <AboutOrganizationPage settings={bundle.settings} boardMembers={bundle.boardMembers} />
            )}
            {route === 'services' && (
              <ServicesPage
                services={bundle.services}
                membershipTypes={bundle.membershipTypes}
                onNavigate={navigate}
              />
            )}
            {route === 'products' && (
              <ProductsPage categories={bundle.productCategories} products={bundle.products} />
            )}
            {route === 'updates' && (
              <UpdatesPage
                news={bundle.news}
                notices={bundle.notices}
                events={bundle.events}
                gallery={bundle.gallery}
              />
            )}
            {route === 'reports' && <ReportsDownloadsPage reports={bundle.reports} />}
            {(route === 'contact' || route === 'privacy') && (
              <FaqContactPrivacyPage mode={route} settings={bundle.settings} faqs={bundle.faqs} />
            )}
            {route === 'apply' && <MembershipApplyPage membershipTypes={bundle.membershipTypes} />}
            {route === 'member' && <MemberPortal />}
            {route === 'admin' && <AdminDashboard onSettingsChanged={() => void fetchPublicBundle()} />}
          </>
        )}
      </div>

      <Footer settings={bundle?.settings ?? null} onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <EcosystemApp />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
