import React, { useState } from 'react';
import { Calendar, MapPin, X } from 'lucide-react';
import { SafeImage } from '../../components/BrandMark.tsx';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { EventItem, GalleryAlbum, NewsItem, NoticeItem } from '../../types/ecosystem.ts';

interface UpdatesPageProps {
  news: NewsItem[];
  notices: NoticeItem[];
  events: EventItem[];
  gallery: GalleryAlbum[];
}

export function UpdatesPage({ news, notices, events, gallery }: UpdatesPageProps) {
  const { lang, bi, formatDate } = useLanguage();
  const [tab, setTab] = useState<'news' | 'notices' | 'events' | 'gallery'>('news');
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);

  const tabs: { id: typeof tab; label: string }[] = [
    { id: 'news', label: lang === 'np' ? 'समाचार' : 'News' },
    { id: 'notices', label: lang === 'np' ? 'आधिकारिक सूचना' : 'Official Notices' },
    { id: 'events', label: lang === 'np' ? 'कार्यक्रमहरू' : 'Events' },
    { id: 'gallery', label: lang === 'np' ? 'फोटो ग्यालरी' : 'Gallery' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
            {lang === 'np' ? 'समाचार, सूचना, कार्यक्रम तथा ग्यालरी' : 'News, Official Notices, Events & Gallery'}
          </h1>
          <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 mt-1">
            {lang === 'np'
              ? 'सहकारीका नवीनतम गतिविधि, नियामक सूचना र सामुदायिक कार्यक्रमहरूको संग्रह।'
              : 'Verified cooperative announcements, member circulars, workshops, and community archives.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                tab === item.id
                  ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                  : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'news' && (
        <div className="space-y-8">
          {selectedNews && (
            <div className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#245B38]/30 dark:border-[#A7D2AE]/30 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#245B38] dark:text-[#A7D2AE]">
                    {bi(selectedNews.category)} · {formatDate(selectedNews.publishedAt)} · {selectedNews.authorName}
                  </p>
                  <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1] mt-1">{bi(selectedNews.title)}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNews(null)}
                  className="p-1.5 rounded-lg hover:bg-[#F6F8F3] dark:hover:bg-[#17251C]"
                  aria-label="Close article"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="aspect-[16/9] max-h-96 rounded-lg overflow-hidden">
                <SafeImage src={selectedNews.imageUrl} alt={bi(selectedNews.title)} className="w-full h-full object-cover" />
              </div>
              <p className="text-base text-[#202820]/85 dark:text-[#F2F5F1]/85 leading-relaxed max-w-3xl">
                {bi(selectedNews.body)}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((item) => (
              <article
                key={item.id}
                className="rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col"
              >
                <div className="aspect-[4/3]">
                  <SafeImage src={item.imageUrl} alt={bi(item.title)} className="w-full h-full object-cover" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
                      {bi(item.category)} · {formatDate(item.publishedAt)}
                    </p>
                    <h3 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1] leading-snug">{bi(item.title)}</h3>
                    <p className="text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(item.excerpt)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNews(item)}
                    className="text-left text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline"
                  >
                    {lang === 'np' ? 'पूरा समाचार पढ्नुहोस्' : 'Read Full Story'} →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'notices' && (
        <div className="space-y-4">
          {notices.map((n) => (
            <div
              key={n.id}
              className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                  {n.noticeNo} · {bi(n.category)} · {formatDate(n.publishedAt)}
                  {n.urgent ? (lang === 'np' ? ' · प्राथमिकता सूचना' : ' · Priority Notice') : ''}
                </p>
                {n.deadlineAt && (
                  <p className="text-xs text-[#D5A52B] dark:text-[#E0B84D] font-medium">
                    {lang === 'np' ? 'अन्तिम मिति:' : 'Deadline:'} {formatDate(n.deadlineAt)}
                  </p>
                )}
              </div>
              <h2 className="text-lg font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(n.title)}</h2>
              <p className="text-sm text-[#202820]/80 dark:text-[#F2F5F1]/80 leading-relaxed max-w-4xl">{bi(n.body)}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col"
            >
              <div className="aspect-[16/9]">
                <SafeImage src={evt.imageUrl} alt={bi(evt.title)} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#245B38] dark:text-[#A7D2AE]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(evt.eventDate)} · {evt.timeRange}
                  </span>
                  <span>· {evt.isPast ? (lang === 'np' ? 'सम्पन्न' : 'Past Event') : lang === 'np' ? 'आगामी' : 'Upcoming'}</span>
                </div>
                <h2 className="text-lg font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(evt.title)}</h2>
                <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(evt.description)}</p>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65 pt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{bi(evt.location)}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'gallery' && (
        <div className="space-y-10">
          {gallery.map((album) => (
            <div key={album.id} className="space-y-4">
              <div>
                <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{formatDate(album.date)}</p>
                <h2 className="text-xl font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(album.title)}</h2>
                <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75">{bi(album.description)}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {album.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxImage({ url: item.imageUrl, caption: bi(item.caption) })}
                    className="group text-left rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage
                        src={item.imageUrl}
                        alt={bi(item.caption)}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    </div>
                    <p className="p-3 text-xs text-[#202820]/80 dark:text-[#F2F5F1]/80">{bi(item.caption)}</p>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setLightboxImage(null)}
        >
          <div className="max-w-4xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/20"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SafeImage src={lightboxImage.url} alt={lightboxImage.caption} className="w-full max-h-[75vh] object-contain rounded-lg" />
            <p className="text-sm text-white/90 text-center">{lightboxImage.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}
