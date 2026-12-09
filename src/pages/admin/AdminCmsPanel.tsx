import React, { useState } from 'react';
import { apiRequest } from '../../lib/api.ts';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { ContentStatus, EventItem, FaqItem, NewsItem, NoticeItem } from '../../types/ecosystem.ts';

interface AdminCmsPanelProps {
  news: NewsItem[];
  notices: NoticeItem[];
  events: EventItem[];
  faqs: FaqItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminCmsPanel({ news, notices, events, faqs, onRefresh, onNotify }: AdminCmsPanelProps) {
  const { bi, formatDate } = useLanguage();
  const [section, setSection] = useState<'news' | 'notices' | 'events' | 'faqs'>('news');

  // Create forms
  const [titleEn, setTitleEn] = useState('');
  const [titleNp, setTitleNp] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryNp, setSummaryNp] = useState('');
  const [status, setStatus] = useState<ContentStatus>('published');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (section === 'news') {
      await apiRequest('/admin/news', {
        method: 'POST',
        body: {
          title: { en: titleEn, np: titleNp || titleEn },
          excerpt: { en: summaryEn, np: summaryNp || summaryEn },
          body: { en: summaryEn, np: summaryNp || summaryEn },
          status,
        },
      });
    } else if (section === 'notices') {
      await apiRequest('/admin/notices', {
        method: 'POST',
        body: {
          title: { en: titleEn, np: titleNp || titleEn },
          summary: { en: summaryEn, np: summaryNp || summaryEn },
          body: { en: summaryEn, np: summaryNp || summaryEn },
          status,
        },
      });
    } else if (section === 'events') {
      await apiRequest('/admin/events', {
        method: 'POST',
        body: {
          title: { en: titleEn, np: titleNp || titleEn },
          summary: { en: summaryEn, np: summaryNp || summaryEn },
          description: { en: summaryEn, np: summaryNp || summaryEn },
          status,
        },
      });
    } else {
      await apiRequest('/admin/faqs', {
        method: 'POST',
        body: {
          question: { en: titleEn, np: titleNp || titleEn },
          answer: { en: summaryEn, np: summaryNp || summaryEn },
        },
      });
    }
    setTitleEn('');
    setTitleNp('');
    setSummaryEn('');
    setSummaryNp('');
    onNotify(`Created ${section} entry.`);
    await onRefresh();
  };

  const toggleStatus = async (endpoint: string, id: string, nextStatus: ContentStatus) => {
    await apiRequest(`/admin/${endpoint}/${id}`, { method: 'PUT', body: { status: nextStatus } });
    onNotify(`Updated status to ${nextStatus}.`);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 w-fit">
        {(['news', 'notices', 'events', 'faqs'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSection(s)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize ${
              section === s
                ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleCreate}
        className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4"
      >
        <h3 className="text-sm font-bold capitalize">Add Bilingual {section} Entry</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder={section === 'faqs' ? 'Question (English)' : 'Title (English)'}
            className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
          />
          <input
            value={titleNp}
            onChange={(e) => setTitleNp(e.target.value)}
            placeholder={section === 'faqs' ? 'प्रश्न (नेपाली)' : 'शीर्षक (नेपाली)'}
            className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
          />
          <textarea
            required
            rows={2}
            value={summaryEn}
            onChange={(e) => setSummaryEn(e.target.value)}
            placeholder={section === 'faqs' ? 'Answer (English)' : 'Summary / Content (English)'}
            className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
          />
          <textarea
            rows={2}
            value={summaryNp}
            onChange={(e) => setSummaryNp(e.target.value)}
            placeholder={section === 'faqs' ? 'उत्तर (नेपाली)' : 'विवरण (नेपाली)'}
            className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          {section !== 'faqs' ? (
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ContentStatus)}
              className="px-3 py-1.5 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="pending_review">Pending Review</option>
              <option value="archived">Archived</option>
            </select>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
          >
            Save Entry
          </button>
        </div>
      </form>

      <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
        {section === 'news' &&
          news.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-sm">{bi(item.title)}</p>
                <p className="text-[#202820]/65 dark:text-[#F2F5F1]/65">
                  {formatDate(item.publishedAt)} · {item.status.toUpperCase()}
                </p>
              </div>
              <select
                value={item.status}
                onChange={(e) => void toggleStatus('news', item.id, e.target.value as ContentStatus)}
                className="px-2.5 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          ))}

        {section === 'notices' &&
          notices.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-sm">{bi(item.title)}</p>
                <p className="font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">
                  {item.noticeNo} · {item.status.toUpperCase()}
                </p>
              </div>
              <select
                value={item.status}
                onChange={(e) => void toggleStatus('notices', item.id, e.target.value as ContentStatus)}
                className="px-2.5 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          ))}

        {section === 'events' &&
          events.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-sm">{bi(item.title)}</p>
                <p className="text-[#202820]/65 dark:text-[#F2F5F1]/65">
                  {formatDate(item.eventDate)} · {item.status.toUpperCase()}
                </p>
              </div>
              <select
                value={item.status}
                onChange={(e) => void toggleStatus('events', item.id, e.target.value as ContentStatus)}
                className="px-2.5 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          ))}

        {section === 'faqs' &&
          faqs.map((item) => (
            <div key={item.id} className="p-4 text-xs space-y-1">
              <p className="font-bold text-sm">{bi(item.question)}</p>
              <p className="text-[#202820]/75 dark:text-[#F2F5F1]/75">{bi(item.answer)}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
