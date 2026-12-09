import crypto from 'node:crypto';
import type {
  AgriculturalProduct,
  AuditLogEntry,
  BoardMember,
  ComplaintItem,
  ContactMessage,
  CooperativeService,
  EventItem,
  FaqItem,
  GalleryAlbum,
  MemberDocument,
  MemberRecord,
  MembershipApplication,
  MembershipType,
  NewsItem,
  NoticeItem,
  NotificationItem,
  PermissionKey,
  ProductCategory,
  ProductInquiry,
  ProfileChangeRequest,
  ReportDocument,
  RoleDefinition,
  RoleName,
  UserAccount,
  WebsiteSettings,
} from '../types/ecosystem.ts';

export interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface DatabaseState {
  settings: WebsiteSettings;
  roles: RoleDefinition[];
  users: UserAccount[];
  sessions: SessionRecord[];
  membershipTypes: MembershipType[];
  members: MemberRecord[];
  memberDocuments: MemberDocument[];
  profileChangeRequests: ProfileChangeRequest[];
  membershipApplications: MembershipApplication[];
  boardMembers: BoardMember[];
  services: CooperativeService[];
  productCategories: ProductCategory[];
  products: AgriculturalProduct[];
  productInquiries: ProductInquiry[];
  news: NewsItem[];
  notices: NoticeItem[];
  events: EventItem[];
  reports: ReportDocument[];
  gallery: GalleryAlbum[];
  faqs: FaqItem[];
  contactMessages: ContactMessage[];
  complaints: ComplaintItem[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  memberSequence: number;
  applicationSequence: number;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const target = Buffer.from(hash, 'hex');
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

export const ALL_PERMISSIONS: PermissionKey[] = [
  'dashboard.view',
  'cms.manage',
  'news.manage',
  'notices.manage',
  'events.manage',
  'services.manage',
  'board.manage',
  'documents.manage',
  'reports.manage',
  'products.manage',
  'members.manage',
  'applications.review',
  'applications.approve',
  'users.manage',
  'roles.manage',
  'settings.manage',
  'audit.view',
  'complaints.manage',
  'contact.manage',
];

export const ROLES_SEED: RoleDefinition[] = [
  {
    id: 'role_super_admin',
    name: 'Super Admin',
    description: { en: 'Complete system access across all cooperative modules.', np: 'सबै सहकारी मोड्युलहरूमा पूर्ण प्रणाली पहुँच।' },
    permissions: [...ALL_PERMISSIONS],
  },
  {
    id: 'role_admin',
    name: 'Administrator',
    description: { en: 'Manage cooperative operations and assigned administrative functions.', np: 'सहकारी सञ्चालन र तोकिएका प्रशासनिक कार्यहरू व्यवस्थापन।' },
    permissions: [
      'dashboard.view',
      'cms.manage',
      'news.manage',
      'notices.manage',
      'events.manage',
      'services.manage',
      'board.manage',
      'documents.manage',
      'reports.manage',
      'products.manage',
      'members.manage',
      'applications.review',
      'applications.approve',
      'complaints.manage',
      'contact.manage',
      'audit.view',
    ],
  },
  {
    id: 'role_content',
    name: 'Content Manager',
    description: { en: 'Manage website pages, news, notices, services, and events.', np: 'वेबसाइट पृष्ठ, समाचार, सूचना, सेवा र कार्यक्रम व्यवस्थापन।' },
    permissions: ['dashboard.view', 'cms.manage', 'news.manage', 'notices.manage', 'events.manage', 'services.manage', 'board.manage'],
  },
  {
    id: 'role_document',
    name: 'Document Manager',
    description: { en: 'Manage reports, official documents, and regulatory disclosures.', np: 'प्रतिवेदन, आधिकारिक कागजात र नियामक प्रकाशन व्यवस्थापन।' },
    permissions: ['dashboard.view', 'documents.manage', 'reports.manage'],
  },
  {
    id: 'role_member_mgr',
    name: 'Member Manager',
    description: { en: 'Manage member records and membership application approvals.', np: 'सदस्य अभिलेख र सदस्यता आवेदन स्वीकृति व्यवस्थापन।' },
    permissions: ['dashboard.view', 'members.manage', 'applications.review', 'applications.approve', 'complaints.manage'],
  },
  {
    id: 'role_agri',
    name: 'Agriculture Manager',
    description: { en: 'Manage agricultural products, categories, and producer inquiries.', np: 'कृषि उत्पादन, श्रेणी र उत्पादक सोधपुछ व्यवस्थापन।' },
    permissions: ['dashboard.view', 'products.manage'],
  },
  {
    id: 'role_reviewer',
    name: 'Reviewer',
    description: { en: 'Review submitted membership applications and request clarifications.', np: 'पेश गरिएका सदस्यता आवेदन समीक्षा र थप विवरण अनुरोध।' },
    permissions: ['dashboard.view', 'applications.review'],
  },
  {
    id: 'role_member',
    name: 'Member',
    description: { en: 'Access personal membership information and member portal services.', np: 'व्यक्तिगत सदस्यता विवरण र सदस्य पोर्टल सेवा पहुँच।' },
    permissions: [],
  },
];

export function createSeedState(): DatabaseState {
  const makeUser = (
    id: string,
    email: string,
    enName: string,
    npName: string,
    phone: string,
    role: RoleName,
    memberId: string | null,
    password = 'Password123!'
  ): UserAccount => {
    const { hash, salt } = hashPassword(password);
    return {
      id,
      email,
      fullName: { en: enName, np: npName },
      phone,
      passwordHash: hash,
      passwordSalt: salt,
      role,
      status: 'active',
      memberId,
      createdAt: '2025-07-15T04:00:00.000Z',
      lastLoginAt: null,
    };
  };

  const users: UserAccount[] = [
    makeUser('usr_super', 'admin@paurakhi.coop.np', 'Rajendra Prasad Adhikari', 'राजेन्द्र प्रसाद अधिकारी', '9851100101', 'Super Admin', null),
    makeUser('usr_member_mgr', 'membership@paurakhi.coop.np', 'Sunita Tamang', 'सुनिता तामाङ', '9851100102', 'Member Manager', null),
    makeUser('usr_content_mgr', 'content@paurakhi.coop.np', 'Bikash Sharma', 'बिकाश शर्मा', '9851100103', 'Content Manager', null),
    makeUser('usr_agri_mgr', 'agriculture@paurakhi.coop.np', 'Hari Bahadur Rai', 'हरि बहादुर राई', '9851100104', 'Agriculture Manager', null),
    makeUser('usr_doc_mgr', 'compliance@paurakhi.coop.np', 'Kavita Thapa', 'कविता थापा', '9851100105', 'Document Manager', null),
    makeUser('usr_member_1', 'sita.gurung@paurakhi.coop.np', 'Sita Maya Gurung', 'सीता माया गुरुङ', '9841223344', 'Member', 'mem_001'),
    makeUser('usr_member_2', 'ram.karki@paurakhi.coop.np', 'Ram Chandra Karki', 'राम चन्द्र कार्की', '9841556677', 'Member', 'mem_002'),
  ];

  const membershipTypes: MembershipType[] = [
    {
      id: 'mtype_ordinary',
      code: 'ORD',
      name: { en: 'Ordinary Producer Member', np: 'साधारण उत्पादक सदस्य' },
      description: {
        en: 'Full voting membership for local farmers, savers, and agricultural producers within the cooperative working area.',
        np: 'सहकारी कार्यक्षेत्र भित्रका स्थानीय किसान, बचतकर्ता तथा कृषि उत्पादकहरूका लागि पूर्ण मताधिकार सहितको सदस्यता।',
      },
      minimumShares: 10,
      sharePriceNpr: 100,
      entryFeeNpr: 250,
    },
    {
      id: 'mtype_agri_group',
      code: 'GRP',
      name: { en: 'Associate Farmer Group', np: 'सहयोगी कृषक समूह सदस्य' },
      description: {
        en: 'Designed for registered local producer collectives supplying bulk spices, tea, honey, and seasonal vegetables.',
        np: 'मसला, चिया, मह र मौसमी तरकारी सामूहिक रूपमा आपूर्ति गर्ने स्थानीय कृषक समूहहरूका लागि।',
      },
      minimumShares: 50,
      sharePriceNpr: 100,
      entryFeeNpr: 500,
    },
    {
      id: 'mtype_youth',
      code: 'YTH',
      name: { en: 'Youth Agri-Enterprise Member', np: 'युवा कृषि उद्यम सदस्य' },
      description: {
        en: 'Tailored for young agricultural entrepreneurs (ages 18–35) seeking subsidized production credit and market access.',
        np: 'सहुलियत कृषि कर्जा र बजार पहुँच चाहने १८–३५ वर्षका युवा कृषि उद्यमीहरूका लागि विशेष सदस्यता।',
      },
      minimumShares: 15,
      sharePriceNpr: 100,
      entryFeeNpr: 150,
    },
  ];

  const members: MemberRecord[] = [
    {
      id: 'mem_001',
      memberCode: 'PRK-2081-0142',
      userId: 'usr_member_1',
      membershipTypeId: 'mtype_ordinary',
      fullName: { en: 'Sita Maya Gurung', np: 'सीता माया गुरुङ' },
      gender: 'female',
      dateOfBirth: '1986-04-12',
      citizenshipNo: '27-01-74-04821',
      phone: '9841223344',
      email: 'sita.gurung@paurakhi.coop.np',
      occupation: { en: 'Cardamom & Vegetable Farmer', np: 'अलैंची तथा तरकारी किसान' },
      permanentAddress: {
        province: { en: 'Bagmati Province', np: 'बागमती प्रदेश' },
        district: { en: 'Kavrepalanchok', np: 'काभ्रेपलाञ्चोक' },
        municipality: { en: 'Panauti Municipality', np: 'पनौती नगरपालिका' },
        ward: 6,
        tole: { en: 'Khopasi Gaun', np: 'खोपासी गाउँ' },
      },
      shareUnits: 45,
      shareCapitalNpr: 4500,
      savingsBalanceNpr: 148500,
      status: 'active',
      joinedDate: '2024-08-19',
      applicationId: 'app_seed_001',
    },
    {
      id: 'mem_002',
      memberCode: 'PRK-2081-0189',
      userId: 'usr_member_2',
      membershipTypeId: 'mtype_youth',
      fullName: { en: 'Ram Chandra Karki', np: 'राम चन्द्र कार्की' },
      gender: 'male',
      dateOfBirth: '1994-11-03',
      citizenshipNo: '27-02-77-11204',
      phone: '9841556677',
      email: 'ram.karki@paurakhi.coop.np',
      occupation: { en: 'Apiary & Honey Producer', np: 'मौरीपालक तथा मह उत्पादक' },
      permanentAddress: {
        province: { en: 'Bagmati Province', np: 'बागमती प्रदेश' },
        district: { en: 'Kavrepalanchok', np: 'काभ्रेपलाञ्चोक' },
        municipality: { en: 'Banepa Municipality', np: 'बनेपा नगरपालिका' },
        ward: 3,
        tole: { en: 'Nala Dobato', np: 'नाला दोबाटो' },
      },
      shareUnits: 30,
      shareCapitalNpr: 3000,
      savingsBalanceNpr: 92400,
      status: 'active',
      joinedDate: '2025-01-14',
      applicationId: null,
    },
  ];

  const memberDocuments: MemberDocument[] = [
    {
      id: 'mdoc_001',
      memberId: 'mem_001',
      title: { en: 'Nepali Citizenship Certificate (Verified)', np: 'नेपाली नागरिकता प्रमाणपत्र (प्रमाणित)' },
      docType: 'citizenship',
      fileName: 'sita_gurung_citizenship_2081.pdf',
      uploadedAt: '2024-08-15T09:30:00.000Z',
      verified: true,
      visibility: 'private',
    },
    {
      id: 'mdoc_002',
      memberId: 'mem_001',
      title: { en: 'Share Certificate (45 Units)', np: 'शेयर प्रमाणपत्र (४५ कित्ता)' },
      docType: 'share_certificate',
      fileName: 'share_cert_PRK-2081-0142.pdf',
      uploadedAt: '2024-08-19T11:00:00.000Z',
      verified: true,
      visibility: 'private',
    },
    {
      id: 'mdoc_003',
      memberId: 'mem_002',
      title: { en: 'Nepali Citizenship Certificate', np: 'नेपाली नागरिकता प्रमाणपत्र' },
      docType: 'citizenship',
      fileName: 'ram_karki_citizenship.pdf',
      uploadedAt: '2025-01-12T10:15:00.000Z',
      verified: true,
      visibility: 'private',
    },
  ];

  const profileChangeRequests: ProfileChangeRequest[] = [
    {
      id: 'pcr_001',
      memberId: 'mem_001',
      memberCode: 'PRK-2081-0142',
      memberName: { en: 'Sita Maya Gurung', np: 'सीता माया गुरुङ' },
      field: 'occupation',
      requestedValue: 'Cardamom, Ginger & Organic Vegetable Producer',
      reason: 'Expanded farm production to include organic ginger plots in Ward 6.',
      status: 'pending',
      createdAt: '2026-11-28T06:40:00.000Z',
    },
  ];

  const membershipApplications: MembershipApplication[] = [
    {
      id: 'app_seed_002',
      trackingCode: 'APP-2083-1041',
      membershipTypeId: 'mtype_ordinary',
      applicantName: { en: 'Nirmala Devi Shrestha', np: 'निर्मला देवी श्रेष्ठ' },
      gender: 'female',
      dateOfBirth: '1989-07-21',
      citizenshipNo: '27-01-76-09124',
      phone: '9849302211',
      email: 'nirmala.shrestha@example.com',
      occupation: { en: 'Highland Vegetable Farmer', np: 'उच्च पहाडी तरकारी किसान' },
      province: { en: 'Bagmati Province', np: 'बागमती प्रदेश' },
      district: { en: 'Kavrepalanchok', np: 'काभ्रेपलाञ्चोक' },
      municipality: { en: 'Dhulikhel Municipality', np: 'धुलिखेल नगरपालिका' },
      ward: 8,
      tole: { en: 'Bhattedanda', np: 'भट्टेडाँडा' },
      initialSharesRequested: 20,
      consentAccepted: true,
      status: 'submitted',
      documents: [
        { id: 'adoc_1', docType: 'citizenship_front', fileName: 'nirmala_cit_front.jpg', fileSizeKb: 412, uploadedAt: '2026-12-02T07:10:00.000Z' },
        { id: 'adoc_2', docType: 'passport_photo', fileName: 'nirmala_photo.jpg', fileSizeKb: 185, uploadedAt: '2026-12-02T07:11:00.000Z' },
      ],
      reviewHistory: [
        {
          id: 'rev_1',
          action: 'submitted',
          reviewerName: 'Nirmala Devi Shrestha',
          reviewerRole: 'Applicant',
          note: 'Application submitted online with citizenship and photo.',
          createdAt: '2026-12-02T07:12:00.000Z',
        },
      ],
      createdAt: '2026-12-02T07:10:00.000Z',
      updatedAt: '2026-12-02T07:12:00.000Z',
    },
    {
      id: 'app_seed_003',
      trackingCode: 'APP-2083-1038',
      membershipTypeId: 'mtype_youth',
      applicantName: { en: 'Dipendra Magar', np: 'दिपेन्द्र मगर' },
      gender: 'male',
      dateOfBirth: '1997-02-14',
      citizenshipNo: '27-03-78-03318',
      phone: '9808112299',
      email: 'dipendra.magar@example.com',
      occupation: { en: 'Organic Tea Grower', np: 'अर्ग्यानिक चिया उत्पादक' },
      province: { en: 'Bagmati Province', np: 'बागमती प्रदेश' },
      district: { en: 'Kavrepalanchok', np: 'काभ्रेपलाञ्चोक' },
      municipality: { en: 'Bethanchowk Rural Municipality', np: 'बेथानचोक गाउँपालिका' },
      ward: 2,
      tole: { en: 'Dhungkharka', np: 'ढुङ्खर्क' },
      initialSharesRequested: 15,
      consentAccepted: true,
      status: 'needs_information',
      documents: [
        { id: 'adoc_3', docType: 'citizenship_front', fileName: 'dipendra_cit_front.jpg', fileSizeKb: 390, uploadedAt: '2026-11-26T05:00:00.000Z' },
      ],
      reviewHistory: [
        {
          id: 'rev_2',
          action: 'submitted',
          reviewerName: 'Dipendra Magar',
          reviewerRole: 'Applicant',
          note: 'Submitted youth agri-enterprise membership request.',
          createdAt: '2026-11-26T05:05:00.000Z',
        },
        {
          id: 'rev_3',
          action: 'needs_information',
          reviewerName: 'Sunita Tamang',
          reviewerRole: 'Member Manager',
          note: 'Please upload the back side of your citizenship certificate and ward recommendation letter.',
          createdAt: '2026-11-29T09:15:00.000Z',
        },
      ],
      createdAt: '2026-11-26T05:00:00.000Z',
      updatedAt: '2026-11-29T09:15:00.000Z',
    },
  ];

  const boardMembers: BoardMember[] = [
    {
      id: 'bm_1',
      group: 'board',
      name: { en: 'Laxmi Prasad Humagain', np: 'लक्ष्मी प्रसाद हुमागाईं' },
      roleTitle: { en: 'Chairperson', np: 'अध्यक्ष' },
      tenure: '2080 – 2084 BS',
      bio: {
        en: '22 years of leadership in community-led agricultural cooperatives and rural micro-credit governance.',
        np: 'सामुदायिक कृषि सहकारी र ग्रामीण लघुवित्त सुशासनमा २२ वर्षको नेतृत्व अनुभव।',
      },
      order: 1,
    },
    {
      id: 'bm_2',
      group: 'board',
      name: { en: 'Goma Devi Timalsina', np: 'गोमा देवी तिमल्सिना' },
      roleTitle: { en: 'Vice Chairperson', np: 'उपाध्यक्ष' },
      tenure: '2080 – 2084 BS',
      bio: {
        en: 'Champions women producer collectives and climate-resilient vegetable farming across Kavrepalanchok.',
        np: 'महिला उत्पादक समूह र जलवायु अनुकूल तरकारी खेती प्रवर्द्धनमा सक्रिय नेतृत्व।',
      },
      order: 2,
    },
    {
      id: 'bm_3',
      group: 'board',
      name: { en: 'Bishnu Hari Bajagain', np: 'विष्णु हरि बजगाईं' },
      roleTitle: { en: 'Secretary', np: 'सचिव' },
      tenure: '2080 – 2084 BS',
      bio: {
        en: 'Oversees statutory compliance under Cooperative Act 2074, AGM resolutions, and member transparency.',
        np: 'सहकारी ऐन २०७४ बमोजिम नियामक अनुपालन, साधारण सभा र सदस्य पारदर्शिताको जिम्मेवारी।',
      },
      order: 3,
    },
    {
      id: 'bm_4',
      group: 'board',
      name: { en: 'Dhruba Raj KC', np: 'ध्रुव राज के.सी.' },
      roleTitle: { en: 'Treasurer', np: 'कोषाध्यक्ष' },
      tenure: '2080 – 2084 BS',
      bio: {
        en: 'Leads financial risk governance, PEARLS monitoring, and annual statutory audit coordination.',
        np: 'वित्तीय जोखिम व्यवस्थापन, PEARLS अनुगमन र वार्षिक लेखापरीक्षण समन्वय।',
      },
      order: 4,
    },
    {
      id: 'bm_5',
      group: 'management',
      name: { en: 'Rajendra Prasad Adhikari', np: 'राजेन्द्र प्रसाद अधिकारी' },
      roleTitle: { en: 'Chief Executive Officer', np: 'प्रमुख कार्यकारी अधिकृत' },
      tenure: 'Full-Time Executive',
      bio: {
        en: 'Directs daily cooperative banking, digital transformation, and agricultural collection center operations.',
        np: 'दैनिक सहकारी बैंकिङ, डिजिटल रूपान्तरण र कृषि संकलन केन्द्र सञ्चालनको नेतृत्व।',
      },
      order: 1,
    },
    {
      id: 'bm_6',
      group: 'management',
      name: { en: 'Hari Bahadur Rai', np: 'हरि बहादुर राई' },
      roleTitle: { en: 'Agriculture Value Chain Lead', np: 'कृषि मूल्य श्रृंखला प्रमुख' },
      tenure: 'Full-Time Executive',
      bio: {
        en: 'Coordinates quality grading, cold storage logistics, and direct buyer linkages for 48 producer groups.',
        np: '४८ उत्पादक समूहहरूका लागि गुणस्तर ग्रेडिङ, शीतभण्डार र प्रत्यक्ष बजार समन्वय।',
      },
      order: 2,
    },
    {
      id: 'bm_7',
      group: 'committee',
      committeeName: { en: 'Account & Supervision Committee', np: 'लेखा तथा सुपरिवेक्षण समिति' },
      name: { en: 'Prakash Chandra Nepal', np: 'प्रकाश चन्द्र नेपाल' },
      roleTitle: { en: 'Coordinator (Audit Committee)', np: 'संयोजक (लेखा समिति)' },
      tenure: '2080 – 2084 BS',
      bio: {
        en: 'Independent internal oversight of financial statements, loan portfolio quality, and board compliance.',
        np: 'वित्तीय विवरण, कर्जा गुणस्तर र सञ्चालक समितिको नीतिगत अनुपालनको स्वतन्त्र आन्तरिक अनुगमन।',
      },
      order: 1,
    },
    {
      id: 'bm_8',
      group: 'committee',
      committeeName: { en: 'Credit & Risk Sub-Committee', np: 'ऋण तथा जोखिम उप-समिति' },
      name: { en: 'Sarita Lama', np: 'सरिता लामा' },
      roleTitle: { en: 'Coordinator (Credit Committee)', np: 'संयोजक (ऋण समिति)' },
      tenure: '2080 – 2084 BS',
      bio: {
        en: 'Appraises agricultural and micro-enterprise loan applications for fair member access.',
        np: 'सदस्यहरूको सहज पहुँचका लागि कृषि तथा लघु उद्यम कर्जा आवेदनहरूको मूल्याङ्कन।',
      },
      order: 2,
    },
  ];

  const services: CooperativeService[] = [
    {
      id: 'srv_1',
      slug: 'paurakhi-krishi-bachat',
      category: 'savings',
      title: { en: 'Paurakhi Regular & Harvest Savings', np: 'पौरखी नियमित तथा बाली बचत' },
      summary: {
        en: 'Flexible monthly savings tailored for farming households with seasonal harvest deposit bonus.',
        np: 'कृषक परिवारका लागि मौसमी बाली बिक्री बोनस सहितको लचिलो मासिक बचत योजना।',
      },
      details: {
        en: 'Members build steady household reserves through monthly deposits starting at NPR 500, earning competitive quarterly interest and automatic eligibility for subsidized crop loans.',
        np: 'मासिक रु. ५०० बाट सुरु हुने बचतमा त्रैमासिक ब्याज तथा सहुलियत बाली कर्जाको स्वतः पात्रता प्राप्त हुन्छ।',
      },
      interestOrTerm: { en: '8.25% p.a. · Quarterly Compounding', np: '८.२५% वार्षिक · त्रैमासिक ब्याज गणना' },
      eligibility: { en: 'All active Ordinary & Youth members', np: 'सबै सक्रिय साधारण तथा युवा सदस्यहरू' },
      status: 'published',
      featured: true,
    },
    {
      id: 'srv_2',
      slug: 'subsidized-agri-production-loan',
      category: 'credit',
      title: { en: 'Agricultural Production & Cold-Chain Credit', np: 'कृषि उत्पादन तथा शीतभण्डार कर्जा' },
      summary: {
        en: 'Low-interest seasonal working capital for spices, greenhouse vegetables, and apiculture.',
        np: 'अलैंची, तरकारी र मौरीपालनका लागि न्यूनतम ब्याजदरमा मौसमी कार्यशील पूँजी कर्जा।',
      },
      details: {
        en: 'Structured repayment aligned with actual harvest cycles so farmers never face distress selling at farm-gate prices. Includes technical agronomy check-ins.',
        np: 'बाली भित्र्याउने समयसँग मिल्ने किस्ता तालिका जसले किसानलाई सस्तोमा उपज बेच्नुपर्ने बाध्यता हटाउँछ।',
      },
      interestOrTerm: { en: '11.50% p.a. · Up to NPR 1.5M · Harvest-Aligned', np: '११.५०% वार्षिक · रु. १५ लाखसम्म · बाली चक्र अनुसार' },
      eligibility: { en: 'Minimum 6 months active membership & verified farm plan', np: 'कम्तीमा ६ महिना सक्रिय सदस्यता र प्रमाणित कृषि योजना' },
      status: 'published',
      featured: true,
    },
    {
      id: 'srv_3',
      slug: 'collective-input-and-market-linkage',
      category: 'agriculture',
      title: { en: 'Collection Center & Fair-Price Market Linkage', np: 'संकलन केन्द्र तथा उचित मूल्य बजार समन्वय' },
      summary: {
        en: 'Direct grading, weighing, moisture testing, and wholesale buyer matching with zero middleman deductions.',
        np: 'बिचौलिया कटौती बिना नै प्रत्यक्ष ग्रेडिङ, तौल, चिस्यान परीक्षण र थोक खरिदकर्ता समन्वय।',
      },
      details: {
        en: 'Our Khopasi and Dhungkharka collection hubs aggregate member produce, certify organic compliance, and connect directly with Kathmandu and export buyers.',
        np: 'खोपासी र ढुङ्खर्क संकलन केन्द्रहरूले सदस्यहरूको उत्पादन संकलन गरी काठमाडौं तथा निर्यात बजारमा पठाउँछन्।',
      },
      interestOrTerm: { en: 'Zero Commission for Members · Transparent Daily Rate', np: 'सदस्यका लागि शून्य कमिसन · पारदर्शी दैनिक दर' },
      eligibility: { en: 'Registered producer members & farmer groups', np: 'दर्ता भएका उत्पादक सदस्य तथा कृषक समूह' },
      status: 'published',
      featured: true,
    },
    {
      id: 'srv_4',
      slug: 'member-crop-livestock-welfare',
      category: 'welfare',
      title: { en: 'Crop Protection & Member Welfare Fund', np: 'बाली सुरक्षा तथा सदस्य कल्याण कोष' },
      summary: {
        en: 'Subsidized agricultural insurance facilitation and emergency family health & maternity support.',
        np: 'अनुदानित कृषि बीमा सहजीकरण तथा आपतकालीन स्वास्थ्य र सुत्केरी पोषण सहयोग।',
      },
      details: {
        en: 'Assists members with government 80% agricultural insurance premium subsidies and provides rapid relief during hailstorms or family medical emergencies.',
        np: 'सरकारी ८०% कृषि बीमा प्रिमियम अनुदान सहजीकरण तथा असिना वा स्वास्थ्य आपतकालमा तत्काल राहत सहयोग।',
      },
      interestOrTerm: { en: 'Annual Renewal · Up to NPR 50,000 Relief', np: 'वार्षिक नवीकरण · रु. ५०,००० सम्म कल्याण सहयोग' },
      eligibility: { en: 'Active members in good standing', np: 'नियमित सक्रिय सदस्यहरू' },
      status: 'published',
      featured: false,
    },
  ];

  const productCategories: ProductCategory[] = [
    {
      id: 'cat_spices',
      slug: 'spices-condiments',
      name: { en: 'Himalayan Spices', np: 'हिमाली मसला' },
      description: { en: 'Sun-dried cardamom, organic ginger, and high-curcumin turmeric.', np: 'सुकाइएको अलैंची, अर्ग्यानिक अदुवा र उच्च गुणस्तरको बेसार।' },
    },
    {
      id: 'cat_tea_honey',
      slug: 'tea-and-honey',
      name: { en: 'Tea & Wildflower Honey', np: 'चिया र जंगली मह' },
      description: { en: 'Hand-rolled orthodox hill teas and raw mountain apiary honey.', np: 'हातले बनाइएको पहाडी अर्थोडक्स चिया र शुद्ध पहाडी मह।' },
    },
    {
      id: 'cat_produce',
      slug: 'fresh-vegetables-grains',
      name: { en: 'Vegetables & Heirloom Grains', np: 'ताजा तरकारी र रैथाने अन्न' },
      description: { en: 'Pesticide-free seasonal vegetables and highland red kidney beans.', np: 'विषादीरहित मौसमी तरकारी र उच्च पहाडी राजमा सिमी।' },
    },
  ];

  const products: AgriculturalProduct[] = [
    {
      id: 'prod_1',
      slug: 'himalayan-large-black-cardamom',
      categoryId: 'cat_spices',
      name: { en: 'Himalayan Large Black Cardamom (Alaichi)', np: 'हिमाली ठूलो अलैंची (रामसाई जात)' },
      summary: {
        en: 'Aromatic whole pods cured in modern smokeless dryers by Bethanchowk producer collectives.',
        np: 'बेथानचोक कृषक समूहद्वारा आधुनिक धुवाँरहित भट्टीमा सुकाइएको सुगन्धित अलैंची।',
      },
      description: {
        en: 'Grown at 1,650m–2,100m elevation under shade alder trees without synthetic inputs. Graded for bold pod size (Jumbo & Standard) and high essential oil aroma.',
        np: 'उत्तिसको छहारीमा १६५०–२१०० मिटर उचाइमा रासायनिक मल बिना उत्पादन गरिएको। जम्बो र स्ट्यान्डर्ड साइजमा ग्रेडिङ गरिएको।',
      },
      imageUrl: '/src/assets/images/agri_cardamom_ginger_1796799329952.jpg',
      availabilityStatus: 'in_season',
      unitLabel: { en: '40 kg Jute Sack / 1 kg Sample', np: '४० केजी जुट बोरा / १ केजी नमुना' },
      indicativeRange: { en: 'Wholesale inquiry · Direct farm-gate quotation', np: 'थोक सोधपुछ · प्रत्यक्ष कृषक मूल्य दर' },
      producerGroup: { en: 'Dhungkharka Alaichi Producer Group (38 Farmers)', np: 'ढुङ्खर्क अलैंची उत्पादक समूह (३८ कृषक)' },
      originLocation: { en: 'Bethanchowk-2, Kavrepalanchok', np: 'बेथानचोक-२, काभ्रेपलाञ्चोक' },
      harvestWindow: { en: 'October – December (Kartik – Poush)', np: 'कार्तिक – पौष' },
      organicCertified: true,
      status: 'published',
    },
    {
      id: 'prod_2',
      slug: 'highland-orthodox-loose-tea-honey',
      categoryId: 'cat_tea_honey',
      name: { en: 'Orthodox Mountain Tea & Wildflower Honey', np: 'पहाडी अर्थोडक्स चिया र शुद्ध जंगली मह' },
      summary: {
        en: 'Small-batch spring-flush orthodox tea paired with raw multifloral Apis cerana honey.',
        np: 'वसन्तकालीन अर्थोडक्स चिया तथा सेरेना मौरीको शुद्ध बहुपुष्पीय मह।',
      },
      description: {
        en: 'Collected from hillside family tea gardens and traditional log-hive apiaries bordering community forests. Lab-tested for moisture and zero sugar adulteration.',
        np: 'सामुदायिक वन नजिकका पहाडी चिया बगान र परम्परागत घारबाट संकलित। चिस्यान र शुद्धता परीक्षण गरिएको।',
      },
      imageUrl: '/src/assets/images/agri_tea_honey_1796799330342.jpg',
      availabilityStatus: 'in_season',
      unitLabel: { en: '250g / 500g Glass Jar & Bulk Tin', np: '२५० / ५०० ग्राम सिसा जार र थोक टिन' },
      indicativeRange: { en: 'Bulk & Institutional Supply Inquiries Open', np: 'थोक तथा संस्थागत आपूर्ति सोधपुछ खुला' },
      producerGroup: { en: 'Nala Apiary & Tea Collective (24 Families)', np: 'नाला मौरीपालन तथा चिया समूह (२४ परिवार)' },
      originLocation: { en: 'Banepa-3 & Panauti-6, Kavrepalanchok', np: 'बनेपा-३ र पनौती-६, काभ्रेपलाञ्चोक' },
      harvestWindow: { en: 'March – June & November', np: 'चैत – असार र मंसिर' },
      organicCertified: true,
      status: 'published',
    },
    {
      id: 'prod_3',
      slug: 'organic-hill-vegetables-red-rajma',
      categoryId: 'cat_produce',
      name: { en: 'Organic Hill Vegetables & Red Kidney Beans', np: 'अर्ग्यानिक पहाडी तरकारी र रातो राजमा सिमी' },
      summary: {
        en: 'Daily harvested heirloom tomatoes, broad-leaf mustard (Rayo), and sun-cured mountain Rajma.',
        np: 'दैनिक संकलित अर्ग्यानिक गोलभेडा, रायो साग र घाममा सुकाइएको पहाडी रातो राजमा।',
      },
      description: {
        en: 'Grown by women-led cooperative groups using vermicompost and botanical pest management. Packed in breathable crates for same-day wholesale dispatch.',
        np: 'गड्यौला मल र जैविक कीटनाशक प्रयोग गरी महिला कृषक समूहद्वारा उत्पादित। सोही दिन बजार पठाउन मिल्ने गरी प्याक गरिएको।',
      },
      imageUrl: '/src/assets/images/agri_vegetables_grains_1796799330003.jpg',
      availabilityStatus: 'in_season',
      unitLabel: { en: '25 kg Crate / 50 kg Bean Sack', np: '२५ केजी क्रेट / ५० केजी सिमी बोरा' },
      indicativeRange: { en: 'Weekly Scheduled Supply Contracts', np: 'साप्ताहिक नियमित आपूर्ति सम्झौता' },
      producerGroup: { en: 'Khopasi Mahila Krishi Samuha (52 Farmers)', np: 'खोपासी महिला कृषि समूह (५२ कृषक)' },
      originLocation: { en: 'Panauti-6, Kavrepalanchok', np: 'पनौती-६, काभ्रेपलाञ्चोक' },
      harvestWindow: { en: 'Year-Round Seasonal Rotation', np: 'वर्षैभरि मौसमी चक्र' },
      organicCertified: true,
      status: 'published',
    },
    {
      id: 'prod_4',
      slug: 'fiberless-organic-ginger-bhainse',
      categoryId: 'cat_spices',
      name: { en: 'Highland Organic Ginger (Boshe & Nase)', np: 'उच्च पहाडी अर्ग्यानिक अदुवा (बोसे जात)' },
      summary: {
        en: 'Plump, low-fiber golden rhizomes washed and cured at Paurakhi Collection Center.',
        np: 'पौरखी संकलन केन्द्रमा सफा गरी ग्रेडिङ गरिएको रेशारहित पहेँलो अदुवा।',
      },
      description: {
        en: 'Cultivated on mineral-rich terraced slopes with zero chemical fungicides. Available both fresh-washed and sliced sun-dried (Sutho) for spice processors.',
        np: 'रासायनिक विषादी बिना कान्ला बारीमा उत्पादित। ताजा धुलाइएको र सुकाइएको सुठो दुवै रूपमा उपलब्ध।',
      },
      imageUrl: '/src/assets/images/agri_cardamom_ginger_1796799329952.jpg',
      availabilityStatus: 'limited_stock',
      unitLabel: { en: '30 kg Mesh Bag', np: '३० केजी जाली बोरा' },
      indicativeRange: { en: 'Seasonal Bulk Allocation', np: 'मौसमी थोक बाँडफाँट' },
      producerGroup: { en: 'Roshy Khola Producer Network', np: 'रोशी खोला उत्पादक सञ्जाल' },
      originLocation: { en: 'Panauti-9, Kavrepalanchok', np: 'पनौती-९, काभ्रेपलाञ्चोक' },
      harvestWindow: { en: 'November – February', np: 'मंसिर – फागुन' },
      organicCertified: true,
      status: 'published',
    },
  ];

  const productInquiries: ProductInquiry[] = [
    {
      id: 'inq_001',
      productId: 'prod_1',
      productName: { en: 'Himalayan Large Black Cardamom (Alaichi)', np: 'हिमाली ठूलो अलैंची (रामसाई जात)' },
      inquirerName: 'Maheshwor Joshi',
      organization: 'Himalayan Spice Exports Pvt. Ltd.',
      phone: '9851099881',
      email: 'procurement@himalayanspice.com.np',
      quantityNote: '500 kg Jumbo Grade trial batch',
      message: 'We would like to inspect moisture test certificates and discuss December dispatch.',
      status: 'new',
      createdAt: '2026-12-04T08:20:00.000Z',
    },
  ];

  const news: NewsItem[] = [
    {
      id: 'news_1',
      slug: 'solar-cold-storage-expansion-khopasi',
      category: { en: 'Infrastructure', np: 'पूर्वाधार' },
      title: {
        en: 'Paurakhi Commissions 40-Metric-Ton Solar Cold Storage at Khopasi Hub',
        np: 'खोपासी संकलन केन्द्रमा ४० मेट्रिक टन क्षमताको सौर्य शीतभण्डार सञ्चालनमा',
      },
      excerpt: {
        en: 'Members can now store seasonal vegetables and ginger for up to 90 days, cutting post-harvest spoilage by over 65%.',
        np: 'सदस्य किसानहरूले अब मौसमी तरकारी र अदुवा ९० दिनसम्म सुरक्षित भण्डारण गरी क्षति ६५% ले घटाउन सक्नेछन्।',
      },
      body: {
        en: 'With joint investment from member share capital and provincial agricultural grants, Paurakhi Multipurpose Cooperative has inaugurated a 40-metric-ton solar-assisted cold storage chamber at Panauti-6, Khopasi. Producer members receive priority storage allocation at subsidized daily tariffs, enabling orderly marketing rather than distress sales during peak harvest weeks.',
        np: 'सदस्यहरूको शेयर पूँजी र प्रादेशिक कृषि अनुदानको संयुक्त लगानीमा पौरखी बहुउद्देश्यीय सहकारीले पनौती-६ खोपासीमा ४० मेट्रिक टन क्षमताको सौर्य शीतभण्डार कक्ष सञ्चालनमा ल्याएको छ। उत्पादक सदस्यहरूले सहुलियत दरमा प्राथमिकताका साथ भण्डारण सुविधा पाउनेछन्।',
      },
      imageUrl: '/src/assets/images/hero_paurakhi_coop_1796799329585.jpg',
      publishedAt: '2026-11-28',
      featured: true,
      status: 'published',
      authorName: 'Bikash Sharma',
    },
    {
      id: 'news_2',
      slug: 'annual-dividend-14-percent-approved',
      category: { en: 'Governance', np: 'सुशासन' },
      title: {
        en: '14th Annual General Meeting Approves 14.5% Share Dividend & Patronage Refund',
        np: '१४औं वार्षिक साधारण सभाद्वारा १४.५% शेयर लाभांश तथा संरक्षित पूँजी फिर्ता कोष पारित',
      },
      excerpt: {
        en: 'Over 1,100 members participated in reviewing audited FY 2082/83 financials and endorsing digital portal expansion.',
        np: 'आ.व. २०८२/८३ को लेखापरीक्षण प्रतिवेदन र डिजिटल पोर्टल विस्तार पारित गर्दै १,१०० भन्दा बढी सदस्यहरूको सहभागिता।',
      },
      body: {
        en: 'Held in full compliance with Cooperative Act 2074, the 14th AGM ratified the statutory audit report with zero material audit qualifications, approved a 14.5% dividend on share capital, and distributed patronage refunds proportional to produce supplied through cooperative hubs.',
        np: 'सहकारी ऐन २०७४ को पूर्ण पालना गर्दै सम्पन्न १४औं वार्षिक साधारण सभाले आ.व. २०८२/८३ को लेखापरीक्षण प्रतिवेदन, १४.५% शेयर लाभांश तथा कारोबारका आधारमा संरक्षित पूँजी फिर्ता कोष वितरण पारित गरेको छ।',
      },
      imageUrl: '/src/assets/images/event_coop_assembly_1796799331357.jpg',
      publishedAt: '2026-11-12',
      featured: false,
      status: 'published',
      authorName: 'Bikash Sharma',
    },
    {
      id: 'news_3',
      slug: 'women-producer-collectives-harvest-record',
      category: { en: 'Community', np: 'समुदाय' },
      title: {
        en: 'Women-Led Farmer Collectives Cross NPR 42 Million in Verified Produce Volume',
        np: 'महिला कृषक समूहहरूद्वारा रु. ४ करोड २० लाख बराबरको अर्ग्यानिक उपज कारोबार',
      },
      excerpt: {
        en: '48 affiliated groups achieved record seasonal quality grades in cardamom, honey, and fresh hill vegetables.',
        np: 'आबद्ध ४८ समूहहरूले अलैंची, मह र पहाडी तरकारीको गुणस्तर ग्रेडिङमा कीर्तिमान कायम गरेका छन्।',
      },
      body: {
        en: 'Through coordinated soil testing, organic composting training, and transparent digital weighing receipts at Paurakhi hubs, women-led producer groups increased net household farm income by 28% compared to the previous fiscal year.',
        np: 'माटो परीक्षण, जैविक मल तालिम र डिजिटल तौल रसिद प्रणालीका माध्यमबाट महिला उत्पादक समूहहरूले गत वर्षको तुलनामा खुद घरायसी आम्दानी २८% ले वृद्धि गरेका छन्।',
      },
      imageUrl: '/src/assets/images/about_coop_members_1796799330336.jpg',
      publishedAt: '2026-10-24',
      featured: false,
      status: 'published',
      authorName: 'Hari Bahadur Rai',
    },
  ];

  const notices: NoticeItem[] = [
    {
      id: 'not_1',
      slug: 'kyc-renewal-fy-2083-84',
      noticeNo: 'PRK-NTC-2083-19',
      category: { en: 'Regulatory Notice', np: 'नियामक सूचना' },
      title: {
        en: 'Annual Member KYC Verification & Share Ledger Update Notice',
        np: 'वार्षिक सदस्य के.वाई.सी. (KYC) अद्यावधिक तथा शेयर लगत मिलान सम्बन्धी सूचना',
      },
      summary: {
        en: 'Members are requested to verify their address and citizenship records via the Member Portal before Poush 30, 2083.',
        np: 'सदस्य महानुभावहरूले २०८३ पौष ३० भित्र सदस्य पोर्टल मार्फत आफ्नो ठेगाना र नागरिकता विवरण अद्यावधिक गर्नुहुन अनुरोध छ।',
      },
      body: {
        en: 'In accordance with Cooperative Department directives and Cooperative Act 2074, all active members are requested to review their personal details inside the Paurakhi Member Portal and submit any address or occupation update requests before Poush 30, 2083.',
        np: 'सहकारी विभागको निर्देशन तथा सहकारी ऐन २०७४ बमोजिम सम्पूर्ण सक्रिय सदस्यहरूले पौरखी सदस्य पोर्टलमा लग-इन गरी आफ्नो विवरण रुजु गर्नुहुन र परिवर्तन आवश्यक भएमा पौष ३० भित्र अनुरोध पेश गर्नुहुन अनुरोध गरिन्छ।',
      },
      publishedAt: '2026-12-01',
      deadlineAt: '2027-01-14',
      urgent: true,
      status: 'published',
    },
    {
      id: 'not_2',
      slug: 'winter-cardamom-grading-schedule',
      noticeNo: 'PRK-NTC-2083-17',
      category: { en: 'Procurement', np: 'संकलन सूचना' },
      title: {
        en: 'Winter Cardamom & Ginger Moisture Grading Schedule at Khopasi & Dhungkharka',
        np: 'खोपासी र ढुङ्खर्क केन्द्रमा अलैंची तथा अदुवा चिस्यान परीक्षण र ग्रेडिङ तालिका',
      },
      summary: {
        en: 'Weekly Tuesday & Friday collection slots open for batch grading and cold-storage intake.',
        np: 'मंगलबार र शुक्रबार बिहान ७ बजेदेखि दिउँसो ३ बजेसम्म ग्रेडिङ तथा शीतभण्डार दर्ता खुला।',
      },
      body: {
        en: 'Producer members bringing dried cardamom or washed ginger must carry their Member Code card. Digital weight slips and moisture readings will be issued on the spot.',
        np: 'अलैंची वा अदुवा ल्याउने उत्पादक सदस्यहरूले अनिवार्य रूपमा सदस्य कोड कार्ड साथमा ल्याउनुहोला। तौल र चिस्यानको डिजिटल रसिद तत्काल उपलब्ध गराइनेछ।',
      },
      publishedAt: '2026-11-22',
      urgent: false,
      status: 'published',
    },
    {
      id: 'not_3',
      slug: 'youth-agri-grant-loan-window',
      noticeNo: 'PRK-NTC-2083-14',
      category: { en: 'Credit Window', np: 'कर्जा सूचना' },
      title: {
        en: 'Call for Youth Agri-Enterprise Subsidized Loan Proposals (Q3 Window)',
        np: 'युवा कृषि उद्यम सहुलियत कर्जा प्रस्ताव आह्वान (तेस्रो त्रैमासिक)',
      },
      summary: {
        en: 'Youth members aged 18–35 may submit greenhouse, apiculture, or spice-drying business plans.',
        np: '१८–३५ वर्षका युवा सदस्यहरूले टनेल तरकारी, मौरीपालन वा मसला प्रशोधन योजना पेश गर्न सक्नेछन्।',
      },
      body: {
        en: 'Eligible Youth Agri-Enterprise members may submit project proposals at the head office or via Member Portal inquiries for up to NPR 500,000 working capital at 9.75% interest.',
        np: 'योग्य युवा कृषि उद्यम सदस्यहरूले ९.७५% ब्याजदरमा रु. ५ लाखसम्मको कार्यशील पूँजीका लागि मुख्य कार्यालय वा सदस्य पोर्टल मार्फत प्रस्ताव पेश गर्न सक्नुहुनेछ।',
      },
      publishedAt: '2026-11-10',
      deadlineAt: '2027-01-30',
      urgent: false,
      status: 'published',
    },
  ];

  const events: EventItem[] = [
    {
      id: 'evt_1',
      slug: 'organic-soil-health-workshop-2083',
      title: {
        en: 'Organic Soil Health & Smokeless Cardamom Drying Workshop',
        np: 'जैविक माटो स्वास्थ्य तथा धुवाँरहित अलैंची सुकाउने प्रविधि कार्यशाला',
      },
      summary: {
        en: 'Hands-on agronomy seminar led by soil scientists and Paurakhi Agriculture Value Chain team.',
        np: 'माटो विज्ञ र पौरखी कृषि टोलीको सहभागितामा प्रयोगात्मक कृषि कार्यशाला।',
      },
      description: {
        en: 'Covers pH balancing, vermicompost enrichment, and smokeless dryer calibration to achieve export-grade cardamom aroma without soot residue.',
        np: 'माटोको अम्लीयपन सन्तुलन, गड्यौला मल प्रयोग र निर्यात गुणस्तरको अलैंची उत्पादनका लागि धुवाँरहित भट्टी सञ्चालन तालिम।',
      },
      eventDate: '2026-12-22',
      timeRange: '10:00 AM – 3:00 PM NPT',
      location: { en: 'Paurakhi Training Hall, Khopasi, Panauti-6', np: 'पौरखी तालिम हल, खोपासी, पनौती-६' },
      imageUrl: '/src/assets/images/event_coop_assembly_1796799331357.jpg',
      isPast: false,
      status: 'published',
    },
    {
      id: 'evt_2',
      slug: 'member-financial-literacy-camp-banepa',
      title: {
        en: 'Cooperative Financial Literacy & Digital Portal Onboarding Camp',
        np: 'सहकारी वित्तीय साक्षरता तथा डिजिटल पोर्टल अभिमुखीकरण शिविर',
      },
      summary: {
        en: 'Helping members track savings balances, download share certificates, and submit online updates.',
        np: 'सदस्यहरूलाई बचत विवरण हेर्न, शेयर प्रमाणपत्र डाउनलोड गर्न र अनलाइन सेवा प्रयोग गर्न सहजीकरण।',
      },
      description: {
        en: 'Bring your smartphone and member code for 1-on-1 assistance activating your Paurakhi Member Portal account.',
        np: 'पौरखी सदस्य पोर्टल खाता सक्रिय गर्न आफ्नो मोबाइल र सदस्य कोड सहित सहभागी हुनुहोस्।',
      },
      eventDate: '2027-01-09',
      timeRange: '11:00 AM – 2:30 PM NPT',
      location: { en: 'Banepa Branch Office, Banepa-3', np: 'बनेपा सेवा केन्द्र, बनेपा-३' },
      imageUrl: '/src/assets/images/about_coop_members_1796799330336.jpg',
      isPast: false,
      status: 'published',
    },
    {
      id: 'evt_3',
      slug: '14th-annual-general-meeting-2083',
      title: {
        en: '14th Annual General Meeting (FY 2082/83 Review)',
        np: '१४औं वार्षिक साधारण सभा (आ.व. २०८२/८३ समीक्षा)',
      },
      summary: {
        en: 'Statutory general assembly reviewing audited accounts, dividend policy, and 2083/84 annual plan.',
        np: 'लेखापरीक्षण प्रतिवेदन, लाभांश नीति र आ.व. २०८३/८४ को वार्षिक कार्ययोजना पारित सभा।',
      },
      description: {
        en: 'Concluded with unanimous member endorsement of the 2083/84 Agricultural Cold-Chain & Digital Governance Plan.',
        np: 'आ.व. २०८३/८४ को कृषि शीतभण्डार तथा डिजिटल सुशासन योजना सर्वसम्मत रूपमा पारित गर्दै सम्पन्न।',
      },
      eventDate: '2026-11-11',
      timeRange: '9:30 AM – 4:00 PM NPT',
      location: { en: 'Paurakhi Main Assembly Hall, Panauti', np: 'पौरखी मुख्य सभाहल, पनौती' },
      imageUrl: '/src/assets/images/event_coop_assembly_1796799331357.jpg',
      isPast: true,
      status: 'published',
    },
  ];

  const reports: ReportDocument[] = [
    {
      id: 'rep_1',
      slug: 'annual-report-2082-83',
      category: 'annual_report',
      fiscalYear: '2082/83',
      title: { en: '14th Annual Progress & Governance Report (FY 2082/83)', np: '१४औं वार्षिक प्रगति तथा सुशासन प्रतिवेदन (आ.व. २०८२/८३)' },
      description: {
        en: 'Comprehensive operational summary covering membership growth, agricultural procurement volume, and social impact.',
        np: 'सदस्य वृद्धि, कृषि उपज संकलन कारोबार र सामाजिक प्रभाव समेटिएको विस्तृत वार्षिक प्रतिवेदन।',
      },
      fileName: 'Paurakhi_Annual_Report_2082_83.pdf',
      fileSize: '2.4 MB',
      visibility: 'public',
      publishedAt: '2026-11-12',
      status: 'published',
      highlights: {
        en: 'Active Members: 1,420 · Total Assets: NPR 184.6M · Share Capital: NPR 32.8M · Dividend: 14.5%',
        np: 'सक्रिय सदस्य: १,४२० · कुल सम्पत्ति: रु. १८.४६ करोड · शेयर पूँजी: रु. ३.२८ करोड · लाभांश: १४.५%',
      },
    },
    {
      id: 'rep_2',
      slug: 'statutory-audit-report-2082-83',
      category: 'audit_report',
      fiscalYear: '2082/83',
      title: { en: 'Independent Statutory Audit Report & Balance Sheet (FY 2082/83)', np: 'स्वतन्त्र वैधानिक लेखापरीक्षण प्रतिवेदन तथा वासलात (आ.व. २०८२/८३)' },
      description: {
        en: 'Unqualified independent audit opinion prepared in compliance with Nepal Cooperative Act 2074 and NFRS standards.',
        np: 'सहकारी ऐन २०७४ र NFRS मापदण्ड बमोजिम तयार गरिएको स्वतन्त्र लेखापरीक्षण प्रतिवेदन।',
      },
      fileName: 'Paurakhi_Audit_Report_2082_83.pdf',
      fileSize: '1.8 MB',
      visibility: 'public',
      publishedAt: '2026-11-10',
      status: 'published',
      highlights: {
        en: 'Net Surplus: NPR 6.42M · Liquidity Ratio: 18.4% · Non-Performing Loan Ratio: 1.35% (PEARLS Compliant)',
        np: 'खुद बचत: रु. ६४.२ लाख · तरलता अनुपात: १८.४% · भाखा नाघेको कर्जा: १.३५%',
      },
    },
    {
      id: 'rep_3',
      slug: 'q1-financial-disclosure-2083-84',
      category: 'financial_disclosure',
      fiscalYear: '2083/84',
      title: { en: 'Q1 Regulatory Financial & Share Capital Disclosure (FY 2083/84)', np: 'प्रथम त्रैमासिक वित्तीय तथा शेयर पूँजी प्रकाशन (आ.व. २०८३/८४)' },
      description: {
        en: 'Quarterly statutory disclosure of member deposits, loan portfolio health, and reserve adequacy.',
        np: 'सदस्य निक्षेप, कर्जा अवस्था र जगेडा कोषको त्रैमासिक नियामक विवरण।',
      },
      fileName: 'Paurakhi_Q1_Disclosure_2083_84.pdf',
      fileSize: '940 KB',
      visibility: 'public',
      publishedAt: '2026-11-25',
      status: 'published',
      highlights: {
        en: 'Deposits: NPR 134.2M · Agricultural Loans: NPR 118.9M · Statutory Reserve: NPR 14.1M',
        np: 'निक्षेप: रु. १३.४२ करोड · कृषि कर्जा: रु. ११.८९ करोड · जगेडा कोष: रु. १.४१ करोड',
      },
    },
    {
      id: 'rep_4',
      slug: 'cooperative-bylaws-privacy-policy-2081',
      category: 'policy_bylaw',
      fiscalYear: '2081/82',
      title: { en: 'Paurakhi Cooperative By-Laws & Member Data Privacy Charter', np: 'पौरखी सहकारी विनियमावली तथा सदस्य गोपनीयता बडापत्र' },
      description: {
        en: 'Governing by-laws aligned with Cooperative Act 2074 and personal data handling safeguards under Privacy Act 2075.',
        np: 'सहकारी ऐन २०७४ र वैयक्तिक गोपनीयता ऐन २०७५ अनुरूपको सहकारी विनियमावली।',
      },
      fileName: 'Paurakhi_Bylaws_and_Privacy_Charter.pdf',
      fileSize: '1.2 MB',
      visibility: 'public',
      publishedAt: '2025-09-04',
      status: 'published',
      highlights: {
        en: 'Covers membership rights, AGM voting, share redemption, and strict KYC document confidentiality.',
        np: 'सदस्य अधिकार, साधारण सभा मताधिकार, शेयर फिर्ता र के.वाई.सी. कागजात गोपनीयता समेटिएको।',
      },
    },
    {
      id: 'rep_5',
      slug: 'annual-program-budget-2083-84',
      category: 'annual_program',
      fiscalYear: '2083/84',
      title: { en: 'Annual Program, Cold-Chain Budget & Agronomic Plan (FY 2083/84)', np: 'वार्षिक कार्यक्रम, शीतभण्डार बजेट तथा कृषि कार्ययोजना (आ.व. २०८३/८४)' },
      description: {
        en: 'Approved AGM budget allocating funds to farmer training, organic certification, and member welfare.',
        np: 'कृषक तालिम, अर्ग्यानिक प्रमाणीकरण र सदस्य कल्याणका लागि साधारण सभाबाट स्वीकृत वार्षिक कार्ययोजना।',
      },
      fileName: 'Paurakhi_Annual_Program_2083_84.pdf',
      fileSize: '1.5 MB',
      visibility: 'members_only',
      publishedAt: '2026-11-15',
      status: 'published',
      highlights: {
        en: 'Members-only detailed budget breakdown and seasonal procurement quota allocation.',
        np: 'सदस्यहरूका लागि मात्र विस्तृत बजेट बाँडफाँट तथा मौसमी संकलन कोटा विवरण।',
      },
    },
  ];

  const gallery: GalleryAlbum[] = [
    {
      id: 'gal_1',
      title: { en: 'Harvest & Terraced Farming Communities', np: 'बाली संकलन तथा पहाडी कृषि समुदाय' },
      description: { en: 'Scenes from our member farms and Khopasi collection center.', np: 'हाम्रा सदस्य कृषकहरूको खेतबारी र खोपासी संकलन केन्द्रका झलकहरू।' },
      date: '2026-11-18',
      coverImage: '/src/assets/images/hero_paurakhi_coop_1796799329585.jpg',
      status: 'published',
      items: [
        { id: 'gi_1', imageUrl: '/src/assets/images/hero_paurakhi_coop_1796799329585.jpg', caption: { en: 'Morning harvest across Panauti terraced slopes', np: 'पनौतीका कान्ला बारीमा बिहानी बाली संकलन' } },
        { id: 'gi_2', imageUrl: '/src/assets/images/about_coop_members_1796799330336.jpg', caption: { en: 'Women producer group ledger & grain grading review', np: 'महिला उत्पादक समूहको लेखा र अन्न ग्रेडिङ समीक्षा' } },
        { id: 'gi_3', imageUrl: '/src/assets/images/event_coop_assembly_1796799331357.jpg', caption: { en: '14th Annual General Meeting & Farmer Seminar', np: '१४औं वार्षिक साधारण सभा तथा कृषक तालिम' } },
      ],
    },
    {
      id: 'gal_2',
      title: { en: 'Certified Himalayan Produce Showcase', np: 'प्रमाणित हिमाली कृषि उपज प्रदर्शनी' },
      description: { en: 'Graded cardamom, ginger, mountain tea, raw honey, and organic vegetables.', np: 'ग्रेडिङ गरिएको अलैंची, अदुवा, पहाडी चिया, मह र अर्ग्यानिक तरकारी।' },
      date: '2026-10-30',
      coverImage: '/src/assets/images/agri_cardamom_ginger_1796799329952.jpg',
      status: 'published',
      items: [
        { id: 'gi_4', imageUrl: '/src/assets/images/agri_cardamom_ginger_1796799329952.jpg', caption: { en: 'Smokeless-dried black cardamom & organic ginger', np: 'धुवाँरहित भट्टीमा सुकाइएको अलैंची र अदुवा' } },
        { id: 'gi_5', imageUrl: '/src/assets/images/agri_tea_honey_1796799330342.jpg', caption: { en: 'Orthodox loose-leaf tea and raw wildflower honey', np: 'अर्थोडक्स चिया र शुद्ध जंगली मह' } },
        { id: 'gi_6', imageUrl: '/src/assets/images/agri_vegetables_grains_1796799330003.jpg', caption: { en: 'Heirloom tomatoes, mustard greens, and mountain Rajma', np: 'अर्ग्यानिक गोलभेडा, रायो साग र पहाडी राजमा' } },
      ],
    },
  ];

  const faqs: FaqItem[] = [
    {
      id: 'faq_1',
      category: { en: 'Membership', np: 'सदस्यता' },
      question: { en: 'Who is eligible to apply for Paurakhi Cooperative membership?', np: 'पौरखी सहकारीको सदस्यताको लागि को योग्य हुन्छ?' },
      answer: {
        en: 'Any Nepali citizen aged 18 or older residing or farming within Kavrepalanchok and our designated service municipalities may apply online or at our Khopasi head office with valid citizenship and minimum share subscription.',
        np: 'काभ्रेपलाञ्चोक र तोकिएको सेवा क्षेत्र भित्र बसोबास वा कृषि पेशा गर्ने १८ वर्ष पूरा भएका नेपाली नागरिकहरूले वैध नागरिकता र न्यूनतम शेयर खरिद गरी आवेदन दिन सक्छन्।',
      },
      order: 1,
      status: 'published',
    },
    {
      id: 'faq_2',
      category: { en: 'Membership', np: 'सदस्यता' },
      question: { en: 'How long does membership approval take after submitting an application?', np: 'आवेदन पेश गरेपछि सदस्यता स्वीकृत हुन कति समय लाग्छ?' },
      answer: {
        en: 'Submitted applications are reviewed by the Member Manager within 3 to 5 working days. Once approved, a unique Member Code (PRK-XXXX) is generated and your Member Portal account is activated immediately.',
        np: 'पेश गरिएका आवेदनहरू सदस्य व्यवस्थापकद्वारा ३ देखि ५ कार्यदिन भित्र समीक्षा गरिन्छ। स्वीकृति पछि अद्वितीय सदस्य कोड (PRK-XXXX) जारी भई सदस्य पोर्टल तुरुन्तै सक्रिय हुन्छ।',
      },
      order: 2,
      status: 'published',
    },
    {
      id: 'faq_3',
      category: { en: 'Agriculture', np: 'कृषि उत्पादन' },
      question: { en: 'Can I buy agricultural products directly through the website cart?', np: 'के म वेबसाइटबाट सिधै अनलाइन भुक्तानी गरी कृषि उत्पादन किन्न सक्छु?' },
      answer: {
        en: 'Our Agricultural Products section is a producer showcase designed for wholesale, institutional, and direct buyer inquiries without e-commerce checkout. Submit an inquiry on any product page and our Agriculture Manager will respond within 24 hours.',
        np: 'हाम्रो कृषि उत्पादन खण्ड थोक तथा संस्थागत खरिद सोधपुछका लागि प्रदर्शनी मात्र हो (अनलाइन कार्ट वा भुक्तानी प्रणाली छैन)। कुनै पनि उत्पादनमा सोधपुछ पठाउनुहोस्, हाम्रो कृषि टोलीले २४ घण्टा भित्र सम्पर्क गर्नेछ।',
      },
      order: 3,
      status: 'published',
    },
    {
      id: 'faq_4',
      category: { en: 'Privacy & Security', np: 'गोपनीयता र सुरक्षा' },
      question: { en: 'Are my citizenship documents visible to the public or other members?', np: 'के मेरो नागरिकता र व्यक्तिगत कागजात अरू सदस्य वा सर्वसाधारणले देख्छन्?' },
      answer: {
        en: 'Never. Under Nepal Privacy Act 2075 and our strict data isolation rules, identity documents are stored privately and accessible only to you in your Member Portal and to authorized membership reviewers.',
        np: 'कदापि होइन। वैयक्तिक गोपनीयता ऐन २०७५ अनुरूप तपाईंको नागरिकता र व्यक्तिगत कागजात पूर्णतः गोप्य रहन्छन् र केवल तपाईं र अधिकृत समीक्षकले मात्र हेर्न सक्छन्।',
      },
      order: 4,
      status: 'published',
    },
  ];

  const contactMessages: ContactMessage[] = [
    {
      id: 'cnt_1',
      fullName: 'Suman Bhattarai',
      email: 'suman.bhattarai@example.com',
      phone: '9841008822',
      subject: 'Wholesale Ginger & Cardamom Partnership',
      message: 'We operate a spice processing unit in Lalitpur and would like to schedule a visit to the Khopasi hub.',
      status: 'unread',
      createdAt: '2026-12-03T10:15:00.000Z',
    },
  ];

  const complaints: ComplaintItem[] = [
    {
      id: 'cmp_1',
      ticketNo: 'TKT-2083-044',
      memberId: 'mem_001',
      memberCode: 'PRK-2081-0142',
      submitterName: 'Sita Maya Gurung',
      phoneOrEmail: 'sita.gurung@paurakhi.coop.np',
      category: 'agriculture',
      subject: 'Cold storage slot confirmation for December ginger batch',
      description: 'Requested 600 kg crate space for Dec 18 intake; please confirm bay number.',
      status: 'in_progress',
      replies: [
        {
          id: 'creply_1',
          senderName: 'Hari Bahadur Rai',
          senderRole: 'Agriculture Manager',
          message: 'Bay B-04 has been reserved for your Dec 18 morning arrival. Please bring your member card.',
          createdAt: '2026-12-05T07:30:00.000Z',
        },
      ],
      createdAt: '2026-12-04T09:00:00.000Z',
      updatedAt: '2026-12-05T07:30:00.000Z',
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'ntf_1',
      memberId: 'all_members',
      title: { en: '14.5% Share Dividend Credited', np: '१४.५% शेयर लाभांश जम्मा गरिएको' },
      message: {
        en: 'FY 2082/83 approved dividends have been posted to active member savings ledgers.',
        np: 'आ.व. २०८२/८३ को स्वीकृत शेयर लाभांश सक्रिय सदस्यहरूको बचत खातामा जम्मा गरिएको छ।',
      },
      readByMemberIds: [],
      createdAt: '2026-11-20T06:00:00.000Z',
    },
    {
      id: 'ntf_2',
      memberId: 'mem_001',
      title: { en: 'Cold Storage Bay B-04 Reserved', np: 'शीतभण्डार कक्ष B-04 आरक्षित' },
      message: {
        en: 'Your 600 kg ginger storage request for December 18 has been confirmed.',
        np: 'तपाईंको डिसेम्बर १८ को ६०० केजी अदुवा भण्डारण अनुरोध स्वीकृत भएको छ।',
      },
      readByMemberIds: [],
      createdAt: '2026-12-05T07:32:00.000Z',
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    {
      id: 'aud_1',
      actorId: 'usr_super',
      actorName: 'Rajendra Prasad Adhikari',
      actorRole: 'Super Admin',
      action: 'PUBLISH_REPORT',
      resourceType: 'report',
      resourceId: 'rep_1',
      summary: 'Published 14th Annual Progress & Governance Report (FY 2082/83) as public disclosure.',
      createdAt: '2026-11-12T10:00:00.000Z',
    },
    {
      id: 'aud_2',
      actorId: 'usr_member_mgr',
      actorName: 'Sunita Tamang',
      actorRole: 'Member Manager',
      action: 'REQUEST_APPLICATION_INFO',
      resourceType: 'membership_application',
      resourceId: 'app_seed_003',
      summary: 'Requested citizenship back scan and ward recommendation for APP-2083-1038 (Dipendra Magar).',
      createdAt: '2026-11-29T09:15:00.000Z',
    },
    {
      id: 'aud_3',
      actorId: 'usr_agri_mgr',
      actorName: 'Hari Bahadur Rai',
      actorRole: 'Agriculture Manager',
      action: 'REPLY_COMPLAINT',
      resourceType: 'complaint',
      resourceId: 'cmp_1',
      summary: 'Confirmed Cold Storage Bay B-04 reservation for member PRK-2081-0142.',
      createdAt: '2026-12-05T07:30:00.000Z',
    },
  ];

  const settings: WebsiteSettings = {
    cooperativeName: {
      en: 'Paurakhi Multipurpose Cooperative Ltd.',
      np: 'पौरखी बहुउद्देश्यीय सहकारी संस्था लि.',
    },
    tagline: {
      en: 'Member-Owned Cooperative Finance & Sustainable Himalayan Agriculture',
      np: 'सदस्य-स्वामित्वमा आधारित सहकारी वित्त र दिगो हिमाली कृषि',
    },
    registrationNumber: 'Coop Reg. No. 1482/068/069 (Kavrepalanchok)',
    establishedYearBs: '2068 BS (2012 AD)',
    address: {
      en: 'Khopasi Chowk, Panauti Municipality-6, Kavrepalanchok, Bagmati Province, Nepal',
      np: 'खोपासी चोक, पनौती नगरपालिका-६, काभ्रेपलाञ्चोक, बागमती प्रदेश, नेपाल',
    },
    phone: '+977-11-440281 / +977-9851100101',
    email: 'info@paurakhi.coop.np',
    officeHours: {
      en: 'Sunday – Friday · 10:00 AM – 5:00 PM NPT (Closed Saturdays)',
      np: 'आइतबार – शुक्रबार · बिहान १०:०० – बेलुका ५:०० बजे (शनिबार बन्द)',
    },
    mapCoordinates: {
      lat: 27.5812,
      lng: 85.5378,
      placeLabel: { en: 'Paurakhi Cooperative Head Office, Khopasi', np: 'पौरखी सहकारी मुख्य कार्यालय, खोपासी' },
    },
    stats: {
      totalActiveMembers: 1420,
      shareCapitalMillionsNpr: 32.8,
      producerGroupsCount: 48,
      yearsOfService: 14,
    },
    socialLinks: {
      facebook: 'https://facebook.com/paurakhicoop',
      youtube: 'https://youtube.com/@paurakhicoop',
      website: 'https://paurakhi.coop.np/',
    },
  };

  return {
    settings,
    roles: ROLES_SEED,
    users,
    sessions: [],
    membershipTypes,
    members,
    memberDocuments,
    profileChangeRequests,
    membershipApplications,
    boardMembers,
    services,
    productCategories,
    products,
    productInquiries,
    news,
    notices,
    events,
    reports,
    gallery,
    faqs,
    contactMessages,
    complaints,
    notifications,
    auditLogs,
    memberSequence: 190,
    applicationSequence: 1042,
  };
}
