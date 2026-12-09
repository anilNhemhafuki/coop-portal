import React, { useState } from 'react';
import { SafeImage } from '../../components/BrandMark.tsx';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { AgriculturalProduct, ProductCategory } from '../../types/ecosystem.ts';
import { ProductInquiryModal } from './ProductInquiryModal.tsx';

interface ProductsPageProps {
  categories: ProductCategory[];
  products: AgriculturalProduct[];
}

export function ProductsPage({ categories, products }: ProductsPageProps) {
  const { lang, bi, t } = useLanguage();
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<AgriculturalProduct | null>(null);
  const [inquiryProduct, setInquiryProduct] = useState<AgriculturalProduct | null>(null);

  const visibleProducts = products.filter((p) => {
    const matchesCat = selectedCat === 'all' || p.categoryId === selectedCat;
    const text = `${p.name.en} ${p.name.np} ${p.producerGroup.en} ${p.originLocation.en}`.toLowerCase();
    const matchesSearch = !searchQuery.trim() || text.includes(searchQuery.trim().toLowerCase());
    return matchesCat && matchesSearch;
  });

  const availabilityLabel = (status: AgriculturalProduct['availabilityStatus']) => {
    switch (status) {
      case 'in_season':
        return lang === 'np' ? 'मौसममा उपलब्ध' : 'In Season';
      case 'limited_stock':
        return lang === 'np' ? 'सीमित स्टक' : 'Limited Stock';
      case 'harvesting_soon':
        return lang === 'np' ? 'चाँडै संकलन हुँदै' : 'Harvesting Soon';
      default:
        return lang === 'np' ? 'मौसम बाहिर' : 'Out of Season';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
        <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
          {lang === 'np' ? 'प्रदर्शनी मात्र · प्रत्यक्ष थोक सोधपुछ' : 'Produce Showcase Only · No Online Cart or Checkout'}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
          {t('sectionProductsTitle')}
        </h1>
        <p className="text-base text-[#202820]/75 dark:text-[#F2F5F1]/75 max-w-3xl">
          {t('sectionProductsNote')}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCat === 'all'
                ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
            }`}
          >
            {lang === 'np' ? 'सबै श्रेणी' : 'All Categories'}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedCat === cat.id
                  ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                  : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
              }`}
            >
              {bi(cat.name)}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={lang === 'np' ? 'उत्पादन वा स्थान खोज्नुहोस्...' : 'Search produce or origin...'}
          className="px-3.5 py-2 rounded-lg text-sm bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1] sm:w-72"
        />
      </div>

      {/* Product Detail Spotlight (if selected) */}
      {activeProduct && (
        <div className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#245B38]/30 dark:border-[#A7D2AE]/30 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 aspect-[4/3] rounded-lg overflow-hidden">
            <SafeImage src={activeProduct.imageUrl} alt={bi(activeProduct.name)} className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs text-[#245B38] dark:text-[#A7D2AE]">
              {availabilityLabel(activeProduct.availabilityStatus)} · {bi(activeProduct.originLocation)}
            </p>
            <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(activeProduct.name)}</h2>
            <p className="text-sm text-[#202820]/80 dark:text-[#F2F5F1]/80 leading-relaxed">{bi(activeProduct.description)}</p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
              <div>
                <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'उत्पादक समूह' : 'Producer Collective'}</dt>
                <dd className="font-semibold mt-0.5">{bi(activeProduct.producerGroup)}</dd>
              </div>
              <div>
                <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'संकलन अवधि' : 'Harvest Window'}</dt>
                <dd className="font-semibold mt-0.5">{bi(activeProduct.harvestWindow)}</dd>
              </div>
              <div>
                <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'प्याकेजिङ इकाइ' : 'Standard Packing'}</dt>
                <dd className="font-semibold mt-0.5">{bi(activeProduct.unitLabel)}</dd>
              </div>
              <div>
                <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'आपूर्ति स्वरूप' : 'Supply Terms'}</dt>
                <dd className="font-semibold mt-0.5">{bi(activeProduct.indicativeRange)}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setInquiryProduct(activeProduct)}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
              >
                {t('inquireProduce')}
              </button>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              >
                {lang === 'np' ? 'बन्द गर्नुहोस्' : 'Close Details'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      {visibleProducts.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <p className="text-sm text-[#202820]/70 dark:text-[#F2F5F1]/75">
            {lang === 'np' ? 'कुनै उत्पादन फेला परेन।' : 'No agricultural produce matches your current filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleProducts.map((product) => (
            <div
              key={product.id}
              className="rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage src={product.imageUrl} alt={bi(product.name)} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-[#245B38] dark:text-[#A7D2AE]">
                    {availabilityLabel(product.availabilityStatus)} · {bi(product.originLocation)}
                  </p>
                  <h3 className="text-lg font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(product.name)}</h3>
                  <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(product.summary)}</p>
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65 pt-1">
                    {bi(product.producerGroup)} · {bi(product.unitLabel)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="py-2 px-3 rounded-lg text-xs font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15 hover:bg-[#F6F8F3] dark:hover:bg-[#17251C]"
                  >
                    {t('viewDetails')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setInquiryProduct(product)}
                    className="py-2 px-3 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                  >
                    {t('inquireProduce')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {inquiryProduct && (
        <ProductInquiryModal product={inquiryProduct} onClose={() => setInquiryProduct(null)} />
      )}
    </div>
  );
}
