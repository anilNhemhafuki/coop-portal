import React from 'react';
import { Globe, Monitor, Moon, Sun } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext.tsx';
import { useTheme } from '../contexts/ThemeContext.tsx';
import type { PublicRoute } from './Header.tsx';
import type { ThemeMode } from '../types/ecosystem.ts';

interface OperationalRibbonProps {
  currentRoute: PublicRoute;
  onNavigate: (route: PublicRoute) => void;
}

export function OperationalRibbon({ currentRoute, onNavigate }: OperationalRibbonProps) {
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();

  const apps: { route: PublicRoute; label: string; activeMatch: (r: PublicRoute) => boolean }[] = [
    {
      route: 'home',
      label: t('ecosystemPublic'),
      activeMatch: (r) => !['apply', 'member', 'admin'].includes(r),
    },
    {
      route: 'apply',
      label: t('ecosystemApply'),
      activeMatch: (r) => r === 'apply',
    },
    {
      route: 'member',
      label: t('ecosystemMember'),
      activeMatch: (r) => r === 'member',
    },
    {
      route: 'admin',
      label: t('ecosystemAdmin'),
      activeMatch: (r) => r === 'admin',
    },
  ];

  const themes: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: t('themeLight'), icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'dark', label: t('themeDark'), icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'system', label: t('themeSystem'), icon: <Monitor className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="border-b border-[#202820]/10 dark:border-[#F2F5F1]/10 bg-[#F6F8F3] dark:bg-[#17251C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Ecosystem App Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 overflow-x-auto max-w-full">
          {apps.map((app) => {
            const active = app.activeMatch(currentRoute);
            return (
              <button
                key={app.route}
                type="button"
                onClick={() => onNavigate(app.route)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                    : 'text-[#202820]/75 dark:text-[#F2F5F1]/75 hover:text-[#202820] dark:hover:text-[#F2F5F1]'
                }`}
              >
                {app.label}
              </button>
            );
          })}
        </div>

        {/* Language & Theme Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10"
            role="group"
            aria-label="Language switcher"
          >
            <Globe className="w-3.5 h-3.5 ml-1.5 text-[#245B38] dark:text-[#A7D2AE]" />
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                lang === 'en'
                  ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                  : 'text-[#202820]/75 dark:text-[#F2F5F1]/75 hover:text-[#202820] dark:hover:text-[#F2F5F1]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('np')}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                lang === 'np'
                  ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                  : 'text-[#202820]/75 dark:text-[#F2F5F1]/75 hover:text-[#202820] dark:hover:text-[#F2F5F1]'
              }`}
            >
              नेपाली
            </button>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10"
            role="group"
            aria-label="Theme switcher"
          >
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                title={item.label}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  theme === item.id
                    ? 'bg-[#D5A52B]/20 text-[#202820] dark:bg-[#E0B84D]/25 dark:text-[#F2F5F1]'
                    : 'text-[#202820]/70 dark:text-[#F2F5F1]/70 hover:text-[#202820] dark:hover:text-[#F2F5F1]'
                }`}
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
