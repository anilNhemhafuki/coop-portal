import React, { useState } from 'react';
import { ArrowRight, Calendar, FileText, MapPin, ShieldCheck } from 'lucide-react';
import { SafeImage } from '../../components/BrandMark.tsx';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type {
  AgriculturalProduct,
  CooperativeService,
  EventItem,
  NewsItem,
  NoticeItem,
  ProductCategory,
  ReportDocument,
  WebsiteSettings,
} from '../../types/ecosystem.ts';
import type { PublicRoute } from '../../components/Header.tsx';
import { ProductInquiryModal } from './ProductInquiryModal.tsx';

export interface PublicBundle {
  settings: WebsiteSettings;
  services: CooperativeService[];
  productCategories: ProductCategory[];
  products: AgriculturalProduct[];
  news: NewsItem[];
  notices: NoticeItem[];
  events: EventItem[];
  reports: ReportDocument[];
}

interface HomePageProps {
  data: PublicBundle;
  onNavigate: (route: PublicRoute) => void;
}

export function HomePage({ data, onNavigate }: HomePageProps) {
  const { lang, bi, t, formatDate } = useLanguage();
  const [selectedProduct, setSelectedProduct] = useState<AgriculturalProduct | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredProducts =
    activeCategory === 'all'
      ? data.products.slice(0, 4)
      : data.products.filter((p) => p.categoryId === activeCategory).slice(0, 4);

  const leadNews = data.news[0];
  const secondaryNews = data.news.slice(1, 3);

  return (
    <div className="space-y-20">
      {/* 1. Hero Section + Full-Width Proof Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
                {t('heroKicker')}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1] leading-[1.15] [text-wrap:balance]">
                {t('heroHeadline')}
              </h1>
              <p className="text-base sm:text-lg text-[#202820]/75 dark:text-[#F2F5F1]/80 leading-relaxed max-w-xl">
                {t('heroSubtext')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('apply')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#245B38] text-white hover:bg-[#1b462b] dark:bg-[#A7D2AE] dark:text-[#17251C] dark:hover:bg-[#93c59b] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('heroPrimaryCta')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium border border-[#202820]/20 dark:border-[#F2F5F1]/20 text-[#202820] dark:text-[#F2F5F1] hover:bg-[#FFFFFF] dark:hover:bg-[#22352A] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('heroSecondaryCta')}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-[#202820]/10 dark:border-[#F2F5F1]/10 bg-[#FFFFFF] dark:bg-[#22352A]">
              <SafeImage
                src="/src/assets/images/hero_paurakhi_coop_1796799329585.jpg"
                alt={lang === 'np' ? 'पौरखी सहकारी कृषि संकलन क्षेत्र' : 'Paurakhi Cooperative terraced agricultural hills in Kavrepalanchok, Nepal'}
                className="w-full h-full object-cover"
                fallbackTitle="Paurakhi Cooperative"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
                <p className="text-xs text-white/80">
                  {bi(data.settings.mapCoordinates.placeLabel)} · {lang === 'np' ? 'दैनिक संकलन खुला' : 'Daily Collection Open'}
                </p>
                <p className="text-sm font-medium mt-0.5">
                  {lang === 'np'
                    ? '४० मेट्रिक टन सौर्य शीतभण्डार र ४८ उत्पादक समूह सञ्जाल'
                    : '40 MT Solar Cold Storage & 48 Member Producer Collectives'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl border border-[#202820]/10 dark:border-[#F2F5F1]/10 bg-[#FFFFFF] dark:bg-[#22352A]">
          <div className="p-5">
            <p className="text-2xl sm:text-3xl font-bold tabular-nums text-[#245B38] dark:text-[#A7D2AE]">
              {data.settings.stats.totalActiveMembers.toLocaleString()}
            </p>
            <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">{t('statMembersLabel')}</p>
          </div>
          <div className="p-5">
            <p className="text-2xl sm:text-3xl font-bold tabular-nums text-[#245B38] dark:text-[#A7D2AE]">
              {data.settings.stats.shareCapitalMillionsNpr.toFixed(1)}M
            </p>
            <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">{t('statCapitalLabel')}</p>
          </div>
          <div className="p-5">
            <p className="text-2xl sm:text-3xl font-bold tabular-nums text-[#245B38] dark:text-[#A7D2AE]">
              {data.settings.stats.producerGroupsCount}
            </p>
            <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">{t('statGroupsLabel')}</p>
          </div>
          <div className="p-5">
            <p className="text-2xl sm:text-3xl font-bold tabular-nums text-[#245B38] dark:text-[#A7D2AE]">
              {data.settings.stats.yearsOfService} {lang === 'np' ? 'वर्ष' : 'Yrs'}
            </p>
            <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">{t('statYearsLabel')}</p>
          </div>
        </div>
      </section>

      {/* 2. About, Vision & Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#202820]/10 dark:border-[#F2F5F1]/10 bg-[#FFFFFF] dark:bg-[#22352A] aspect-[4/3]">
              <SafeImage
                src="/src/assets/images/about_coop_members_1796799330336.jpg"
                alt={lang === 'np' ? 'पौरखी सहकारीका सदस्य कृषकहरू' : 'Paurakhi Cooperative member farmers reviewing harvest ledgers'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
                {lang === 'np' ? 'स्थापना २०६८ · सदस्य केन्द्रित सुशासन' : 'Established 2068 BS · Member-Owned Governance'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
                {t('sectionVisionTitle')}
              </h2>
              <p className="text-base text-[#202820]/80 dark:text-[#F2F5F1]/80 leading-relaxed max-w-2xl">
                {lang === 'np'
                  ? 'पौरखी बहुउद्देश्यीय सहकारी संस्था लि. काभ्रेपलाञ्चोकका स्थानीय कृषक र बचतकर्ताहरूद्वारा सञ्चालित समुदायमा आधारित संस्था हो। हामी सस्तो कृषि कर्जा, गुणस्तरीय भण्डारण र प्रत्यक्ष बजार समन्वय मार्फत कृषकको आम्दानी सुरक्षित गर्दछौं।'
                  : 'Rooted in Panauti and neighboring rural municipalities, Paurakhi Multipurpose Cooperative Ltd. combines democratic member savings and agricultural value-chain infrastructure so hill farmers retain fair harvest value.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10">
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">
                  {lang === 'np' ? 'हाम्रो परिकल्पना (Vision)' : 'Our Vision'}
                </h3>
                <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">
                  {lang === 'np'
                    ? 'आत्मनिर्भर, समृद्ध र पारदर्शी हिमाली कृषि सहकारी समुदायको निर्माण।'
                    : 'Self-reliant Himalayan farming communities anchored by transparent cooperative finance and certified organic markets.'}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">
                  {lang === 'np' ? 'हाम्रो ध्येय (Mission)' : 'Our Mission'}
                </h3>
                <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">
                  {lang === 'np'
                    ? 'सदस्यहरूलाई सहज बचत, न्यून ब्याजदरको उत्पादन कर्जा, शीतभण्डार र उचित मूल्य बजार सुनिश्चित गर्नु।'
                    : 'Deliver accessible savings, harvest-aligned credit, cold-chain grading, and statutory transparency under Cooperative Act 2074.'}
                </p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline"
              >
                <span>{lang === 'np' ? 'सञ्चालक समिति र सांगठनिक संरचना हेर्नुहोस्' : 'View Board of Directors & Organizational Structure'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Services (Editorial Numbered List) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
              {t('sectionServicesTitle')}
            </h2>
            <p className="text-sm text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">
              {lang === 'np' ? 'सदस्य परिवार र कृषक समूहका लागि चार मुख्य सेवा स्तम्भहरू' : 'Four core service pillars tailored to cooperative households and producer collectives'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="text-sm font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline whitespace-nowrap shrink-0"
          >
            {t('viewDetails')} →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 pt-8">
          {data.services.map((srv, idx) => (
            <div
              key={srv.id}
              className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                  0{idx + 1}. {bi(srv.interestOrTerm)}
                </p>
                <h3 className="text-lg font-semibold text-[#202820] dark:text-[#F2F5F1]">{bi(srv.title)}</h3>
                <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(srv.summary)}</p>
              </div>
              <div className="pt-3 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 flex items-center justify-between text-xs text-[#202820]/70 dark:text-[#F2F5F1]/70">
                <span>{bi(srv.eligibility)}</span>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline whitespace-nowrap shrink-0"
                >
                  {t('viewDetails')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Agricultural Products Showcase (No cart / no online payment) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
              {t('sectionProductsTitle')}
            </h2>
            <p className="text-sm text-[#202820]/70 dark:text-[#F2F5F1]/75">{t('sectionProductsNote')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === 'all'
                  ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                  : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
              }`}
            >
              {lang === 'np' ? 'सबै उपज' : 'All Produce'}
            </button>
            {data.productCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  activeCategory === cat.id
                    ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                    : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
                }`}
              >
                {bi(cat.name)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={product.imageUrl}
                  alt={bi(product.name)}
                  className="w-full h-full object-cover"
                  fallbackTitle={bi(product.name)}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-[#245B38] dark:text-[#A7D2AE]">
                    {product.availabilityStatus === 'in_season'
                      ? lang === 'np'
                        ? 'मौसममा उपलब्ध'
                        : 'In Season'
                      : lang === 'np'
                      ? 'सीमित स्टक'
                      : 'Limited Stock'}{' '}
                    · {bi(product.originLocation)}
                  </p>
                  <h3 className="text-base font-semibold text-[#202820] dark:text-[#F2F5F1] leading-snug">
                    {bi(product.name)}
                  </h3>
                  <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 line-clamp-2 leading-relaxed">
                    {bi(product.summary)}
                  </p>
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65 pt-1">
                    {bi(product.producerGroup)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="w-full py-2 px-3 rounded-lg text-xs font-semibold border border-[#245B38] dark:border-[#A7D2AE] text-[#245B38] dark:text-[#A7D2AE] hover:bg-[#245B38] hover:text-white dark:hover:bg-[#A7D2AE] dark:hover:text-[#17251C] transition-colors"
                >
                  {t('inquireProduce')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. News, Notices & Events (3-tier salience) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
            {t('sectionUpdatesTitle')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('updates')}
            className="text-sm font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline whitespace-nowrap shrink-0"
          >
            {lang === 'np' ? 'सबै सूचना र ग्यालरी हेर्नुहोस्' : 'View All News, Notices & Gallery'} →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
          {/* Lead & Secondary News */}
          <div className="lg:col-span-7 space-y-6">
            {leadNews && (
              <div className="rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                <div className="aspect-[16/9]">
                  <SafeImage src={leadNews.imageUrl} alt={bi(leadNews.title)} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 space-y-2">
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
                    {bi(leadNews.category)} · {formatDate(leadNews.publishedAt)}
                  </p>
                  <h3 className="text-xl font-bold text-[#202820] dark:text-[#F2F5F1] leading-snug">
                    {bi(leadNews.title)}
                  </h3>
                  <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">
                    {bi(leadNews.excerpt)}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {secondaryNews.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2"
                >
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
                    {bi(item.category)} · {formatDate(item.publishedAt)}
                  </p>
                  <h4 className="text-base font-semibold text-[#202820] dark:text-[#F2F5F1] leading-snug">
                    {bi(item.title)}
                  </h4>
                  <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 line-clamp-3 leading-relaxed">
                    {bi(item.excerpt)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Notices & Upcoming Events List */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">
                  {lang === 'np' ? 'आधिकारिक सूचनाहरू' : 'Official Notices'}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('updates')}
                  className="text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline"
                >
                  {lang === 'np' ? 'सबै' : 'All'}
                </button>
              </div>
              <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                {data.notices.slice(0, 3).map((notice) => (
                  <div key={notice.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                      {notice.noticeNo} · {formatDate(notice.publishedAt)}
                    </p>
                    <h4 className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">{bi(notice.title)}</h4>
                    <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75">{bi(notice.summary)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
              <h3 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">
                {lang === 'np' ? 'आगामी कार्यक्रमहरू' : 'Upcoming Cooperative Events'}
              </h3>
              <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                {data.events
                  .filter((e) => !e.isPast)
                  .slice(0, 2)
                  .map((evt) => (
                    <div key={evt.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-[#245B38] dark:text-[#A7D2AE]">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {formatDate(evt.eventDate)} · {evt.timeRange}
                        </span>
                      </div>
                      <h4 className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">{bi(evt.title)}</h4>
                      <div className="flex items-center gap-1.5 text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{bi(evt.location)}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Regulatory Reports & Membership CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-[#202820] dark:text-[#F2F5F1]">{t('sectionReportsTitle')}</h2>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline whitespace-nowrap shrink-0"
            >
              {lang === 'np' ? 'सबै प्रतिवेदन' : 'All Disclosures'} →
            </button>
          </div>
          <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
            {data.reports.slice(0, 3).map((rep) => (
              <div key={rep.id} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">
                    FY {rep.fiscalYear} · {rep.fileSize}
                  </p>
                  <h3 className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">{bi(rep.title)}</h3>
                  <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75">{bi(rep.highlights)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15 hover:bg-[#F6F8F3] dark:hover:bg-[#17251C] shrink-0"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 rounded-xl bg-[#245B38] dark:bg-[#22352A] text-white dark:text-[#F2F5F1] border border-[#245B38] dark:border-[#A7D2AE]/30 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#E0B84D]">
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'np' ? 'सहकारी ऐन २०७४ अनुरूप सदस्यता' : 'Open Community Membership'}</span>
            </div>
            <h2 className="text-2xl font-bold leading-snug">
              {lang === 'np'
                ? 'पौरखी सहकारीको सदस्य बन्नुहोस् र अनलाइन आवेदन स्थिति ट्र्याक गर्नुहोस्।'
                : 'Become a member-owner of Paurakhi Cooperative.'}
            </h2>
            <p className="text-sm text-white/85 dark:text-[#F2F5F1]/80 leading-relaxed">
              {lang === 'np'
                ? 'नागरिकता विवरण र आवश्यक कागजात सहित अनलाइन आवेदन पेश गर्नुहोस्। स्वीकृति पछि तपाईंको सदस्य कोड र पोर्टल खाता तुरुन्तै सक्रिय हुनेछ।'
                : 'Submit your personal details and KYC documents online, track review milestones with your tracking code, and activate your Member Portal upon approval.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('apply')}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#D5A52B] text-[#202820] hover:bg-[#c39522] transition-colors whitespace-nowrap shrink-0"
            >
              {t('heroPrimaryCta')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-4 py-2.5 rounded-lg text-sm font-medium border border-white/30 text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'np' ? 'सम्पर्क र प्रश्नोत्तर' : 'Contact & FAQ'}
            </button>
          </div>
        </div>
      </section>

      {selectedProduct && (
        <ProductInquiryModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
