import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Clock, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { FaqItem, WebsiteSettings } from '../../types/ecosystem.ts';

interface FaqContactPrivacyPageProps {
  mode: 'contact' | 'privacy';
  settings: WebsiteSettings;
  faqs: FaqItem[];
}

export function FaqContactPrivacyPage({ mode, settings, faqs }: FaqContactPrivacyPageProps) {
  const { lang, bi } = useLanguage();
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id ?? null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest('/public/contact', {
        method: 'POST',
        body: { fullName, email, phone, subject, message },
      });
      setSent(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  if (mode === 'privacy') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="space-y-2 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
            <Shield className="w-4 h-4" />
            <span>{lang === 'np' ? 'वैयक्तिक गोपनीयता ऐन २०७५ अनुरूप' : 'Aligned with Nepal Privacy Act 2075 & Cooperative Act 2074'}</span>
          </div>
          <h1 className="text-3xl font-bold text-[#202820] dark:text-[#F2F5F1]">
            {lang === 'np' ? 'गोपनीयता नीति तथा तथ्याङ्क सुरक्षा बडापत्र' : 'Privacy Policy & Member Data Protection Charter'}
          </h1>
        </div>

        <div className="space-y-6 text-sm text-[#202820]/80 dark:text-[#F2F5F1]/80 leading-relaxed">
          <section className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2">
            <h2 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? '१. आवश्यक व्यक्तिगत विवरण मात्र संकलन' : '1. Data Minimization & Explicit Consent'}
            </h2>
            <p>
              {lang === 'np'
                ? 'पौरखी सहकारीले सदस्यता आवेदन, के.वाई.सी. प्रमाणीकरण र कानूनी अभिलेखका लागि मात्र आवश्यक नाम, नागरिकता नम्बर, ठेगाना र सम्पर्क विवरण संकलन गर्दछ।'
                : 'Paurakhi Multipurpose Cooperative Ltd. collects only personal information strictly necessary for statutory membership registration, KYC compliance, and member service delivery with explicit applicant consent.'}
            </p>
          </section>

          <section className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2">
            <h2 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? '२. पहिचान कागजातको गोपनीयता' : '2. Strict Non-Exposure of Identity Documents'}
            </h2>
            <p>
              {lang === 'np'
                ? 'नागरिकता प्रतिलिपि, फोटो र वडा सिफारिस पत्रहरू कहिल्यै सार्वजनिक गरिँदैन। केवल सम्बन्धित सदस्य र अधिकृत समीक्षकले मात्र सुरक्षित पोर्टल मार्फत हेर्न सक्छन्।'
                : 'Uploaded citizenship scans, passport photos, and personal KYC files are never exposed via public endpoints or directory listings. Access is strictly restricted to the owning member and authorized membership reviewers.'}
            </p>
          </section>

          <section className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2">
            <h2 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? '३. विवरण सच्याउने र लेखापरीक्षण लग' : '3. Member Correction Rights & Audit Accountability'}
            </h2>
            <p>
              {lang === 'np'
                ? 'सदस्यहरूले सदस्य पोर्टल मार्फत ठेगाना वा व्यक्तिगत विवरण संशोधन अनुरोध पेश गर्न सक्छन्। सबै प्रशासनिक कार्यहरू अपरिवर्तनीय लेखापरीक्षण लगमा अभिलेख गरिन्छ।'
                : 'Members may request profile corrections at any time via the Member Portal. All administrative approvals, record updates, and document changes are recorded in an immutable audit log.'}
            </p>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Contact Details & Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? 'सम्पर्क तथा कार्यालय स्थान' : 'Contact Us & Branch Location'}
            </h1>
            <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75">
              {bi(settings.cooperativeName)}
            </p>
          </div>

          <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#245B38] dark:text-[#A7D2AE] mt-1 shrink-0" />
              <div>
                <p className="font-semibold">{lang === 'np' ? 'मुख्य कार्यालय' : 'Head Office'}</p>
                <p className="text-[#202820]/75 dark:text-[#F2F5F1]/75">{bi(settings.address)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#245B38] dark:text-[#A7D2AE] mt-1 shrink-0" />
              <div>
                <p className="font-semibold">{lang === 'np' ? 'फोन' : 'Phone'}</p>
                <p className="font-mono-tabular text-[#202820]/75 dark:text-[#F2F5F1]/75">{settings.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#245B38] dark:text-[#A7D2AE] mt-1 shrink-0" />
              <div>
                <p className="font-semibold">{lang === 'np' ? 'इमेल' : 'Email'}</p>
                <p className="text-[#202820]/75 dark:text-[#F2F5F1]/75">{settings.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#245B38] dark:text-[#A7D2AE] mt-1 shrink-0" />
              <div>
                <p className="font-semibold">{lang === 'np' ? 'कार्यालय समय' : 'Office Hours'}</p>
                <p className="text-[#202820]/75 dark:text-[#F2F5F1]/75">{bi(settings.officeHours)}</p>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2">
            <p className="text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE]">
              {bi(settings.mapCoordinates.placeLabel)}
            </p>
            <p className="text-xs font-mono-tabular text-[#202820]/70 dark:text-[#F2F5F1]/70">
              GPS: {settings.mapCoordinates.lat.toFixed(4)}° N, {settings.mapCoordinates.lng.toFixed(4)}° E · Panauti-6, Kavrepalanchok
            </p>
            <a
              href={`https://maps.google.com/?q=${settings.mapCoordinates.lat},${settings.mapCoordinates.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE] hover:underline pt-1"
            >
              {lang === 'np' ? 'गुगल नक्सामा खोल्नुहोस्' : 'Open Directions in Google Maps'} →
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <h2 className="text-xl font-bold text-[#202820] dark:text-[#F2F5F1] mb-4">
            {lang === 'np' ? 'सन्देश पठाउनुहोस्' : 'Send a Message to Paurakhi Cooperative'}
          </h2>

          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 mx-auto text-[#245B38] dark:text-[#A7D2AE]" />
              <p className="text-base font-semibold">
                {lang === 'np' ? 'तपाईंको सन्देश प्राप्त भयो।' : 'Message Received'}
              </p>
              <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75">
                {lang === 'np'
                  ? 'हाम्रो कार्यालयले चाँडै जवाफ पठाउनेछ।'
                  : 'Our cooperative desk has logged your inquiry and will reply shortly.'}
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
              >
                {lang === 'np' ? 'अर्को सन्देश पठाउनुहोस्' : 'Send Another Message'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'पूरा नाम *' : 'Full Name *'}</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'फोन नम्बर *' : 'Phone *'}</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'इमेल *' : 'Email *'}</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'विषय *' : 'Subject *'}</label>
                  <input
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'सन्देश *' : 'Message *'}</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C] disabled:opacity-60"
              >
                {submitting ? (lang === 'np' ? 'पठाउँदै...' : 'Sending...') : lang === 'np' ? 'सन्देश पठाउनुहोस्' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1] pb-3 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {lang === 'np' ? 'बारम्बार सोधिने प्रश्नहरू (FAQ)' : 'Frequently Asked Questions'}
        </h2>
        <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {faqs.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div key={faq.id} className="p-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <div>
                    <p className="text-xs text-[#245B38] dark:text-[#A7D2AE]">{bi(faq.category)}</p>
                    <p className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1] mt-0.5">{bi(faq.question)}</p>
                  </div>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed max-w-3xl">
                    {bi(faq.answer)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
