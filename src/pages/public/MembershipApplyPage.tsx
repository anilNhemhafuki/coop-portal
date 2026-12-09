import React, { useState } from 'react';
import { CheckCircle2, FileUp, Search } from 'lucide-react';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { ApplicationReviewEntry, ApplicationStatus, MembershipApplication, MembershipType } from '../../types/ecosystem.ts';

interface MembershipApplyPageProps {
  membershipTypes: MembershipType[];
}

interface TrackedApplication {
  id: string;
  trackingCode: string;
  applicantName: { en: string; np: string };
  membershipTypeId: string;
  status: ApplicationStatus;
  assignedMemberCode?: string;
  reviewHistory: ApplicationReviewEntry[];
  documentsCount: number;
  updatedAt: string;
  createdAt: string;
}

export function MembershipApplyPage({ membershipTypes }: MembershipApplyPageProps) {
  const { lang, bi, formatDate, formatMoney } = useLanguage();
  const [mode, setMode] = useState<'apply' | 'track'>('apply');

  // Application Form State
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [membershipTypeId, setMembershipTypeId] = useState(membershipTypes[0]?.id || 'mtype_ordinary');
  const [nameEn, setNameEn] = useState('');
  const [nameNp, setNameNp] = useState('');
  const [gender, setGender] = useState<'female' | 'male' | 'other'>('female');
  const [dateOfBirth, setDateOfBirth] = useState('1992-05-15');
  const [citizenshipNo, setCitizenshipNo] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [occupationEn, setOccupationEn] = useState('');

  const [provinceEn, setProvinceEn] = useState('Bagmati Province');
  const [districtEn, setDistrictEn] = useState('Kavrepalanchok');
  const [municipalityEn, setMunicipalityEn] = useState('Panauti Municipality');
  const [ward, setWard] = useState(6);
  const [toleEn, setToleEn] = useState('');
  const [initialSharesRequested, setInitialSharesRequested] = useState(15);
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [documents, setDocuments] = useState<{ docType: string; fileName: string; fileSizeKb: number }[]>([
    { docType: 'citizenship_front', fileName: 'citizenship_front_scan.jpg', fileSizeKb: 420 },
    { docType: 'passport_photo', fileName: 'applicant_passport_photo.jpg', fileSizeKb: 195 },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdApp, setCreatedApp] = useState<MembershipApplication | null>(null);

  // Tracker State
  const [trackCode, setTrackCode] = useState('APP-2083-1038');
  const [tracked, setTracked] = useState<TrackedApplication | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [resubmitNote, setResubmitNote] = useState('');
  const [resubmitFile, setResubmitFile] = useState('citizenship_back_and_ward_rec.pdf');

  const selectedType = membershipTypes.find((t) => t.id === membershipTypeId) ?? membershipTypes[0];

  const handleFilePick = (docType: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocuments((prev) => [
      ...prev.filter((d) => d.docType !== docType),
      { docType, fileName: file.name, fileSizeKb: Math.max(24, Math.round(file.size / 1024)) },
    ]);
  };

  const submitApp = async (submitMode: 'submitted' | 'draft') => {
    setFormError(null);
    setSubmitting(true);
    try {
      const result = await apiRequest<MembershipApplication>('/membership/applications', {
        method: 'POST',
        body: {
          mode: submitMode,
          membershipTypeId,
          applicantName: { en: nameEn, np: nameNp || nameEn },
          gender,
          dateOfBirth,
          citizenshipNo,
          phone,
          email,
          occupation: { en: occupationEn || 'Agricultural Producer', np: occupationEn || 'कृषि उत्पादक' },
          province: { en: provinceEn, np: provinceEn },
          district: { en: districtEn, np: districtEn },
          municipality: { en: municipalityEn, np: municipalityEn },
          ward,
          tole: { en: toleEn || 'Center', np: toleEn || 'केन्द्र' },
          initialSharesRequested,
          consentAccepted,
          documents,
        },
      });
      setCreatedApp(result);
    } catch (err) {
      setFormError(err instanceof ApiRequestError ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackLookup = async (e?: React.FormEvent, codeOverride?: string) => {
    if (e) e.preventDefault();
    const targetCode = (codeOverride ?? trackCode).trim();
    if (!targetCode) return;
    setTrackError(null);
    setTrackLoading(true);
    try {
      const data = await apiRequest<TrackedApplication>(`/membership/applications/track/${encodeURIComponent(targetCode)}`);
      setTracked(data);
    } catch (err) {
      setTracked(null);
      setTrackError(err instanceof ApiRequestError ? err.message : 'Application not found.');
    } finally {
      setTrackLoading(false);
    }
  };

  const handleResubmitInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tracked) return;
    setTrackLoading(true);
    try {
      await apiRequest(`/membership/applications/${tracked.id}`, {
        method: 'PUT',
        body: {
          applicantNote: resubmitNote || 'Provided requested supplemental documents.',
          newDocuments: [{ docType: 'ward_recommendation', fileName: resubmitFile, fileSizeKb: 310 }],
        },
      });
      setResubmitNote('');
      await handleTrackLookup(undefined, tracked.trackingCode);
    } catch (err) {
      setTrackError(err instanceof ApiRequestError ? err.message : 'Unable to resubmit.');
    } finally {
      setTrackLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!tracked) return;
    setTrackLoading(true);
    try {
      await apiRequest(`/membership/applications/${tracked.id}/withdraw`, { method: 'POST' });
      await handleTrackLookup(undefined, tracked.trackingCode);
    } catch (err) {
      setTrackError(err instanceof ApiRequestError ? err.message : 'Unable to withdraw application.');
    } finally {
      setTrackLoading(false);
    }
  };

  const statusText = (s: ApplicationStatus) => {
    const map: Record<ApplicationStatus, { en: string; np: string }> = {
      draft: { en: 'Draft', np: 'मस्यौदा' },
      submitted: { en: 'Submitted', np: 'पेश गरिएको' },
      under_review: { en: 'Under Review', np: 'समीक्षाधीन' },
      needs_information: { en: 'Additional Info Requested', np: 'थप विवरण आवश्यक' },
      approved: { en: 'Approved', np: 'स्वीकृत' },
      rejected: { en: 'Rejected', np: 'अस्वीकृत' },
      withdrawn: { en: 'Withdrawn', np: 'फिर्ता लिइएको' },
    };
    return bi(map[s]);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
        <div>
          <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
            {lang === 'np' ? 'अनलाइन सदस्यता दर्ता तथा ट्र्याकिङ' : 'Online Cooperative Membership & Application Tracking'}
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1] mt-1">
            {lang === 'np' ? 'सदस्यता आवेदन प्रणाली' : 'Membership Application Portal'}
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 self-start">
          <button
            type="button"
            onClick={() => setMode('apply')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
              mode === 'apply'
                ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
            }`}
          >
            {lang === 'np' ? 'नयाँ आवेदन' : 'New Application'}
          </button>
          <button
            type="button"
            onClick={() => setMode('track')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
              mode === 'track'
                ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
            }`}
          >
            {lang === 'np' ? 'आवेदन ट्र्याक गर्नुहोस्' : 'Track Status'}
          </button>
        </div>
      </div>

      {mode === 'apply' ? (
        createdApp ? (
          <div className="p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[#245B38] dark:text-[#A7D2AE]" />
            <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1]">
              {createdApp.status === 'draft'
                ? lang === 'np'
                  ? 'आवेदन मस्यौदा सुरक्षित गरियो'
                  : 'Application Draft Saved'
                : lang === 'np'
                ? 'सदस्यता आवेदन सफलतापूर्वक पेश भयो'
                : 'Membership Application Submitted'}
            </h2>
            <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 max-w-lg mx-auto">
              {lang === 'np'
                ? 'कृपया तलको ट्र्याकिङ कोड सुरक्षित राख्नुहोस्। प्रशासनले समीक्षा गरेपछि यसै कोडबाट अवस्था हेर्न सकिन्छ।'
                : 'Save your tracking code below to follow reviewer updates or respond to additional document requests.'}
            </p>
            <div className="inline-block px-6 py-3 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15 font-mono-tabular text-xl font-bold text-[#245B38] dark:text-[#A7D2AE]">
              {createdApp.trackingCode}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setTrackCode(createdApp.trackingCode);
                  setMode('track');
                  void handleTrackLookup(undefined, createdApp.trackingCode);
                }}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
              >
                {lang === 'np' ? 'अवस्था ट्र्याक गर्नुहोस्' : 'Track This Application'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedApp(null);
                  setStep(1);
                }}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              >
                {lang === 'np' ? 'अर्को आवेदन भर्नुहोस्' : 'Submit Another'}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-6">
            {/* Step Progress */}
            <div className="grid grid-cols-3 gap-2 text-xs font-medium pb-4 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`py-2 px-3 rounded-lg text-left ${
                  step === 1 ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]' : 'bg-[#F6F8F3] dark:bg-[#17251C]'
                }`}
              >
                1. {lang === 'np' ? 'व्यक्तिगत विवरण' : 'Personal Info'}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`py-2 px-3 rounded-lg text-left ${
                  step === 2 ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]' : 'bg-[#F6F8F3] dark:bg-[#17251C]'
                }`}
              >
                2. {lang === 'np' ? 'ठेगाना र शेयर' : 'Address & Shares'}
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className={`py-2 px-3 rounded-lg text-left ${
                  step === 3 ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]' : 'bg-[#F6F8F3] dark:bg-[#17251C]'
                }`}
              >
                3. {lang === 'np' ? 'कागजात र सहमति' : 'Documents & Submit'}
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    {lang === 'np' ? 'सदस्यता श्रेणी *' : 'Membership Type *'}
                  </label>
                  <select
                    value={membershipTypeId}
                    onChange={(e) => {
                      setMembershipTypeId(e.target.value);
                      const t = membershipTypes.find((x) => x.id === e.target.value);
                      if (t && initialSharesRequested < t.minimumShares) setInitialSharesRequested(t.minimumShares);
                    }}
                    className="w-full px-3 py-2.5 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    {membershipTypes.map((mt) => (
                      <option key={mt.id} value={mt.id}>
                        {bi(mt.name)} ({lang === 'np' ? 'न्यूनतम शेयर:' : 'Min Shares:'} {mt.minimumShares})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {lang === 'np' ? 'पूरा नाम (English) *' : 'Full Name (English) *'}
                    </label>
                    <input
                      required
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      placeholder="e.g. Kamala Tamang"
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {lang === 'np' ? 'पूरा नाम (नेपालीमा)' : 'Full Name (Devanagari / Nepali)'}
                    </label>
                    <input
                      value={nameNp}
                      onChange={(e) => setNameNp(e.target.value)}
                      placeholder="जस्तै: कमला तामाङ"
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'लिङ्ग' : 'Gender'}</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as 'female' | 'male' | 'other')}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    >
                      <option value="female">{lang === 'np' ? 'महिला' : 'Female'}</option>
                      <option value="male">{lang === 'np' ? 'पुरुष' : 'Male'}</option>
                      <option value="other">{lang === 'np' ? 'अन्य' : 'Other'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'जन्म मिति *' : 'Date of Birth *'}</label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {lang === 'np' ? 'नागरिकता नं. *' : 'Citizenship Number *'}
                    </label>
                    <input
                      required
                      value={citizenshipNo}
                      onChange={(e) => setCitizenshipNo(e.target.value)}
                      placeholder="27-01-75-00123"
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'मोबाइल नं. *' : 'Mobile Phone *'}</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9841000000"
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'इमेल *' : 'Email *'}</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="applicant@example.com"
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'मुख्य पेशा' : 'Primary Occupation'}</label>
                    <input
                      value={occupationEn}
                      onChange={(e) => setOccupationEn(e.target.value)}
                      placeholder="Organic Vegetable Farmer"
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                  >
                    {lang === 'np' ? 'अर्को चरण →' : 'Next: Address & Shares →'}
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'प्रदेश' : 'Province'}</label>
                    <input
                      value={provinceEn}
                      onChange={(e) => setProvinceEn(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'जिल्ला' : 'District'}</label>
                    <input
                      value={districtEn}
                      onChange={(e) => setDistrictEn(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'नगरपालिका / गाउँपालिका' : 'Municipality'}</label>
                    <input
                      value={municipalityEn}
                      onChange={(e) => setMunicipalityEn(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'वडा नं.' : 'Ward No.'}</label>
                    <input
                      type="number"
                      min={1}
                      max={35}
                      value={ward}
                      onChange={(e) => setWard(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'टोल / गाउँ' : 'Tole / Village'}</label>
                    <input
                      value={toleEn}
                      onChange={(e) => setToleEn(e.target.value)}
                      placeholder="Khopasi Chowk"
                      className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      {lang === 'np' ? 'प्रारम्भिक शेयर कित्ता' : 'Requested Share Units'}
                    </label>
                    <input
                      type="number"
                      min={selectedType?.minimumShares || 10}
                      value={initialSharesRequested}
                      onChange={(e) => setInitialSharesRequested(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] text-xs flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {lang === 'np' ? 'अनुमानित प्रारम्भिक शेयर रकम + प्रवेश शुल्क:' : 'Estimated Share Capital + Entry Fee:'}
                  </span>
                  <span className="font-mono-tabular font-bold text-[#245B38] dark:text-[#A7D2AE]">
                    {formatMoney(initialSharesRequested * 100 + (selectedType?.entryFeeNpr ?? 250))}
                  </span>
                </div>

                <div className="flex justify-between pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    ← {lang === 'np' ? 'पछाडि' : 'Back'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-5 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                  >
                    {lang === 'np' ? 'अर्को चरण →' : 'Next: Documents & Submit →'}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <p className="text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75">
                  {lang === 'np'
                    ? 'तपाईंको नागरिकता र फोटो गोप्य रूपमा भण्डारण गरिनेछ र सार्वजनिक रूपमा कहिल्यै देखिने छैन।'
                    : 'Identity documents are stored privately and restricted strictly to authorized membership reviewers.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="p-4 rounded-lg border border-dashed border-[#202820]/25 dark:border-[#F2F5F1]/25 bg-[#F6F8F3] dark:bg-[#17251C] cursor-pointer flex items-center gap-3">
                    <FileUp className="w-5 h-5 text-[#245B38] dark:text-[#A7D2AE] shrink-0" />
                    <div className="text-xs">
                      <p className="font-semibold">{lang === 'np' ? 'नागरिकता प्रतिलिपि' : 'Citizenship Scan'}</p>
                      <p className="text-[#202820]/65 dark:text-[#F2F5F1]/65">
                        {documents.find((d) => d.docType === 'citizenship_front')?.fileName || 'Upload JPG/PDF'}
                      </p>
                    </div>
                    <input type="file" className="hidden" onChange={(e) => handleFilePick('citizenship_front', e)} />
                  </label>

                  <label className="p-4 rounded-lg border border-dashed border-[#202820]/25 dark:border-[#F2F5F1]/25 bg-[#F6F8F3] dark:bg-[#17251C] cursor-pointer flex items-center gap-3">
                    <FileUp className="w-5 h-5 text-[#245B38] dark:text-[#A7D2AE] shrink-0" />
                    <div className="text-xs">
                      <p className="font-semibold">{lang === 'np' ? 'पासपोर्ट साइज फोटो' : 'Passport Photo'}</p>
                      <p className="text-[#202820]/65 dark:text-[#F2F5F1]/65">
                        {documents.find((d) => d.docType === 'passport_photo')?.fileName || 'Upload JPG/PNG'}
                      </p>
                    </div>
                    <input type="file" className="hidden" onChange={(e) => handleFilePick('passport_photo', e)} />
                  </label>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#202820]/80 dark:text-[#F2F5F1]/80">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 rounded"
                  />
                  <span>
                    {lang === 'np'
                      ? 'म पौरखी बहुउद्देश्यीय सहकारी संस्था लि. को विनियमावली, सहकारी ऐन २०७४ र गोपनीयता नीतिमा सहमत छु तथा पेश गरिएका विवरण सत्य रहेको घोषणा गर्दछु।'
                      : 'I agree to the Paurakhi Cooperative By-Laws and Privacy Policy (Privacy Act 2075) and certify that all submitted personal details are accurate.'}
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    ← {lang === 'np' ? 'पछाडि' : 'Back'}
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => submitApp('draft')}
                      className="px-4 py-2 rounded-lg text-sm font-medium border border-[#202820]/20 dark:border-[#F2F5F1]/20"
                    >
                      {lang === 'np' ? 'मस्यौदा सुरक्षित गर्नुहोस्' : 'Save Draft'}
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => submitApp('submitted')}
                      className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C] disabled:opacity-60"
                    >
                      {submitting
                        ? lang === 'np'
                          ? 'पेश हुँदै...'
                          : 'Submitting...'
                        : lang === 'np'
                        ? 'आवेदन पेश गर्नुहोस्'
                        : 'Submit Application'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        /* Application Tracker */
        <div className="space-y-6">
          <form
            onSubmit={(e) => handleTrackLookup(e)}
            className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-col sm:flex-row gap-3"
          >
            <div className="flex-1">
              <label className="block text-xs font-medium mb-1">
                {lang === 'np' ? 'आवेदन ट्र्याकिङ कोड (जस्तै: APP-2083-1041 वा APP-2083-1038)' : 'Tracking Code (try APP-2083-1041 or APP-2083-1038)'}
              </label>
              <input
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                placeholder="APP-2083-1038"
                className="w-full px-3.5 py-2 rounded-lg text-sm font-mono-tabular bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              />
            </div>
            <button
              type="submit"
              disabled={trackLoading}
              className="sm:self-end inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
            >
              <Search className="w-4 h-4" />
              <span>{lang === 'np' ? 'खोज्नुहोस्' : 'Track'}</span>
            </button>
          </form>

          {trackError && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
              {trackError}
            </div>
          )}

          {tracked && (
            <div className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
                <div>
                  <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                    {tracked.trackingCode} · {statusText(tracked.status)}
                  </p>
                  <h2 className="text-xl font-bold mt-1">{bi(tracked.applicantName)}</h2>
                  {tracked.assignedMemberCode && (
                    <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE] mt-1">
                      {lang === 'np' ? 'जारी गरिएको सदस्य कोड:' : 'Official Member Code:'} {tracked.assignedMemberCode}
                    </p>
                  )}
                </div>

                {(tracked.status === 'submitted' || tracked.status === 'needs_information' || tracked.status === 'draft') && (
                  <button
                    type="button"
                    onClick={handleWithdraw}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-medium border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300"
                  >
                    {lang === 'np' ? 'आवेदन फिर्ता लिनुहोस्' : 'Withdraw Application'}
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">{lang === 'np' ? 'समीक्षा इतिहास' : 'Review History'}</h3>
                <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                  {tracked.reviewHistory.map((rev) => (
                    <div key={rev.id} className="py-3 text-xs space-y-1">
                      <p className="font-semibold">
                        {rev.action.replace('_', ' ').toUpperCase()} · {rev.reviewerName} ({rev.reviewerRole}) ·{' '}
                        <span className="font-normal text-[#202820]/65 dark:text-[#F2F5F1]/65">{formatDate(rev.createdAt)}</span>
                      </p>
                      <p className="text-[#202820]/80 dark:text-[#F2F5F1]/80">{rev.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {(tracked.status === 'needs_information' || tracked.status === 'draft') && (
                <form
                  onSubmit={handleResubmitInfo}
                  className="p-4 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] space-y-3 border border-[#D5A52B]/40"
                >
                  <h4 className="text-xs font-bold text-[#202820] dark:text-[#F2F5F1]">
                    {lang === 'np' ? 'थप विवरण र कागजात पुनः पेश गर्नुहोस्' : 'Provide Requested Information & Resubmit'}
                  </h4>
                  <input
                    value={resubmitFile}
                    onChange={(e) => setResubmitFile(e.target.value)}
                    placeholder="Document file name"
                    className="w-full px-3 py-2 rounded-lg text-xs bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <textarea
                    rows={2}
                    required
                    value={resubmitNote}
                    onChange={(e) => setResubmitNote(e.target.value)}
                    placeholder={lang === 'np' ? 'समीक्षकका लागि टिप्पणी लेख्नुहोस्...' : 'Add note for the reviewer...'}
                    className="w-full px-3 py-2 rounded-lg text-xs bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                  >
                    {lang === 'np' ? 'पुनः पेश गर्नुहोस्' : 'Resubmit for Review'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
