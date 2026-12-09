import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { AgriculturalProduct } from '../../types/ecosystem.ts';

interface ProductInquiryModalProps {
  product: AgriculturalProduct;
  onClose: () => void;
}

export function ProductInquiryModal({ product, onClose }: ProductInquiryModalProps) {
  const { lang, bi } = useLanguage();
  const [inquirerName, setInquirerName] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [quantityNote, setQuantityNote] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest('/public/product-inquiries', {
        method: 'POST',
        body: {
          productId: product.id,
          inquirerName,
          organization,
          phone,
          email,
          quantityNote,
          message,
        },
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Unable to submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <div>
            <p className="text-xs text-[#245B38] dark:text-[#A7D2AE]">
              {lang === 'np' ? 'थोक तथा संस्थागत सोधपुछ' : 'Wholesale & Buyer Produce Inquiry'}
            </p>
            <h3 id="inquiry-modal-title" className="text-lg font-bold text-[#202820] dark:text-[#F2F5F1] mt-0.5">
              {bi(product.name)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#202820]/70 dark:text-[#F2F5F1]/70 hover:bg-[#F6F8F3] dark:hover:bg-[#17251C]"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 mx-auto text-[#245B38] dark:text-[#A7D2AE]" />
            <h4 className="text-base font-semibold text-[#202820] dark:text-[#F2F5F1]">
              {lang === 'np' ? 'तपाईंको सोधपुछ सफलतापूर्वक पठाइयो' : 'Produce Inquiry Sent'}
            </h4>
            <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75">
              {lang === 'np'
                ? 'हाम्रो कृषि मूल्य श्रृंखला टोलीले २४ घण्टा भित्र तपाईंलाई सम्पर्क गर्नेछ।'
                : 'Our Agriculture Value Chain desk will respond with batch availability and farm-gate pricing within 24 hours.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
            >
              {lang === 'np' ? 'बन्द गर्नुहोस्' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#202820] dark:text-[#F2F5F1] mb-1">
                  {lang === 'np' ? 'तपाईंको नाम *' : 'Your Name *'}
                </label>
                <input
                  required
                  value={inquirerName}
                  onChange={(e) => setInquirerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#202820] dark:text-[#F2F5F1] mb-1">
                  {lang === 'np' ? 'संस्था / व्यवसाय' : 'Organization / Business'}
                </label>
                <input
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#202820] dark:text-[#F2F5F1] mb-1">
                  {lang === 'np' ? 'फोन नम्बर *' : 'Phone *'}
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#202820] dark:text-[#F2F5F1] mb-1">
                  {lang === 'np' ? 'इमेल *' : 'Email *'}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202820] dark:text-[#F2F5F1] mb-1">
                {lang === 'np' ? 'अनुमानित परिमाण *' : 'Estimated Quantity / Frequency *'}
              </label>
              <input
                required
                value={quantityNote}
                onChange={(e) => setQuantityNote(e.target.value)}
                placeholder={lang === 'np' ? 'उदा. १०० केजी / मासिक आपूर्ति' : 'e.g. 200 kg batch or weekly supply'}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202820] dark:text-[#F2F5F1] mb-1">
                {lang === 'np' ? 'सन्देश / ग्रेड आवश्यकता' : 'Message / Grade Requirements'}
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15 text-[#202820] dark:text-[#F2F5F1]"
              >
                {lang === 'np' ? 'रद्द' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C] disabled:opacity-60"
              >
                {submitting
                  ? lang === 'np'
                    ? 'पठाउँदै...'
                    : 'Sending...'
                  : lang === 'np'
                  ? 'सोधपुछ पठाउनुहोस्'
                  : 'Submit Inquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
