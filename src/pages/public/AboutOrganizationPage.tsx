import React from 'react';
import { SafeImage } from '../../components/BrandMark.tsx';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { BoardMember, WebsiteSettings } from '../../types/ecosystem.ts';

interface AboutOrganizationPageProps {
  settings: WebsiteSettings;
  boardMembers: BoardMember[];
}

export function AboutOrganizationPage({ settings, boardMembers }: AboutOrganizationPageProps) {
  const { lang, bi } = useLanguage();

  const board = boardMembers.filter((m) => m.group === 'board').sort((a, b) => a.order - b.order);
  const management = boardMembers.filter((m) => m.group === 'management').sort((a, b) => a.order - b.order);
  const committees = boardMembers.filter((m) => m.group === 'committee').sort((a, b) => a.order - b.order);

  const values = [
    {
      title: { en: '01. Democratic Member Control', np: '०१. लोकतान्त्रिक सदस्य नियन्त्रण' },
      desc: {
        en: 'One member, one vote at the Annual General Meeting regardless of share count.',
        np: 'शेयर संख्या जतिसुकै भए पनि वार्षिक साधारण सभामा एक सदस्य, एक मत प्रणाली।',
      },
    },
    {
      title: { en: '02. Statutory Transparency', np: '०२. नियामक पारदर्शिता' },
      desc: {
        en: 'Public quarterly disclosures, independent audits, and open by-laws under Cooperative Act 2074.',
        np: 'सहकारी ऐन २०७४ अनुसार त्रैमासिक वित्तीय प्रकाशन र स्वतन्त्र लेखापरीक्षण।',
      },
    },
    {
      title: { en: '03. Producer Value Retention', np: '०३. उत्पादक मूल्य संरक्षण' },
      desc: {
        en: 'Zero-commission agricultural collection hubs and solar cold storage keep surplus in farming households.',
        np: 'शून्य कमिसन संकलन केन्द्र र सौर्य शीतभण्डार मार्फत कृषकको मुनाफा सुनिश्चितता।',
      },
    },
    {
      title: { en: '04. Privacy & Data Stewardship', np: '०४. गोपनीयता र तथ्याङ्क सुरक्षा' },
      desc: {
        en: 'Member KYC and identity documents are strictly isolated under Privacy Act 2075 safeguards.',
        np: 'वैयक्तिक गोपनीयता ऐन २०७५ बमोजिम सदस्यका कागजातको पूर्ण गोपनीयता।',
      },
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro & History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
            {settings.registrationNumber} · {settings.establishedYearBs}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#202820] dark:text-[#F2F5F1] [text-wrap:balance]">
            {bi(settings.cooperativeName)}
          </h1>
          <p className="text-base text-[#202820]/80 dark:text-[#F2F5F1]/80 leading-relaxed max-w-2xl">
            {lang === 'np'
              ? '२०६८ सालमा ३५ जना स्थानीय किसानहरूको पहलमा स्थापित पौरखी बहुउद्देश्यीय सहकारी आज काभ्रेपलाञ्चोकका १,४२० भन्दा बढी सदस्य परिवारको साझा आर्थिक र कृषि आधार बनेको छ। बचत तथा ऋण कारोबारसँगै हामीले खोपासी र ढुङ्खर्कमा आधुनिक कृषि संकलन तथा शीतभण्डार केन्द्र सञ्चालन गरिरहेका छौं।'
              : 'Founded in 2068 BS (2012 AD) by 35 smallholder farmers in Panauti, Paurakhi Multipurpose Cooperative Ltd. has grown into a trusted community institution serving over 1,420 member households across Kavrepalanchok. Beyond member savings and fair agricultural credit, we operate grading, solar cold-storage, and direct market linkage hubs.'}
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#202820]/10 dark:border-[#F2F5F1]/10 aspect-[4/3]">
            <SafeImage
              src="/src/assets/images/about_coop_members_1796799330336.jpg"
              alt={bi(settings.cooperativeName)}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1] pb-3 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {lang === 'np' ? 'मूल मूल्य र उद्देश्यहरू' : 'Core Values & Cooperative Principles'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {values.map((v, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2"
            >
              <h3 className="text-base font-semibold text-[#245B38] dark:text-[#A7D2AE]">{bi(v.title)}</h3>
              <p className="text-sm text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(v.desc)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Organizational Structure */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1] pb-3 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {lang === 'np' ? 'सांगठनिक संरचना' : 'Organizational Structure'}
        </h2>
        <div className="p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <div className="max-w-3xl mx-auto space-y-5 text-center">
            <div className="p-4 rounded-lg bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C] font-semibold text-sm">
              {lang === 'np' ? 'वार्षिक साधारण सभा (१,४२० सदस्य)' : 'Annual General Assembly (1,420 Member-Owners)'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg border border-[#202820]/15 dark:border-[#F2F5F1]/15 bg-[#F6F8F3] dark:bg-[#17251C]">
                <p className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">
                  {lang === 'np' ? 'निर्वाचित सञ्चालक समिति' : 'Elected Board of Directors'}
                </p>
                <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/70 mt-1">
                  {lang === 'np' ? 'नीति निर्माण तथा रणनीतिक नेतृत्व' : 'Policy & Strategic Oversight'}
                </p>
              </div>
              <div className="p-4 rounded-lg border border-[#202820]/15 dark:border-[#F2F5F1]/15 bg-[#F6F8F3] dark:bg-[#17251C]">
                <p className="text-sm font-semibold text-[#202820] dark:text-[#F2F5F1]">
                  {lang === 'np' ? 'लेखा तथा सुपरिवेक्षण समिति' : 'Account & Supervision Committee'}
                </p>
                <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/70 mt-1">
                  {lang === 'np' ? 'स्वतन्त्र आन्तरिक लेखापरीक्षण' : 'Independent Internal Audit'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-lg border border-[#202820]/10 dark:border-[#F2F5F1]/10 text-xs font-medium">
                {lang === 'np' ? 'प्रमुख कार्यकारी अधिकृत र व्यवस्थापन' : 'Executive Management & Finance'}
              </div>
              <div className="p-3.5 rounded-lg border border-[#202820]/10 dark:border-[#F2F5F1]/10 text-xs font-medium">
                {lang === 'np' ? 'ऋण तथा जोखिम उप-समिति' : 'Credit & Risk Sub-Committee'}
              </div>
              <div className="p-3.5 rounded-lg border border-[#202820]/10 dark:border-[#F2F5F1]/10 text-xs font-medium">
                {lang === 'np' ? 'कृषि संकलन तथा शीतभण्डार एकाइ' : 'Agri Collection & Cold-Chain Hubs'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Board of Directors */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1] pb-3 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {lang === 'np' ? 'सञ्चालक समिति' : 'Board of Directors'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {board.map((member) => (
            <div
              key={member.id}
              className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2.5"
            >
              <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
                {bi(member.roleTitle)} · {member.tenure}
              </p>
              <h3 className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(member.name)}</h3>
              <p className="text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(member.bio)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Management & Sub-Committees */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#202820] dark:text-[#F2F5F1] pb-2 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
            {lang === 'np' ? 'व्यवस्थापन टोली' : 'Management Team'}
          </h2>
          <div className="space-y-4">
            {management.map((m) => (
              <div
                key={m.id}
                className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-1.5"
              >
                <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">{bi(m.roleTitle)}</p>
                <h3 className="text-base font-semibold text-[#202820] dark:text-[#F2F5F1]">{bi(m.name)}</h3>
                <p className="text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(m.bio)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#202820] dark:text-[#F2F5F1] pb-2 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
            {lang === 'np' ? 'समिति तथा उप-समितिहरू' : 'Oversight & Sub-Committees'}
          </h2>
          <div className="space-y-4">
            {committees.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-1.5"
              >
                <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
                  {bi(c.committeeName)} · {c.tenure}
                </p>
                <h3 className="text-base font-semibold text-[#202820] dark:text-[#F2F5F1]">
                  {bi(c.name)} — {bi(c.roleTitle)}
                </h3>
                <p className="text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75 leading-relaxed">{bi(c.bio)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
