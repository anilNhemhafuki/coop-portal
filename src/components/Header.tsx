import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandCrest } from './BrandMark.tsx';
import { useLanguage } from '../contexts/LanguageContext.tsx';

export type PublicRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'products'
  | 'updates'
  | 'reports'
  | 'contact'
  | 'privacy'
  | 'apply'
  | 'member'
  | 'admin';

interface HeaderProps {
  currentRoute: PublicRoute;
  onNavigate: (route: PublicRoute) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: PublicRoute; label: string }[] = [
    { route: 'about', label: t('navAbout') },
    { route: 'services', label: t('navServices') },
    { route: 'products', label: t('navProducts') },
    { route: 'updates', label: t('navUpdates') },
    { route: 'reports', label: t('navReports') },
  ];

  const handleNav = (route: PublicRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10 bg-[#FFFFFF]/95 dark:bg-[#22352A]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#245B38] dark:focus-visible:ring-[#A7D2AE] rounded-md"
        >
          <BrandCrest className="w-8 h-8 shrink-0" />
          <span className="text-lg font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1] whitespace-nowrap shrink-0">
            {t('brandShort')}
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'border-[#245B38] dark:border-[#A7D2AE] text-[#245B38] dark:text-[#A7D2AE]'
                    : 'border-transparent text-[#202820]/75 dark:text-[#F2F5F1]/75 hover:text-[#245B38] dark:hover:text-[#A7D2AE] hover:border-[#245B38]/30 dark:hover:border-[#A7D2AE]/30'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action CTA (+ mobile menu trigger on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('member')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 bg-[#245B38] text-white hover:bg-[#1b462b] dark:bg-[#A7D2AE] dark:text-[#17251C] dark:hover:bg-[#93c59b] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#245B38]"
          >
            {t('navPortalBtn')}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 bg-[#FFFFFF] dark:bg-[#22352A] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#202820] dark:text-[#F2F5F1] hover:bg-[#F6F8F3] dark:hover:bg-[#17251C]"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleNav('apply')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#245B38] dark:text-[#A7D2AE] hover:bg-[#F6F8F3] dark:hover:bg-[#17251C]"
          >
            {t('ecosystemApply')}
          </button>
          <button
            type="button"
            onClick={() => handleNav('member')}
            className="block w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
          >
            {t('navPortalBtn')}
          </button>
        </div>
      )}
    </header>
  );
}
