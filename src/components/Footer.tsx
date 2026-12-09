import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { BrandCrest } from './BrandMark.tsx';
import { useLanguage } from '../contexts/LanguageContext.tsx';
import type { WebsiteSettings } from '../types/ecosystem.ts';
import type { PublicRoute } from './Header.tsx';

interface FooterProps {
  settings: WebsiteSettings | null;
  onNavigate: (route: PublicRoute) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const { lang, bi, t } = useLanguage();

  const go = (route: PublicRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 bg-[#FFFFFF] dark:bg-[#22352A] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BrandCrest className="w-9 h-9 shrink-0" />
              <div>
                <p className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">
                  {settings ? bi(settings.cooperativeName) : t('brandShort')}
                </p>
                <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
                  {settings?.registrationNumber || 'Coop Reg. No. 1482/068/069'}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 max-w-md leading-relaxed">
              {settings ? bi(settings.tagline) : ''}
            </p>
            <div className="space-y-2 text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 text-[#245B38] dark:text-[#A7D2AE] mt-0.5" />
                <span>{settings ? bi(settings.address) : 'Khopasi, Panauti-6, Kavrepalanchok'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-[#245B38] dark:text-[#A7D2AE]" />
                <span className="tabular-nums">{settings?.phone || '+977-11-440281'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-[#245B38] dark:text-[#A7D2AE]" />
                <span>{settings?.email || 'info@paurakhi.coop.np'}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? 'सार्वजनिक पृष्ठहरू' : 'Cooperative Links'}
            </h3>
            <ul className="space-y-2 text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75">
              <li>
                <button type="button" onClick={() => go('about')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('navAbout')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('services')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('navServices')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('products')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('navProducts')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('updates')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('navUpdates')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('reports')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('navReports')}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? 'डिजिटल सेवा र सुशासन' : 'Portals & Compliance'}
            </h3>
            <ul className="space-y-2 text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75">
              <li>
                <button type="button" onClick={() => go('apply')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('ecosystemApply')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('member')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('ecosystemMember')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('admin')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {t('ecosystemAdmin')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('contact')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {lang === 'np' ? 'प्रश्नोत्तर तथा सम्पर्क' : 'FAQ & Contact Us'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('privacy')} className="hover:text-[#245B38] dark:hover:text-[#A7D2AE]">
                  {lang === 'np' ? 'गोपनीयता नीति (ऐन २०७५)' : 'Privacy Policy & By-Laws'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
          <p>
            © {new Date().getFullYear()} {settings ? bi(settings.cooperativeName) : 'Paurakhi Multipurpose Cooperative Ltd.'} ·{' '}
            {lang === 'np' ? 'सहकारी ऐन २०७४ र गोपनीयता ऐन २०७५ अनुरूप सञ्चालित' : 'Operated under Cooperative Act 2074 & Privacy Act 2075 (Nepal)'}
          </p>
          <p>paurakhi.coop.np</p>
        </div>
      </div>
    </footer>
  );
}
