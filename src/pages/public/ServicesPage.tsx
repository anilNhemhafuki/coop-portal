import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { CooperativeService, MembershipType } from '../../types/ecosystem.ts';
import type { PublicRoute } from '../../components/Header.tsx';

interface ServicesPageProps {
  services: CooperativeService[];
  membershipTypes: MembershipType[];
  onNavigate: (route: PublicRoute) => void;
}

export function ServicesPage({ services, membershipTypes, onNavigate }: ServicesPageProps) {
  const { lang, bi, formatMoney } = useLanguage();
  const [catFilter, setCatFilter] = useState<'all' | 'savings' | 'credit' | 'agriculture' | 'welfare'>('all');

  const filtered = catFilter === 'all' ? services : services.filter((s) => s.category === catFilter);

  const categories: { id: typeof catFilter; label: string }[] = [
    { id: 'all', label: lang === 'np' ? 'सबै सेवा' : 'All Services' },
    { id: 'savings', label: lang === 'np' ? 'बचत' : 'Savings' },
    { id: 'credit', label: lang === 'np' ? 'कृषि कर्जा' : 'Agri Credit' },
    { id: 'agriculture', label: lang === 'np' ? 'संकलन र बजार' : 'Market Linkage' },
    { id: 'welfare', label: lang === 'np' ? 'बीमा र कल्याण' : 'Welfare' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
            {lang === 'np' ? 'सहकारी सेवा तथा सदस्यता योजनाहरू' : 'Cooperative Services & Membership Plans'}
          </h1>
          <p className="text-base text-[#202820]/75 dark:text-[#F2F5F1]/75">
            {lang === 'np'
              ? 'बचत परिचालन, सहुलियत कृषि कर्जा, शीतभण्डार र सदस्य कल्याण सेवाहरूको विस्तृत विवरण।'
              : 'Transparent member financial schemes and agricultural value-chain support backed by Cooperative Act 2074 compliance.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                catFilter === c.id
                  ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                  : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((srv, idx) => (
          <div
            key={srv.id}
            className="p-7 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                0{idx + 1}. {bi(srv.interestOrTerm)}
              </p>
              <h2 className="text-xl font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(srv.title)}</h2>
              <p className="text-sm font-medium text-[#202820]/85 dark:text-[#F2F5F1]/85">{bi(srv.summary)}</p>
              <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(srv.details)}</p>
            </div>
            <div className="pt-4 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
                <span className="font-semibold">{lang === 'np' ? 'पात्रता:' : 'Eligibility:'}</span> {bi(srv.eligibility)}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('apply')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline whitespace-nowrap shrink-0"
              >
                <span>{lang === 'np' ? 'सदस्य बन्नुहोस्' : 'Apply for Membership'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Membership Information & Tiers */}
      <section className="space-y-6 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <div>
            <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? 'सदस्यताका प्रकार र शेयर मापदण्ड' : 'Membership Categories & Share Criteria'}
            </h2>
            <p className="text-sm text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">
              {lang === 'np' ? 'प्रत्येक शेयर कित्ता मूल्य रु. १०० निर्धारण गरिएको छ।' : 'Each cooperative share unit is valued at NPR 100.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('apply')}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C] whitespace-nowrap shrink-0"
          >
            {lang === 'np' ? 'अनलाइन आवेदन फारम' : 'Start Membership Application'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {membershipTypes.map((mt) => (
            <div
              key={mt.id}
              className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">{mt.code}</p>
                <h3 className="text-lg font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(mt.name)}</h3>
                <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(mt.description)}</p>
              </div>
              <dl className="pt-4 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#202820]/65 dark:text-[#F2F5F1]/65">{lang === 'np' ? 'न्यूनतम शेयर कित्ता' : 'Minimum Shares'}</dt>
                  <dd className="font-mono-tabular font-semibold">{mt.minimumShares} units</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#202820]/65 dark:text-[#F2F5F1]/65">{lang === 'np' ? 'न्यूनतम शेयर पूँजी' : 'Minimum Capital'}</dt>
                  <dd className="font-mono-tabular font-semibold">{formatMoney(mt.minimumShares * mt.sharePriceNpr)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#202820]/65 dark:text-[#F2F5F1]/65">{lang === 'np' ? 'प्रवेश शुल्क' : 'Entry Fee'}</dt>
                  <dd className="font-mono-tabular font-semibold">{formatMoney(mt.entryFeeNpr)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
