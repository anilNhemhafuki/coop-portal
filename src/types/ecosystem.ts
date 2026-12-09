export type Language = 'en' | 'np';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface BilingualText {
  en: string;
  np: string;
}

export type RoleName =
  | 'Super Admin'
  | 'Administrator'
  | 'Content Manager'
  | 'Document Manager'
  | 'Member Manager'
  | 'Agriculture Manager'
  | 'Reviewer'
  | 'Member';

export type PermissionKey =
  | 'dashboard.view'
  | 'cms.manage'
  | 'news.manage'
  | 'notices.manage'
  | 'events.manage'
  | 'services.manage'
  | 'board.manage'
  | 'documents.manage'
  | 'reports.manage'
  | 'products.manage'
  | 'members.manage'
  | 'applications.review'
  | 'applications.approve'
  | 'users.manage'
  | 'roles.manage'
  | 'settings.manage'
  | 'audit.view'
  | 'complaints.manage'
  | 'contact.manage';

export type ContentStatus = 'draft' | 'pending_review' | 'published' | 'archived';

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'needs_information'
  | 'approved'
  | 'rejected'
  | 'withdrawn';

export type MemberStatus = 'pending' | 'active' | 'inactive' | 'suspended' | 'terminated';

export type DocumentVisibility = 'public' | 'members_only' | 'internal';

export interface RoleDefinition {
  id: string;
  name: RoleName;
  description: BilingualText;
  permissions: PermissionKey[];
}

export interface UserAccount {
  id: string;
  email: string;
  fullName: BilingualText;
  phone: string;
  passwordHash: string;
  passwordSalt: string;
  role: RoleName;
  status: 'active' | 'inactive';
  memberId: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface PublicUser {
  id: string;
  email: string;
  fullName: BilingualText;
  phone: string;
  role: RoleName;
  permissions: PermissionKey[];
  status: 'active' | 'inactive';
  memberId: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface MembershipType {
  id: string;
  code: string;
  name: BilingualText;
  description: BilingualText;
  minimumShares: number;
  sharePriceNpr: number;
  entryFeeNpr: number;
}

export interface MemberRecord {
  id: string;
  memberCode: string;
  userId: string;
  membershipTypeId: string;
  fullName: BilingualText;
  gender: 'female' | 'male' | 'other';
  dateOfBirth: string;
  citizenshipNo: string;
  phone: string;
  email: string;
  occupation: BilingualText;
  permanentAddress: {
    province: BilingualText;
    district: BilingualText;
    municipality: BilingualText;
    ward: number;
    tole: BilingualText;
  };
  shareUnits: number;
  shareCapitalNpr: number;
  savingsBalanceNpr: number;
  status: MemberStatus;
  joinedDate: string;
  applicationId: string | null;
}

export interface MemberDocument {
  id: string;
  memberId: string;
  title: BilingualText;
  docType: 'citizenship' | 'photo' | 'recommendation' | 'share_certificate' | 'other';
  fileName: string;
  uploadedAt: string;
  verified: boolean;
  visibility: 'private';
}

export interface ProfileChangeRequest {
  id: string;
  memberId: string;
  memberCode: string;
  memberName: BilingualText;
  field: 'address' | 'phone' | 'citizenship' | 'occupation';
  requestedValue: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface ApplicationDocumentItem {
  id: string;
  docType: 'citizenship_front' | 'citizenship_back' | 'passport_photo' | 'ward_recommendation';
  fileName: string;
  fileSizeKb: number;
  uploadedAt: string;
}

export interface ApplicationReviewEntry {
  id: string;
  action: 'submitted' | 'under_review' | 'needs_information' | 'resubmitted' | 'approved' | 'rejected' | 'withdrawn';
  reviewerName: string;
  reviewerRole: string;
  note: string;
  createdAt: string;
}

export interface MembershipApplication {
  id: string;
  trackingCode: string;
  membershipTypeId: string;
  applicantName: BilingualText;
  gender: 'female' | 'male' | 'other';
  dateOfBirth: string;
  citizenshipNo: string;
  phone: string;
  email: string;
  occupation: BilingualText;
  province: BilingualText;
  district: BilingualText;
  municipality: BilingualText;
  ward: number;
  tole: BilingualText;
  initialSharesRequested: number;
  consentAccepted: boolean;
  status: ApplicationStatus;
  documents: ApplicationDocumentItem[];
  reviewHistory: ApplicationReviewEntry[];
  assignedMemberCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BoardMember {
  id: string;
  group: 'board' | 'management' | 'committee';
  committeeName?: BilingualText;
  name: BilingualText;
  roleTitle: BilingualText;
  tenure: string;
  bio: BilingualText;
  order: number;
}

export interface CooperativeService {
  id: string;
  slug: string;
  category: 'savings' | 'credit' | 'agriculture' | 'welfare';
  title: BilingualText;
  summary: BilingualText;
  details: BilingualText;
  interestOrTerm: BilingualText;
  eligibility: BilingualText;
  status: ContentStatus;
  featured: boolean;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: BilingualText;
  description: BilingualText;
}

export interface AgriculturalProduct {
  id: string;
  slug: string;
  categoryId: string;
  name: BilingualText;
  summary: BilingualText;
  description: BilingualText;
  imageUrl: string;
  availabilityStatus: 'in_season' | 'limited_stock' | 'harvesting_soon' | 'out_of_season';
  unitLabel: BilingualText;
  indicativeRange: BilingualText;
  producerGroup: BilingualText;
  originLocation: BilingualText;
  harvestWindow: BilingualText;
  organicCertified: boolean;
  status: ContentStatus;
}

export interface ProductInquiry {
  id: string;
  productId: string;
  productName: BilingualText;
  inquirerName: string;
  organization: string;
  phone: string;
  email: string;
  quantityNote: string;
  message: string;
  status: 'new' | 'responded' | 'closed';
  createdAt: string;
}

export interface NewsItem {
  id: string;
  slug: string;
  category: BilingualText;
  title: BilingualText;
  excerpt: BilingualText;
  body: BilingualText;
  imageUrl: string;
  publishedAt: string;
  featured: boolean;
  status: ContentStatus;
  authorName: string;
}

export interface NoticeItem {
  id: string;
  slug: string;
  noticeNo: string;
  category: BilingualText;
  title: BilingualText;
  summary: BilingualText;
  body: BilingualText;
  publishedAt: string;
  deadlineAt?: string;
  urgent: boolean;
  status: ContentStatus;
}

export interface EventItem {
  id: string;
  slug: string;
  title: BilingualText;
  summary: BilingualText;
  description: BilingualText;
  eventDate: string;
  timeRange: string;
  location: BilingualText;
  imageUrl: string;
  isPast: boolean;
  status: ContentStatus;
}

export interface ReportDocument {
  id: string;
  slug: string;
  category: 'annual_report' | 'audit_report' | 'financial_disclosure' | 'annual_program' | 'policy_bylaw' | 'agm_notice' | 'member_form';
  fiscalYear: string;
  title: BilingualText;
  description: BilingualText;
  fileName: string;
  fileSize: string;
  visibility: DocumentVisibility;
  publishedAt: string;
  status: ContentStatus;
  highlights: BilingualText;
}

export interface GalleryAlbum {
  id: string;
  title: BilingualText;
  description: BilingualText;
  date: string;
  coverImage: string;
  items: {
    id: string;
    imageUrl: string;
    caption: BilingualText;
  }[];
  status: ContentStatus;
}

export interface FaqItem {
  id: string;
  category: BilingualText;
  question: BilingualText;
  answer: BilingualText;
  order: number;
  status: ContentStatus;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'replied' | 'archived';
  createdAt: string;
}

export interface ComplaintReply {
  id: string;
  senderName: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

export interface ComplaintItem {
  id: string;
  ticketNo: string;
  memberId: string | null;
  memberCode: string | null;
  submitterName: string;
  phoneOrEmail: string;
  category: 'service' | 'account' | 'agriculture' | 'governance' | 'feedback';
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  replies: ComplaintReply[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  memberId: string | 'all_members';
  title: BilingualText;
  message: BilingualText;
  readByMemberIds: string[];
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
  createdAt: string;
}

export interface WebsiteSettings {
  cooperativeName: BilingualText;
  tagline: BilingualText;
  registrationNumber: string;
  establishedYearBs: string;
  address: BilingualText;
  phone: string;
  email: string;
  officeHours: BilingualText;
  mapCoordinates: {
    lat: number;
    lng: number;
    placeLabel: BilingualText;
  };
  stats: {
    totalActiveMembers: number;
    shareCapitalMillionsNpr: number;
    producerGroupsCount: number;
    yearsOfService: number;
  };
  socialLinks: {
    facebook: string;
    youtube: string;
    website: string;
  };
}

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string>;
}
