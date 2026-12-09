import React, { useState } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { ReportDocument } from '../../types/ecosystem.ts';

interface ReportsDownloadsPageProps {
  reports: ReportDocument[];
}

export function ReportsDownloadsPage({ reports }: ReportsDownloadsPageProps) {
  const { lang, bi, formatDate } = useLanguage();
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [previewDoc, setPreviewDoc] = useState<ReportDocument | null>(null);

  const fiscalYears = Array.from(new Set(reports.map((r) => r.fiscalYear)));
  const filtered = reports.filter(
    (r) => (yearFilter === 'all' || r.fiscalYear === yearFilter) && (catFilter === 'all' || r.category === catFilter)
  );

  const categoryLabels: Record<ReportDocument['category'], { en: string; np: string }> = {
    annual_report: { en: 'Annual Report', np: 'वार्षिक प्रतिवेदन' },
    audit_report: { en: 'Audit Report', np: 'लेखापरीक्षण प्रतिवेदन' },
    financial_disclosure: { en: 'Financial Disclosure', np: 'वित्तीय प्रकाशन' },
    annual_program: { en: 'Annual Program', np: 'वार्षिक कार्यक्रम' },
    policy_bylaw: { en: 'Policies & By-Laws', np: 'नीति तथा विनियमावली' },
    agm_notice: { en: 'AGM Information', np: 'साधारण सभा विवरण' },
    member_form: { en: 'Downloadable Form', np: 'डाउनलोड फारम' },
  };

  const triggerTextDownload = (doc: ReportDocument) => {
    const content = [
      `PAURAKHI MULTIPURPOSE COOPERATIVE LTD.`,
      `Document: ${doc.title.en} (${doc.title.np})`,
      `Fiscal Year: ${doc.fiscalYear}`,
      `Category: ${categoryLabels[doc.category].en}`,
      `Published: ${doc.publishedAt}`,
      `Highlights: ${doc.highlights.en}`,
      ``,
      `Description:`,
      doc.description.en,
      ``,
      `Statutory Notice: Published under Nepal Cooperative Act 2074 disclosure standards.`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.fileName.replace(/\.pdf$/i, '.txt');
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
        <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
          {lang === 'np' ? 'सहकारी ऐन २०७४ · नियामक प्रकाशन तथा डाउनलोड' : 'Cooperative Act 2074 · Statutory Disclosures & Downloads'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
          {lang === 'np' ? 'प्रतिवेदन, लेखापरीक्षण र आधिकारिक डाउनलोडहरू' : 'Reports, Audit Disclosures & Downloads'}
        </h1>
        <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 max-w-3xl">
          {lang === 'np'
            ? 'सार्वजनिक पहुँचका लागि स्वीकृत वार्षिक प्रतिवेदन, लेखापरीक्षण वासलात र विनियमावली। सदस्य-मात्र कागजातहरू सदस्य पोर्टल भित्र उपलब्ध छन्।'
            : 'Publicly accessible annual reports, independent audit statements, quarterly disclosures, and by-laws. Members-only budgets are restricted to authenticated Member Portal accounts.'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
              catFilter === 'all'
                ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
            }`}
          >
            {lang === 'np' ? 'सबै प्रकार' : 'All Disclosures'}
          </button>
          {(Object.keys(categoryLabels) as ReportDocument['category'][]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCatFilter(key)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                catFilter === key
                  ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                  : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
              }`}
            >
              {bi(categoryLabels[key])}
            </button>
          ))}
        </div>

        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          aria-label="Filter by fiscal year"
          className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
        >
          <option value="all">{lang === 'np' ? 'सबै आर्थिक वर्ष' : 'All Fiscal Years'}</option>
          {fiscalYears.map((fy) => (
            <option key={fy} value={fy}>
              FY {fy}
            </option>
          ))}
        </select>
      </div>

      {/* Document List */}
      <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#202820]/70 dark:text-[#F2F5F1]/70">
            {lang === 'np' ? 'यस श्रेणीमा कुनै प्रतिवेदन फेला परेन।' : 'No disclosures match the selected filters.'}
          </p>
        ) : (
          filtered.map((doc) => (
            <div key={doc.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                  {bi(categoryLabels[doc.category])} · FY {doc.fiscalYear} · {formatDate(doc.publishedAt)} · {doc.fileSize}
                </p>
                <h2 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(doc.title)}</h2>
                <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75">{bi(doc.description)}</p>
                <p className="text-xs font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">{bi(doc.highlights)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15 hover:bg-[#F6F8F3] dark:hover:bg-[#17251C]"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{lang === 'np' ? 'सारांश हेर्नुहोस्' : 'Inspect'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerTextDownload(doc)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'np' ? 'डाउनलोड' : 'Download'}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" role="dialog" aria-modal="true">
          <div className="w-full max-w-xl rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15 p-6 space-y-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
              <div>
                <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                  FY {previewDoc.fiscalYear} · {previewDoc.fileName}
                </p>
                <h3 className="text-lg font-bold text-[#202820] dark:text-[#F2F5F1] mt-1">{bi(previewDoc.title)}</h3>
              </div>
              <button type="button" onClick={() => setPreviewDoc(null)} className="p-1.5 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#202820]/80 dark:text-[#F2F5F1]/80 leading-relaxed">{bi(previewDoc.description)}</p>
            <div className="p-4 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] text-xs font-mono-tabular leading-relaxed">
              {bi(previewDoc.highlights)}
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => triggerTextDownload(previewDoc)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
              >
                {lang === 'np' ? 'फाइल डाउनलोड गर्नुहोस्' : 'Download Summary File'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
