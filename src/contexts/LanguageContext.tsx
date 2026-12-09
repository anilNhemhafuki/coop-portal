import React, { createContext, useContext, useState } from 'react';
import type { BilingualText, Language } from '../types/ecosystem.ts';
import { formatLocalizedDate, formatNpr, UI_STRINGS } from '../i18n/translations.ts';

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  t: (key: string, fallback?: string) => string;
  bi: (text: BilingualText | undefined | null) => string;
  formatDate: (isoDate: string) => string;
  formatMoney: (amount: number) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('paurakhi_lang');
      if (saved === 'en' || saved === 'np') return saved;
    } catch {
      // Ignore
    }
    return 'en';
  });

  const setLang = (next: Language) => {
    setLangState(next);
    document.documentElement.lang = next === 'np' ? 'ne' : 'en';
    try {
      localStorage.setItem('paurakhi_lang', next);
    } catch {
      // Ignore
    }
  };

  const t = (key: string, fallback?: string): string => {
    const entry = UI_STRINGS[key];
    if (entry) return entry[lang];
    return fallback ?? key;
  };

  const bi = (text: BilingualText | undefined | null): string => {
    if (!text) return '';
    return text[lang] || text.en || text.np || '';
  };

  const formatDate = (isoDate: string) => formatLocalizedDate(isoDate, lang);
  const formatMoney = (amount: number) => formatNpr(amount, lang);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, bi, formatDate, formatMoney }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
