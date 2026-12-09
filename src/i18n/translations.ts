import type { BilingualText, Language } from '../types/ecosystem.ts';

export const UI_STRINGS: Record<string, BilingualText> = {
  brandShort: { en: 'Paurakhi Cooperative', np: 'पौरखी सहकारी' },
  navAbout: { en: 'About', np: 'हाम्रो बारेमा' },
  navServices: { en: 'Services', np: 'सेवाहरू' },
  navProducts: { en: 'Products', np: 'कृषि उपज' },
  navUpdates: { en: 'Updates', np: 'सूचना र समाचार' },
  navReports: { en: 'Reports', np: 'प्रतिवेदन' },
  navPortalBtn: { en: 'Member Portal', np: 'सदस्य पोर्टल' },

  ecosystemPublic: { en: 'Public Website', np: 'सार्वजनिक वेबसाइट' },
  ecosystemApply: { en: 'Membership Application', np: 'सदस्यता आवेदन' },
  ecosystemMember: { en: 'Member Portal', np: 'सदस्य पोर्टल' },
  ecosystemAdmin: { en: 'Admin Dashboard', np: 'प्रशासन ड्यासबोर्ड' },

  themeLight: { en: 'Light', np: 'उज्यालो' },
  themeDark: { en: 'Dark', np: 'अँध्यारो' },
  themeSystem: { en: 'System', np: 'प्रणाली' },

  heroKicker: { en: 'Kavrepalanchok · Cooperative Reg. No. 1482/068/069', np: 'काभ्रेपलाञ्चोक · दर्ता नं. १४८२/०६८/०६९' },
  heroHeadline: {
    en: 'Cooperative savings, fair farm credit, and direct markets for Himalayan producers.',
    np: 'हिमाली उत्पादकहरूका लागि सहकारी बचत, सहुलियत कृषि कर्जा र प्रत्यक्ष बजार पहुँच।',
  },
  heroSubtext: {
    en: 'Paurakhi Multipurpose Cooperative Ltd. connects 1,420 farming households with transparent financial services, solar cold storage, and institutional produce buyers.',
    np: 'पौरखी बहुउद्देश्यीय सहकारी संस्था लि. ले १,४२० कृषक परिवारलाई पारदर्शी वित्तीय सेवा, सौर्य शीतभण्डार र संस्थागत बजारसँग जोड्दछ।',
  },
  heroPrimaryCta: { en: 'Apply for Membership', np: 'सदस्यताका लागि आवेदन दिनुहोस्' },
  heroSecondaryCta: { en: 'Explore Produce Showcase', np: 'कृषि उत्पादन हेर्नुहोस्' },

  statMembersLabel: { en: 'Active Cooperative Members', np: 'सक्रिय सहकारी सदस्य' },
  statCapitalLabel: { en: 'Member Share Capital (NPR)', np: 'सदस्य शेयर पूँजी (रु.)' },
  statGroupsLabel: { en: 'Affiliated Producer Groups', np: 'आबद्ध उत्पादक समूह' },
  statYearsLabel: { en: 'Years of Statutory Compliance', np: 'नियमित सुशासनका वर्ष' },

  sectionVisionTitle: { en: 'Mission, Vision & Cooperative Governance', np: 'लक्ष्य, उद्देश्य र सहकारी सुशासन' },
  sectionServicesTitle: { en: 'Financial & Agricultural Services', np: 'वित्तीय तथा कृषि सेवाहरू' },
  sectionProductsTitle: { en: 'Agricultural Produce Showcase', np: 'कृषि उत्पादन प्रदर्शनी' },
  sectionProductsNote: {
    en: 'Direct wholesale and institutional inquiry showcase (non-commercial catalog; no online cart or payment).',
    np: 'थोक तथा संस्थागत सोधपुछका लागि कृषि प्रदर्शनी (अनलाइन कार्ट वा भुक्तानी प्रणाली बाहेक)।',
  },
  sectionUpdatesTitle: { en: 'Latest News, Official Notices & Events', np: 'ताजा समाचार, आधिकारिक सूचना र कार्यक्रम' },
  sectionReportsTitle: { en: 'Statutory Reports & Regulatory Disclosures', np: 'वार्षिक प्रतिवेदन तथा नियामक प्रकाशनहरू' },
  sectionContactTitle: { en: 'Contact, Location & Privacy Commitment', np: 'सम्पर्क, स्थान र गोपनीयता प्रतिबद्धता' },

  inquireProduce: { en: 'Send Produce Inquiry', np: 'उत्पादन सोधपुछ पठाउनुहोस्' },
  viewDetails: { en: 'View Details', np: 'विस्तृत विवरण' },
  downloadSummary: { en: 'View / Print Disclosure', np: 'विवरण हेर्नुहोस् / प्रिन्ट' },
  trackApplication: { en: 'Track Application', np: 'आवेदन अवस्था हेर्नुहोस्' },
  submitApplication: { en: 'Submit Application', np: 'आवेदन पेश गर्नुहोस्' },
  saveDraft: { en: 'Save Draft', np: 'मस्यौदा सुरक्षित गर्नुहोस्' },
  signIn: { en: 'Sign In', np: 'लग-इन गर्नुहोस्' },
  signOut: { en: 'Sign Out', np: 'लग-आउट' },

  statusSubmitted: { en: 'Submitted', np: 'पेश गरिएको' },
  statusUnderReview: { en: 'Under Review', np: 'समीक्षाधीन' },
  statusNeedsInfo: { en: 'Needs Information', np: 'थप विवरण आवश्यक' },
  statusApproved: { en: 'Approved', np: 'स्वीकृत' },
  statusRejected: { en: 'Rejected', np: 'अस्वीकृत' },
  statusWithdrawn: { en: 'Withdrawn', np: 'फिर्ता लिइएको' },
  statusDraft: { en: 'Draft', np: 'मस्यौदा' },
};

export function formatLocalizedDate(isoDate: string, lang: Language): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatNpr(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'np' ? 'ne-NP' : 'en-NP', {
    maximumFractionDigits: 0,
  }).format(amount);
  return lang === 'np' ? `रु. ${formatted}` : `NPR ${formatted}`;
}
