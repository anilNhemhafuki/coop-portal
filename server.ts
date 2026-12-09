import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { store } from './src/server/store.ts';
import { hashPassword, verifyPassword } from './src/server/seed.ts';
import type {
  AgriculturalProduct,
  ApplicationDocumentItem,
  BilingualText,
  BoardMember,
  CooperativeService,
  EventItem,
  FaqItem,
  GalleryAlbum,
  MemberRecord,
  MembershipApplication,
  NewsItem,
  NoticeItem,
  PermissionKey,
  ProductCategory,
  PublicUser,
  ReportDocument,
  RoleName,
} from './src/types/ecosystem.ts';

interface AuthenticatedRequest extends Request {
  authUser?: PublicUser;
  authToken?: string;
}

const app = express();
app.use(express.json({ limit: '5mb' }));

function ok<T>(res: Response, data: T, message = 'Data retrieved successfully', status = 200, meta?: Record<string, unknown>) {
  return res.status(status).json({
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  });
}

function fail(res: Response, status: number, message: string, errors?: Record<string, string>) {
  return res.status(status).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${crypto.randomBytes(3).toString('hex')}`
  );
}

function bi(val: unknown, fallback = ''): BilingualText {
  if (val && typeof val === 'object' && 'en' in val && 'np' in val) {
    const obj = val as { en?: unknown; np?: unknown };
    return {
      en: String(obj.en ?? fallback).trim(),
      np: String(obj.np ?? obj.en ?? fallback).trim(),
    };
  }
  const str = String(val ?? fallback).trim();
  return { en: str, np: str };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  return /^[0-9+\-\s()]{7,18}$/.test(phone);
}

// Authentication middleware
function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return fail(res, 401, 'Authentication required. Please sign in.');
  }
  const token = header.slice('Bearer '.length).trim();
  const state = store.getState();
  const session = state.sessions.find((s) => s.token === token && new Date(s.expiresAt).getTime() > Date.now());
  if (!session) {
    return fail(res, 401, 'Session expired or invalid. Please sign in again.');
  }
  const user = state.users.find((u) => u.id === session.userId && u.status === 'active');
  if (!user) {
    return fail(res, 401, 'Account is inactive or unavailable.');
  }
  req.authUser = store.toPublicUser(user);
  req.authToken = token;
  return next();
}

function requirePermission(...required: PermissionKey[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return fail(res, 401, 'Authentication required.');
    }
    if (req.authUser.role === 'Super Admin') {
      return next();
    }
    if (req.authUser.role === 'Member') {
      return fail(res, 403, 'Forbidden: Member accounts cannot access administrative APIs.');
    }
    const allowed = required.some((perm) => req.authUser!.permissions.includes(perm));
    if (!allowed) {
      return fail(res, 403, `Forbidden: Missing required permission (${required.join(' or ')}).`);
    }
    return next();
  };
}

function requireMemberAccess(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.authUser) {
    return fail(res, 401, 'Authentication required.');
  }
  if (!req.authUser.memberId) {
    return fail(res, 403, 'No active cooperative member profile is linked to this account.');
  }
  return next();
}

// ==========================================
// SEO & INFRASTRUCTURE ROUTES
// ==========================================
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    ['User-agent: *', 'Allow: /', 'Disallow: /api/v1/admin/', 'Disallow: /api/v1/member/', 'Sitemap: https://www.paurakhi.coop.np/sitemap.xml'].join('\n')
  );
});

app.get('/sitemap.xml', (_req, res) => {
  const baseUrl = 'https://www.paurakhi.coop.np';
  const staticPaths = ['/', '/about', '/services', '/products', '/updates', '/reports', '/apply', '/contact', '/privacy'];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...staticPaths.map((p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
    '</urlset>',
  ].join('\n');
  res.type('application/xml').send(xml);
});

// ==========================================
// AUTHENTICATION ENDPOINTS (/api/v1/auth/*)
// ==========================================
app.post('/api/v1/auth/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) {
    return fail(res, 422, 'Email and password are required.', {
      ...(email ? {} : { email: 'Email is required.' }),
      ...(password ? {} : { password: 'Password is required.' }),
    });
  }

  const state = store.getState();
  const user = state.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
    return fail(res, 401, 'Invalid email or password.');
  }
  if (user.status !== 'active') {
    return fail(res, 403, 'Account is currently inactive. Contact cooperative administration.');
  }

  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const payload = store.withTransaction((draft) => {
    const target = draft.users.find((u) => u.id === user.id)!;
    target.lastLoginAt = now.toISOString();
    draft.sessions = draft.sessions.filter((s) => new Date(s.expiresAt).getTime() > Date.now());
    draft.sessions.push({
      token,
      userId: user.id,
      createdAt: now.toISOString(),
      expiresAt,
    });
    const publicUser = store.toPublicUser(target);
    const member = target.memberId ? draft.members.find((m) => m.id === target.memberId) ?? null : null;
    return { token, user: publicUser, member };
  });

  return ok(res, payload, 'Signed in successfully.');
});

app.post('/api/v1/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
  store.withTransaction((draft) => {
    draft.sessions = draft.sessions.filter((s) => s.token !== req.authToken);
  });
  return ok(res, null, 'Signed out successfully.');
});

app.get('/api/v1/auth/user', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = store.getState();
  const member = req.authUser?.memberId ? state.members.find((m) => m.id === req.authUser!.memberId) ?? null : null;
  return ok(res, { user: req.authUser, member }, 'Authenticated user retrieved.');
});

app.post('/api/v1/auth/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
  const currentPassword = String(req.body?.currentPassword ?? '');
  const newPassword = String(req.body?.newPassword ?? '');
  if (!currentPassword || newPassword.length < 8) {
    return fail(res, 422, 'New password must be at least 8 characters.');
  }
  const state = store.getState();
  const user = state.users.find((u) => u.id === req.authUser!.id);
  if (!user || !verifyPassword(currentPassword, user.passwordHash, user.passwordSalt)) {
    return fail(res, 400, 'Current password is incorrect.');
  }
  const { hash, salt } = hashPassword(newPassword);
  store.withTransaction((draft) => {
    const target = draft.users.find((u) => u.id === user.id)!;
    target.passwordHash = hash;
    target.passwordSalt = salt;
    // Revoke other active sessions for security
    draft.sessions = draft.sessions.filter((s) => s.userId !== user.id || s.token === req.authToken);
  });
  return ok(res, null, 'Password updated successfully.');
});

// ==========================================
// PUBLIC ENDPOINTS (/api/v1/public/*)
// ==========================================
app.get('/api/v1/public/settings', (_req, res) => {
  return ok(res, store.getState().settings);
});

app.get('/api/v1/public/homepage', (_req, res) => {
  const s = store.getState();
  return ok(res, {
    settings: s.settings,
    membershipTypes: s.membershipTypes,
    services: s.services.filter((i) => i.status === 'published'),
    productCategories: s.productCategories,
    products: s.products.filter((i) => i.status === 'published'),
    news: s.news.filter((i) => i.status === 'published'),
    notices: s.notices.filter((i) => i.status === 'published'),
    events: s.events.filter((i) => i.status === 'published'),
    reports: s.reports.filter((i) => i.status === 'published' && i.visibility === 'public'),
    boardMembers: s.boardMembers,
    gallery: s.gallery.filter((i) => i.status === 'published'),
    faqs: s.faqs.filter((i) => i.status === 'published').sort((a, b) => a.order - b.order),
  });
});

app.get('/api/v1/public/board-members', (_req, res) => {
  return ok(res, store.getState().boardMembers);
});

app.get('/api/v1/public/services', (_req, res) => {
  return ok(res, store.getState().services.filter((i) => i.status === 'published'));
});

app.get('/api/v1/public/products', (_req, res) => {
  const s = store.getState();
  return ok(res, {
    categories: s.productCategories,
    products: s.products.filter((i) => i.status === 'published'),
  });
});

app.get('/api/v1/public/products/:slug', (req, res) => {
  const item = store.getState().products.find((p) => p.slug === req.params.slug && p.status === 'published');
  if (!item) return fail(res, 404, 'Product not found.');
  return ok(res, item);
});

app.get('/api/v1/public/news', (_req, res) => {
  return ok(res, store.getState().news.filter((i) => i.status === 'published'));
});

app.get('/api/v1/public/notices', (_req, res) => {
  return ok(res, store.getState().notices.filter((i) => i.status === 'published'));
});

app.get('/api/v1/public/events', (_req, res) => {
  return ok(res, store.getState().events.filter((i) => i.status === 'published'));
});

app.get('/api/v1/public/reports', (_req, res) => {
  // Strictly enforce document visibility permissions on public routes
  return ok(res, store.getState().reports.filter((i) => i.status === 'published' && i.visibility === 'public'));
});

app.get('/api/v1/public/gallery', (_req, res) => {
  return ok(res, store.getState().gallery.filter((i) => i.status === 'published'));
});

app.get('/api/v1/public/faqs', (_req, res) => {
  return ok(res, store.getState().faqs.filter((i) => i.status === 'published').sort((a, b) => a.order - b.order));
});

app.post('/api/v1/public/contact', (req, res) => {
  const fullName = String(req.body?.fullName ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const phone = String(req.body?.phone ?? '').trim();
  const subject = String(req.body?.subject ?? '').trim();
  const message = String(req.body?.message ?? '').trim();

  const errors: Record<string, string> = {};
  if (!fullName) errors.fullName = 'Full name is required.';
  if (!isValidEmail(email)) errors.email = 'Valid email address is required.';
  if (!isValidPhone(phone)) errors.phone = 'Valid phone number is required.';
  if (!subject) errors.subject = 'Subject is required.';
  if (message.length < 10) errors.message = 'Please enter at least 10 characters.';
  if (Object.keys(errors).length > 0) return fail(res, 422, 'Validation failed.', errors);

  const created = store.withTransaction((draft) => {
    const entry = {
      id: `cnt_${crypto.randomBytes(5).toString('hex')}`,
      fullName,
      email,
      phone,
      subject,
      message,
      status: 'unread' as const,
      createdAt: new Date().toISOString(),
    };
    draft.contactMessages.unshift(entry);
    return entry;
  });

  return ok(res, created, 'Thank you. Your inquiry has been received.', 201);
});

app.post('/api/v1/public/product-inquiries', (req, res) => {
  const productId = String(req.body?.productId ?? '').trim();
  const inquirerName = String(req.body?.inquirerName ?? '').trim();
  const organization = String(req.body?.organization ?? '').trim();
  const phone = String(req.body?.phone ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const quantityNote = String(req.body?.quantityNote ?? '').trim();
  const message = String(req.body?.message ?? '').trim();

  const product = store.getState().products.find((p) => p.id === productId && p.status === 'published');
  if (!product) return fail(res, 404, 'Agricultural product not found.');

  const errors: Record<string, string> = {};
  if (!inquirerName) errors.inquirerName = 'Your name is required.';
  if (!isValidPhone(phone)) errors.phone = 'Valid contact phone is required.';
  if (!isValidEmail(email)) errors.email = 'Valid email address is required.';
  if (!quantityNote) errors.quantityNote = 'Estimated quantity or requirement is required.';
  if (Object.keys(errors).length > 0) return fail(res, 422, 'Validation failed.', errors);

  const inquiry = store.withTransaction((draft) => {
    const entry = {
      id: `inq_${crypto.randomBytes(5).toString('hex')}`,
      productId: product.id,
      productName: product.name,
      inquirerName,
      organization: organization || 'Individual / Buyer',
      phone,
      email,
      quantityNote,
      message,
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };
    draft.productInquiries.unshift(entry);
    return entry;
  });

  return ok(res, inquiry, 'Product inquiry submitted to our Agriculture team.', 201);
});

// ==========================================
// MEMBERSHIP APPLICATION ENDPOINTS (/api/v1/membership/*)
// ==========================================
app.post('/api/v1/membership/applications', (req, res) => {
  const body = req.body ?? {};
  const mode = body.mode === 'draft' ? 'draft' : 'submitted';
  const applicantName = bi(body.applicantName);
  const email = String(body.email ?? '').trim().toLowerCase();
  const phone = String(body.phone ?? '').trim();
  const citizenshipNo = String(body.citizenshipNo ?? '').trim();
  const dateOfBirth = String(body.dateOfBirth ?? '').trim();
  const membershipTypeId = String(body.membershipTypeId ?? 'mtype_ordinary');
  const initialSharesRequested = Number(body.initialSharesRequested ?? 10);
  const consentAccepted = Boolean(body.consentAccepted);

  const errors: Record<string, string> = {};
  if (!applicantName.en) errors.applicantName = 'Full name is required.';
  if (!isValidEmail(email)) errors.email = 'Valid email is required.';
  if (!isValidPhone(phone)) errors.phone = 'Valid phone number is required.';
  if (mode === 'submitted') {
    if (!citizenshipNo) errors.citizenshipNo = 'Citizenship number is required.';
    if (!dateOfBirth) errors.dateOfBirth = 'Date of birth is required.';
    if (!consentAccepted) errors.consentAccepted = 'You must accept the privacy & by-laws consent.';
  }
  if (Object.keys(errors).length > 0) return fail(res, 422, 'Please fix the highlighted fields.', errors);

  const created = store.withTransaction((draft) => {
    draft.applicationSequence += 1;
    const trackingCode = `APP-2083-${draft.applicationSequence}`;
    const now = new Date().toISOString();
    const docsInput = Array.isArray(body.documents) ? body.documents : [];
    const documents: ApplicationDocumentItem[] = docsInput.map((d: { docType?: string; fileName?: string; fileSizeKb?: number }) => ({
      id: `adoc_${crypto.randomBytes(4).toString('hex')}`,
      docType: (d.docType as ApplicationDocumentItem['docType']) || 'citizenship_front',
      fileName: String(d.fileName || 'document.pdf'),
      fileSizeKb: Number(d.fileSizeKb || 240),
      uploadedAt: now,
    }));

    const appRecord: MembershipApplication = {
      id: `app_${crypto.randomBytes(6).toString('hex')}`,
      trackingCode,
      membershipTypeId,
      applicantName,
      gender: body.gender === 'male' || body.gender === 'other' ? body.gender : 'female',
      dateOfBirth,
      citizenshipNo,
      phone,
      email,
      occupation: bi(body.occupation, 'Farmer / Producer'),
      province: bi(body.province, 'Bagmati Province'),
      district: bi(body.district, 'Kavrepalanchok'),
      municipality: bi(body.municipality, 'Panauti Municipality'),
      ward: Number(body.ward || 1),
      tole: bi(body.tole, 'Ward Center'),
      initialSharesRequested: Number.isFinite(initialSharesRequested) && initialSharesRequested >= 10 ? initialSharesRequested : 10,
      consentAccepted,
      status: mode,
      documents,
      reviewHistory: [
        {
          id: `rev_${crypto.randomBytes(4).toString('hex')}`,
          action: mode === 'draft' ? 'submitted' : 'submitted',
          reviewerName: applicantName.en,
          reviewerRole: 'Applicant',
          note: mode === 'draft' ? 'Saved application draft.' : 'Application submitted for cooperative review.',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    draft.membershipApplications.unshift(appRecord);
    return appRecord;
  });

  return ok(res, created, mode === 'draft' ? 'Application draft saved.' : 'Membership application submitted.', 201);
});

app.get('/api/v1/membership/applications/track/:trackingCode', (req, res) => {
  const code = String(req.params.trackingCode ?? '').trim().toUpperCase();
  const found = store.getState().membershipApplications.find((a) => a.trackingCode.toUpperCase() === code);
  if (!found) {
    return fail(res, 404, 'No membership application found with that tracking code.');
  }
  // Return safe tracking projection without exposing raw internal identity files publicly
  return ok(res, {
    id: found.id,
    trackingCode: found.trackingCode,
    applicantName: found.applicantName,
    membershipTypeId: found.membershipTypeId,
    status: found.status,
    assignedMemberCode: found.assignedMemberCode,
    reviewHistory: found.reviewHistory,
    documentsCount: found.documents.length,
    updatedAt: found.updatedAt,
    createdAt: found.createdAt,
  });
});

app.put('/api/v1/membership/applications/:id', (req, res) => {
  const { id } = req.params;
  const note = String(req.body?.applicantNote ?? 'Updated information & supporting documents provided.');
  const updated = store.withTransaction((draft) => {
    const appItem = draft.membershipApplications.find((a) => a.id === id);
    if (!appItem) return null;
    if (appItem.status !== 'draft' && appItem.status !== 'needs_information') {
      throw new Error('INVALID_STATE');
    }
    const now = new Date().toISOString();
    if (req.body?.applicantName) appItem.applicantName = bi(req.body.applicantName);
    if (req.body?.phone) appItem.phone = String(req.body.phone);
    if (req.body?.citizenshipNo) appItem.citizenshipNo = String(req.body.citizenshipNo);
    if (Array.isArray(req.body?.newDocuments)) {
      for (const d of req.body.newDocuments) {
        appItem.documents.push({
          id: `adoc_${crypto.randomBytes(4).toString('hex')}`,
          docType: d.docType || 'ward_recommendation',
          fileName: String(d.fileName || 'supplemental_doc.pdf'),
          fileSizeKb: Number(d.fileSizeKb || 210),
          uploadedAt: now,
        });
      }
    }
    appItem.status = 'submitted';
    appItem.updatedAt = now;
    appItem.reviewHistory.push({
      id: `rev_${crypto.randomBytes(4).toString('hex')}`,
      action: 'resubmitted',
      reviewerName: appItem.applicantName.en,
      reviewerRole: 'Applicant',
      note,
      createdAt: now,
    });
    return appItem;
  });

  if (!updated) return fail(res, 404, 'Application not found.');
  return ok(res, updated, 'Application updated and resubmitted for review.');
});

app.post('/api/v1/membership/applications/:id/withdraw', (req, res) => {
  const { id } = req.params;
  const result = store.withTransaction((draft) => {
    const appItem = draft.membershipApplications.find((a) => a.id === id);
    if (!appItem) return null;
    if (appItem.status === 'approved' || appItem.status === 'rejected') {
      throw new Error('CANNOT_WITHDRAW');
    }
    const now = new Date().toISOString();
    appItem.status = 'withdrawn';
    appItem.updatedAt = now;
    appItem.reviewHistory.push({
      id: `rev_${crypto.randomBytes(4).toString('hex')}`,
      action: 'withdrawn',
      reviewerName: appItem.applicantName.en,
      reviewerRole: 'Applicant',
      note: 'Application withdrawn by applicant.',
      createdAt: now,
    });
    return appItem;
  });
  if (!result) return fail(res, 404, 'Application not found.');
  return ok(res, result, 'Application withdrawn.');
});

// ==========================================
// MEMBER PORTAL ENDPOINTS (/api/v1/member/*)
// Strict isolation: only own member record!
// ==========================================
app.get('/api/v1/member/dashboard', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const s = store.getState();
  const member = s.members.find((m) => m.id === req.authUser!.memberId);
  if (!member) return fail(res, 404, 'Member record not found.');

  const myNotifications = s.notifications.filter((n) => n.memberId === 'all_members' || n.memberId === member.id);
  const unreadCount = myNotifications.filter((n) => !n.readByMemberIds.includes(member.id)).length;
  const myComplaints = s.complaints.filter((c) => c.memberId === member.id);
  const myApplication = member.applicationId ? s.membershipApplications.find((a) => a.id === member.applicationId) ?? null : null;

  return ok(res, {
    member,
    membershipType: s.membershipTypes.find((t) => t.id === member.membershipTypeId) ?? null,
    applicationStatus: myApplication ? myApplication.status : 'approved',
    unreadNotificationsCount: unreadCount,
    recentNotices: s.notices.filter((n) => n.status === 'published').slice(0, 4),
    upcomingEvents: s.events.filter((e) => e.status === 'published' && !e.isPast).slice(0, 4),
    complaintsSummary: {
      total: myComplaints.length,
      open: myComplaints.filter((c) => c.status === 'open' || c.status === 'in_progress').length,
    },
  });
});

app.get('/api/v1/member/profile', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const s = store.getState();
  const member = s.members.find((m) => m.id === req.authUser!.memberId);
  if (!member) return fail(res, 404, 'Member profile not found.');
  const changeRequests = s.profileChangeRequests.filter((r) => r.memberId === member.id);
  return ok(res, { member, changeRequests });
});

app.put('/api/v1/member/profile', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const phone = String(req.body?.phone ?? '').trim();
  if (phone && !isValidPhone(phone)) {
    return fail(res, 422, 'Please provide a valid phone number.');
  }
  const updated = store.withTransaction((draft) => {
    const member = draft.members.find((m) => m.id === req.authUser!.memberId);
    const user = draft.users.find((u) => u.id === req.authUser!.id);
    if (!member || !user) return null;
    if (phone) {
      member.phone = phone;
      user.phone = phone;
    }
    if (req.body?.occupation) {
      member.occupation = bi(req.body.occupation);
    }
    return member;
  });
  return ok(res, updated, 'Contact information updated.');
});

app.post('/api/v1/member/profile-change-requests', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const field = req.body?.field;
  const requestedValue = String(req.body?.requestedValue ?? '').trim();
  const reason = String(req.body?.reason ?? '').trim();
  if (!['address', 'phone', 'citizenship', 'occupation'].includes(field) || !requestedValue || !reason) {
    return fail(res, 422, 'Field, requested value, and reason are required.');
  }
  const created = store.withTransaction((draft) => {
    const member = draft.members.find((m) => m.id === req.authUser!.memberId)!;
    const item = {
      id: `pcr_${crypto.randomBytes(5).toString('hex')}`,
      memberId: member.id,
      memberCode: member.memberCode,
      memberName: member.fullName,
      field,
      requestedValue,
      reason,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    };
    draft.profileChangeRequests.unshift(item);
    return item;
  });
  return ok(res, created, 'Profile update request submitted for administrator approval.', 201);
});

app.get('/api/v1/member/documents', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const s = store.getState();
  const myDocs = s.memberDocuments.filter((d) => d.memberId === req.authUser!.memberId);
  const memberCirculars = s.reports.filter(
    (r) => r.status === 'published' && (r.visibility === 'public' || r.visibility === 'members_only')
  );
  return ok(res, { personalDocuments: myDocs, cooperativeDocuments: memberCirculars });
});

app.post('/api/v1/member/documents', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  const fileName = String(req.body?.fileName ?? '').trim();
  const docType = req.body?.docType ?? 'other';
  if (!title.en || !fileName) {
    return fail(res, 422, 'Document title and file name are required.');
  }
  const docItem = store.withTransaction((draft) => {
    const created = {
      id: `mdoc_${crypto.randomBytes(5).toString('hex')}`,
      memberId: req.authUser!.memberId!,
      title,
      docType,
      fileName,
      uploadedAt: new Date().toISOString(),
      verified: false,
      visibility: 'private' as const,
    };
    draft.memberDocuments.unshift(created);
    return created;
  });
  return ok(res, docItem, 'Private document uploaded securely.', 201);
});

app.get('/api/v1/member/notifications', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const s = store.getState();
  const memberId = req.authUser!.memberId!;
  const items = s.notifications
    .filter((n) => n.memberId === 'all_members' || n.memberId === memberId)
    .map((n) => ({
      ...n,
      read: n.readByMemberIds.includes(memberId),
    }));
  return ok(res, items);
});

app.patch('/api/v1/member/notifications/:id/read', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const memberId = req.authUser!.memberId!;
  const updated = store.withTransaction((draft) => {
    const n = draft.notifications.find((item) => item.id === req.params.id);
    if (!n) return null;
    if (n.memberId !== 'all_members' && n.memberId !== memberId) {
      throw new Error('FORBIDDEN');
    }
    if (!n.readByMemberIds.includes(memberId)) {
      n.readByMemberIds.push(memberId);
    }
    return n;
  });
  if (!updated) return fail(res, 404, 'Notification not found.');
  return ok(res, updated, 'Notification marked as read.');
});

app.get('/api/v1/member/complaints', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const memberId = req.authUser!.memberId!;
  return ok(res, store.getState().complaints.filter((c) => c.memberId === memberId));
});

app.post('/api/v1/member/complaints', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const subject = String(req.body?.subject ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  const category = req.body?.category ?? 'feedback';
  if (!subject || description.length < 10) {
    return fail(res, 422, 'Subject and detailed description (min 10 chars) are required.');
  }
  const created = store.withTransaction((draft) => {
    const member = draft.members.find((m) => m.id === req.authUser!.memberId)!;
    const now = new Date().toISOString();
    const item = {
      id: `cmp_${crypto.randomBytes(5).toString('hex')}`,
      ticketNo: `TKT-2083-${Math.floor(100 + Math.random() * 899)}`,
      memberId: member.id,
      memberCode: member.memberCode,
      submitterName: member.fullName.en,
      phoneOrEmail: member.email,
      category,
      subject,
      description,
      status: 'open' as const,
      replies: [],
      createdAt: now,
      updatedAt: now,
    };
    draft.complaints.unshift(item);
    return item;
  });
  return ok(res, created, 'Complaint / feedback ticket submitted.', 201);
});

app.post('/api/v1/member/complaints/:id/replies', requireAuth, requireMemberAccess, (req: AuthenticatedRequest, res) => {
  const message = String(req.body?.message ?? '').trim();
  if (!message) return fail(res, 422, 'Reply message cannot be empty.');
  try {
    const updated = store.withTransaction((draft) => {
      const ticket = draft.complaints.find((c) => c.id === req.params.id);
      if (!ticket) return null;
      if (ticket.memberId !== req.authUser!.memberId) throw new Error('FORBIDDEN');
      const now = new Date().toISOString();
      ticket.replies.push({
        id: `creply_${crypto.randomBytes(4).toString('hex')}`,
        senderName: req.authUser!.fullName.en,
        senderRole: 'Member',
        message,
        createdAt: now,
      });
      ticket.updatedAt = now;
      return ticket;
    });
    if (!updated) return fail(res, 404, 'Ticket not found.');
    return ok(res, updated, 'Reply added.');
  } catch (err) {
    if ((err as Error).message === 'FORBIDDEN') return fail(res, 403, 'Forbidden.');
    throw err;
  }
});

// ==========================================
// ADMIN DASHBOARD ENDPOINTS (/api/v1/admin/*)
// ==========================================
app.get('/api/v1/admin/dashboard', requireAuth, requirePermission('dashboard.view'), (_req, res) => {
  const s = store.getState();
  return ok(res, {
    kpis: {
      totalMembers: s.members.length,
      activeMembers: s.members.filter((m) => m.status === 'active').length,
      pendingApplications: s.membershipApplications.filter((a) => ['submitted', 'under_review', 'needs_information'].includes(a.status)).length,
      publishedNews: s.news.filter((n) => n.status === 'published').length,
      activeNotices: s.notices.filter((n) => n.status === 'published').length,
      publishedDocuments: s.reports.filter((r) => r.status === 'published').length,
      agriculturalProducts: s.products.filter((p) => p.status === 'published').length,
      unresolvedComplaints: s.complaints.filter((c) => c.status === 'open' || c.status === 'in_progress').length,
      unreadContacts: s.contactMessages.filter((m) => m.status === 'unread').length,
      newProductInquiries: s.productInquiries.filter((i) => i.status === 'new').length,
    },
    recentAuditLogs: s.auditLogs.slice(0, 10),
  });
});

// Membership Applications & Transactional Approval
app.get('/api/v1/admin/membership-applications', requireAuth, requirePermission('applications.review', 'applications.approve'), (_req, res) => {
  return ok(res, store.getState().membershipApplications);
});

app.post('/api/v1/admin/membership-applications/:id/review', requireAuth, requirePermission('applications.review'), (req: AuthenticatedRequest, res) => {
  const note = String(req.body?.note ?? 'Moved to formal review by cooperative reviewer.');
  const updated = store.withTransaction((draft) => {
    const appItem = draft.membershipApplications.find((a) => a.id === req.params.id);
    if (!appItem) return null;
    const now = new Date().toISOString();
    appItem.status = 'under_review';
    appItem.updatedAt = now;
    appItem.reviewHistory.push({
      id: `rev_${crypto.randomBytes(4).toString('hex')}`,
      action: 'under_review',
      reviewerName: req.authUser!.fullName.en,
      reviewerRole: req.authUser!.role,
      note,
      createdAt: now,
    });
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'START_APPLICATION_REVIEW', 'membership_application', appItem.id, `Started review on ${appItem.trackingCode}`);
    return appItem;
  });
  if (!updated) return fail(res, 404, 'Application not found.');
  return ok(res, updated, 'Application marked as under review.');
});

app.post('/api/v1/admin/membership-applications/:id/request-information', requireAuth, requirePermission('applications.review'), (req: AuthenticatedRequest, res) => {
  const note = String(req.body?.note ?? '').trim();
  if (!note) return fail(res, 422, 'Please provide details of the additional information required.');
  const updated = store.withTransaction((draft) => {
    const appItem = draft.membershipApplications.find((a) => a.id === req.params.id);
    if (!appItem) return null;
    const now = new Date().toISOString();
    appItem.status = 'needs_information';
    appItem.updatedAt = now;
    appItem.reviewHistory.push({
      id: `rev_${crypto.randomBytes(4).toString('hex')}`,
      action: 'needs_information',
      reviewerName: req.authUser!.fullName.en,
      reviewerRole: req.authUser!.role,
      note,
      createdAt: now,
    });
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'REQUEST_APPLICATION_INFO', 'membership_application', appItem.id, `Requested info for ${appItem.trackingCode}: ${note}`);
    return appItem;
  });
  if (!updated) return fail(res, 404, 'Application not found.');
  return ok(res, updated, 'Additional information requested from applicant.');
});

app.post('/api/v1/admin/membership-applications/:id/approve', requireAuth, requirePermission('applications.approve'), (req: AuthenticatedRequest, res) => {
  const note = String(req.body?.note ?? 'Verified eligibility, citizenship, and share subscription. Approved for cooperative membership.');
  try {
    const result = store.withTransaction((draft) => {
      const appItem = draft.membershipApplications.find((a) => a.id === req.params.id);
      if (!appItem) return null;
      if (appItem.status === 'approved') throw new Error('ALREADY_APPROVED');

      const now = new Date().toISOString();
      draft.memberSequence += 1;
      const memberCode = `PRK-2083-${String(draft.memberSequence).padStart(4, '0')}`;
      const memberId = `mem_${crypto.randomBytes(5).toString('hex')}`;

      // Create or link Member User account (never grant admin permissions to applicant!)
      let user = draft.users.find((u) => u.email.toLowerCase() === appItem.email.toLowerCase());
      if (!user) {
        const { hash, salt } = hashPassword('Password123!');
        user = {
          id: `usr_${crypto.randomBytes(5).toString('hex')}`,
          email: appItem.email.toLowerCase(),
          fullName: appItem.applicantName,
          phone: appItem.phone,
          passwordHash: hash,
          passwordSalt: salt,
          role: 'Member',
          status: 'active',
          memberId,
          createdAt: now,
          lastLoginAt: null,
        };
        draft.users.push(user);
      } else {
        user.memberId = memberId;
      }

      const mType = draft.membershipTypes.find((t) => t.id === appItem.membershipTypeId) ?? draft.membershipTypes[0];
      const newMember: MemberRecord = {
        id: memberId,
        memberCode,
        userId: user.id,
        membershipTypeId: mType.id,
        fullName: appItem.applicantName,
        gender: appItem.gender,
        dateOfBirth: appItem.dateOfBirth,
        citizenshipNo: appItem.citizenshipNo,
        phone: appItem.phone,
        email: appItem.email,
        occupation: appItem.occupation,
        permanentAddress: {
          province: appItem.province,
          district: appItem.district,
          municipality: appItem.municipality,
          ward: appItem.ward,
          tole: appItem.tole,
        },
        shareUnits: appItem.initialSharesRequested,
        shareCapitalNpr: appItem.initialSharesRequested * mType.sharePriceNpr,
        savingsBalanceNpr: 0,
        status: 'active',
        joinedDate: now.slice(0, 10),
        applicationId: appItem.id,
      };
      draft.members.unshift(newMember);

      // Copy application docs privately into memberDocuments
      for (const doc of appItem.documents) {
        draft.memberDocuments.unshift({
          id: `mdoc_${crypto.randomBytes(4).toString('hex')}`,
          memberId,
          title: { en: `Application Document (${doc.docType.replace('_', ' ')})`, np: `आवेदन कागजात (${doc.fileName})` },
          docType: doc.docType.includes('citizenship') ? 'citizenship' : doc.docType.includes('photo') ? 'photo' : 'recommendation',
          fileName: doc.fileName,
          uploadedAt: doc.uploadedAt,
          verified: true,
          visibility: 'private',
        });
      }

      // Update application atomically
      appItem.status = 'approved';
      appItem.assignedMemberCode = memberCode;
      appItem.updatedAt = now;
      appItem.reviewHistory.push({
        id: `rev_${crypto.randomBytes(4).toString('hex')}`,
        action: 'approved',
        reviewerName: req.authUser!.fullName.en,
        reviewerRole: req.authUser!.role,
        note: `${note} Assigned Member Code: ${memberCode}`,
        createdAt: now,
      });

      draft.notifications.unshift({
        id: `ntf_${crypto.randomBytes(4).toString('hex')}`,
        memberId,
        title: { en: `Welcome to Paurakhi Cooperative (${memberCode})`, np: `पौरखी सहकारीमा स्वागत छ (${memberCode})` },
        message: {
          en: `Your membership application (${appItem.trackingCode}) has been approved. Default portal password is Password123! — please change it upon first login.`,
          np: `तपाईंको सदस्यता आवेदन (${appItem.trackingCode}) स्वीकृत भएको छ। सदस्य कोड: ${memberCode}।`,
        },
        readByMemberIds: [],
        createdAt: now,
      });

      draft.settings.stats.totalActiveMembers = draft.members.filter((m) => m.status === 'active').length + 1418;
      store.addAuditLog(
        draft,
        { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role },
        'APPROVE_MEMBERSHIP_APPLICATION',
        'membership_application',
        appItem.id,
        `Approved ${appItem.trackingCode} -> generated Member ${memberCode} (${appItem.applicantName.en})`
      );

      return { application: appItem, member: newMember };
    });

    if (!result) return fail(res, 404, 'Application not found.');
    return ok(res, result, `Application approved and Member ${result.member.memberCode} created.`);
  } catch (err) {
    if ((err as Error).message === 'ALREADY_APPROVED') {
      return fail(res, 409, 'This application has already been approved.');
    }
    throw err;
  }
});

app.post('/api/v1/admin/membership-applications/:id/reject', requireAuth, requirePermission('applications.approve'), (req: AuthenticatedRequest, res) => {
  const note = String(req.body?.note ?? '').trim();
  if (!note) return fail(res, 422, 'Rejection reason is required.');
  const updated = store.withTransaction((draft) => {
    const appItem = draft.membershipApplications.find((a) => a.id === req.params.id);
    if (!appItem) return null;
    const now = new Date().toISOString();
    appItem.status = 'rejected';
    appItem.updatedAt = now;
    appItem.reviewHistory.push({
      id: `rev_${crypto.randomBytes(4).toString('hex')}`,
      action: 'rejected',
      reviewerName: req.authUser!.fullName.en,
      reviewerRole: req.authUser!.role,
      note,
      createdAt: now,
    });
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'REJECT_MEMBERSHIP_APPLICATION', 'membership_application', appItem.id, `Rejected ${appItem.trackingCode}: ${note}`);
    return appItem;
  });
  if (!updated) return fail(res, 404, 'Application not found.');
  return ok(res, updated, 'Application rejected.');
});

// Members & Profile Change Requests
app.get('/api/v1/admin/members', requireAuth, requirePermission('members.manage'), (_req, res) => {
  return ok(res, {
    members: store.getState().members,
    profileChangeRequests: store.getState().profileChangeRequests,
  });
});

app.put('/api/v1/admin/members/:id', requireAuth, requirePermission('members.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const member = draft.members.find((m) => m.id === req.params.id);
    if (!member) return null;
    if (req.body?.status) member.status = req.body.status;
    if (typeof req.body?.shareUnits === 'number') {
      member.shareUnits = req.body.shareUnits;
      member.shareCapitalNpr = req.body.shareUnits * 100;
    }
    if (typeof req.body?.savingsBalanceNpr === 'number') {
      member.savingsBalanceNpr = req.body.savingsBalanceNpr;
    }
    if (req.body?.occupation) member.occupation = bi(req.body.occupation);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_MEMBER', 'member', member.id, `Updated member ${member.memberCode} (status: ${member.status})`);
    return member;
  });
  if (!updated) return fail(res, 404, 'Member not found.');
  return ok(res, updated, 'Member record updated.');
});

app.post('/api/v1/admin/profile-change-requests/:id/resolve', requireAuth, requirePermission('members.manage'), (req: AuthenticatedRequest, res) => {
  const decision = req.body?.decision === 'approved' ? 'approved' : 'rejected';
  const reviewerNote = String(req.body?.reviewerNote ?? '');
  const updated = store.withTransaction((draft) => {
    const item = draft.profileChangeRequests.find((r) => r.id === req.params.id);
    if (!item) return null;
    item.status = decision;
    item.reviewerNote = reviewerNote;
    item.resolvedAt = new Date().toISOString();
    if (decision === 'approved') {
      const member = draft.members.find((m) => m.id === item.memberId);
      if (member) {
        if (item.field === 'phone') member.phone = item.requestedValue;
        if (item.field === 'occupation') member.occupation = { en: item.requestedValue, np: item.requestedValue };
        if (item.field === 'citizenship') member.citizenshipNo = item.requestedValue;
        if (item.field === 'address') member.permanentAddress.tole = { en: item.requestedValue, np: item.requestedValue };
      }
    }
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'RESOLVE_PROFILE_CHANGE', 'profile_change_request', item.id, `${decision.toUpperCase()} ${item.field} update for ${item.memberCode}`);
    return item;
  });
  if (!updated) return fail(res, 404, 'Request not found.');
  return ok(res, updated, `Profile change request ${decision}.`);
});

// Content Management (News, Notices, Events, Services, Board, FAQs, Gallery)
app.get('/api/v1/admin/cms', requireAuth, requirePermission('cms.manage', 'news.manage', 'notices.manage', 'events.manage', 'services.manage', 'board.manage'), (_req, res) => {
  const s = store.getState();
  return ok(res, {
    news: s.news,
    notices: s.notices,
    events: s.events,
    services: s.services,
    boardMembers: s.boardMembers,
    faqs: s.faqs,
    gallery: s.gallery,
  });
});

app.post('/api/v1/admin/news', requireAuth, requirePermission('news.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  if (!title.en) return fail(res, 422, 'News title is required.');
  const created = store.withTransaction((draft) => {
    const item: NewsItem = {
      id: `news_${crypto.randomBytes(4).toString('hex')}`,
      slug: slugify(title.en),
      category: bi(req.body?.category, 'Cooperative'),
      title,
      excerpt: bi(req.body?.excerpt),
      body: bi(req.body?.body),
      imageUrl: String(req.body?.imageUrl || '/src/assets/images/hero_paurakhi_coop_1796799329585.jpg'),
      publishedAt: String(req.body?.publishedAt || new Date().toISOString().slice(0, 10)),
      featured: Boolean(req.body?.featured),
      status: req.body?.status || 'published',
      authorName: req.authUser!.fullName.en,
    };
    draft.news.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_NEWS', 'news', item.id, `Created news "${item.title.en}" (${item.status})`);
    return item;
  });
  return ok(res, created, 'News article created.', 201);
});

app.put('/api/v1/admin/news/:id', requireAuth, requirePermission('news.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const item = draft.news.find((n) => n.id === req.params.id);
    if (!item) return null;
    if (req.body?.title) item.title = bi(req.body.title);
    if (req.body?.excerpt) item.excerpt = bi(req.body.excerpt);
    if (req.body?.body) item.body = bi(req.body.body);
    if (req.body?.category) item.category = bi(req.body.category);
    if (req.body?.status) item.status = req.body.status;
    if (typeof req.body?.featured === 'boolean') item.featured = req.body.featured;
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_NEWS', 'news', item.id, `Updated news "${item.title.en}" (${item.status})`);
    return item;
  });
  if (!updated) return fail(res, 404, 'News not found.');
  return ok(res, updated, 'News article updated.');
});

app.delete('/api/v1/admin/news/:id', requireAuth, requirePermission('news.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const removed = store.withTransaction((draft) => {
    const idx = draft.news.findIndex((n) => n.id === req.params.id);
    if (idx === -1) return null;
    const [del] = draft.news.splice(idx, 1);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'DELETE_NEWS', 'news', del.id, `Deleted news "${del.title.en}"`);
    return del;
  });
  if (!removed) return fail(res, 404, 'News not found.');
  return ok(res, null, 'News article deleted.');
});

app.post('/api/v1/admin/notices', requireAuth, requirePermission('notices.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  if (!title.en) return fail(res, 422, 'Notice title is required.');
  const created = store.withTransaction((draft) => {
    const item: NoticeItem = {
      id: `not_${crypto.randomBytes(4).toString('hex')}`,
      slug: slugify(title.en),
      noticeNo: String(req.body?.noticeNo || `PRK-NTC-2083-${Math.floor(20 + Math.random() * 79)}`),
      category: bi(req.body?.category, 'General Notice'),
      title,
      summary: bi(req.body?.summary),
      body: bi(req.body?.body),
      publishedAt: String(req.body?.publishedAt || new Date().toISOString().slice(0, 10)),
      deadlineAt: req.body?.deadlineAt || undefined,
      urgent: Boolean(req.body?.urgent),
      status: req.body?.status || 'published',
    };
    draft.notices.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_NOTICE', 'notice', item.id, `Created notice "${item.noticeNo}"`);
    return item;
  });
  return ok(res, created, 'Notice created.', 201);
});

app.put('/api/v1/admin/notices/:id', requireAuth, requirePermission('notices.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const item = draft.notices.find((n) => n.id === req.params.id);
    if (!item) return null;
    if (req.body?.title) item.title = bi(req.body.title);
    if (req.body?.summary) item.summary = bi(req.body.summary);
    if (req.body?.body) item.body = bi(req.body.body);
    if (req.body?.status) item.status = req.body.status;
    if (typeof req.body?.urgent === 'boolean') item.urgent = req.body.urgent;
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_NOTICE', 'notice', item.id, `Updated notice "${item.noticeNo}" (${item.status})`);
    return item;
  });
  if (!updated) return fail(res, 404, 'Notice not found.');
  return ok(res, updated, 'Notice updated.');
});

app.post('/api/v1/admin/events', requireAuth, requirePermission('events.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  if (!title.en) return fail(res, 422, 'Event title is required.');
  const created = store.withTransaction((draft) => {
    const item: EventItem = {
      id: `evt_${crypto.randomBytes(4).toString('hex')}`,
      slug: slugify(title.en),
      title,
      summary: bi(req.body?.summary),
      description: bi(req.body?.description),
      eventDate: String(req.body?.eventDate || '2027-01-20'),
      timeRange: String(req.body?.timeRange || '10:00 AM – 2:00 PM NPT'),
      location: bi(req.body?.location, 'Khopasi Hub, Panauti-6'),
      imageUrl: String(req.body?.imageUrl || '/src/assets/images/event_coop_assembly_1796799331357.jpg'),
      isPast: Boolean(req.body?.isPast),
      status: req.body?.status || 'published',
    };
    draft.events.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_EVENT', 'event', item.id, `Created event "${item.title.en}"`);
    return item;
  });
  return ok(res, created, 'Event created.', 201);
});

app.put('/api/v1/admin/events/:id', requireAuth, requirePermission('events.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const item = draft.events.find((e) => e.id === req.params.id);
    if (!item) return null;
    if (req.body?.status) item.status = req.body.status;
    if (typeof req.body?.isPast === 'boolean') item.isPast = req.body.isPast;
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_EVENT', 'event', item.id, `Updated event "${item.title.en}"`);
    return item;
  });
  if (!updated) return fail(res, 404, 'Event not found.');
  return ok(res, updated, 'Event updated.');
});

app.post('/api/v1/admin/services', requireAuth, requirePermission('services.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  if (!title.en) return fail(res, 422, 'Service title is required.');
  const created = store.withTransaction((draft) => {
    const item: CooperativeService = {
      id: `srv_${crypto.randomBytes(4).toString('hex')}`,
      slug: slugify(title.en),
      category: req.body?.category || 'agriculture',
      title,
      summary: bi(req.body?.summary),
      details: bi(req.body?.details),
      interestOrTerm: bi(req.body?.interestOrTerm, 'Contact Branch'),
      eligibility: bi(req.body?.eligibility, 'Active Members'),
      status: req.body?.status || 'published',
      featured: Boolean(req.body?.featured),
    };
    draft.services.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_SERVICE', 'service', item.id, `Created service "${item.title.en}"`);
    return item;
  });
  return ok(res, created, 'Service added.', 201);
});

app.post('/api/v1/admin/board-members', requireAuth, requirePermission('board.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const name = bi(req.body?.name);
  if (!name.en) return fail(res, 422, 'Name is required.');
  const created = store.withTransaction((draft) => {
    const item: BoardMember = {
      id: `bm_${crypto.randomBytes(4).toString('hex')}`,
      group: req.body?.group || 'board',
      name,
      roleTitle: bi(req.body?.roleTitle),
      tenure: String(req.body?.tenure || '2080 – 2084 BS'),
      bio: bi(req.body?.bio),
      order: draft.boardMembers.length + 1,
    };
    draft.boardMembers.push(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'ADD_BOARD_MEMBER', 'board_member', item.id, `Added ${item.name.en} (${item.roleTitle.en})`);
    return item;
  });
  return ok(res, created, 'Board / team member added.', 201);
});

app.post('/api/v1/admin/faqs', requireAuth, requirePermission('cms.manage'), (req: AuthenticatedRequest, res) => {
  const question = bi(req.body?.question);
  const answer = bi(req.body?.answer);
  if (!question.en || !answer.en) return fail(res, 422, 'Question and answer are required.');
  const created = store.withTransaction((draft) => {
    const item: FaqItem = {
      id: `faq_${crypto.randomBytes(4).toString('hex')}`,
      category: bi(req.body?.category, 'General'),
      question,
      answer,
      order: draft.faqs.length + 1,
      status: 'published',
    };
    draft.faqs.push(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_FAQ', 'faq', item.id, `Added FAQ "${item.question.en}"`);
    return item;
  });
  return ok(res, created, 'FAQ created.', 201);
});

app.post('/api/v1/admin/gallery', requireAuth, requirePermission('cms.manage'), (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  if (!title.en) return fail(res, 422, 'Album title is required.');
  const created = store.withTransaction((draft) => {
    const img = String(req.body?.coverImage || '/src/assets/images/event_coop_assembly_1796799331357.jpg');
    const item: GalleryAlbum = {
      id: `gal_${crypto.randomBytes(4).toString('hex')}`,
      title,
      description: bi(req.body?.description),
      date: new Date().toISOString().slice(0, 10),
      coverImage: img,
      items: [{ id: `gi_${crypto.randomBytes(4).toString('hex')}`, imageUrl: img, caption: title }],
      status: 'published',
    };
    draft.gallery.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_GALLERY_ALBUM', 'gallery', item.id, `Added gallery album "${item.title.en}"`);
    return item;
  });
  return ok(res, created, 'Gallery album created.', 201);
});

// Agricultural Products & Inquiries
app.get('/api/v1/admin/products', requireAuth, requirePermission('products.manage'), (_req, res) => {
  const s = store.getState();
  return ok(res, {
    categories: s.productCategories,
    products: s.products,
    inquiries: s.productInquiries,
  });
});

app.post('/api/v1/admin/products', requireAuth, requirePermission('products.manage'), (req: AuthenticatedRequest, res) => {
  const name = bi(req.body?.name);
  if (!name.en) return fail(res, 422, 'Product name is required.');
  const created = store.withTransaction((draft) => {
    const item: AgriculturalProduct = {
      id: `prod_${crypto.randomBytes(4).toString('hex')}`,
      slug: slugify(name.en),
      categoryId: String(req.body?.categoryId || draft.productCategories[0].id),
      name,
      summary: bi(req.body?.summary),
      description: bi(req.body?.description),
      imageUrl: String(req.body?.imageUrl || '/src/assets/images/agri_vegetables_grains_1796799330003.jpg'),
      availabilityStatus: req.body?.availabilityStatus || 'in_season',
      unitLabel: bi(req.body?.unitLabel, '25 kg Crate'),
      indicativeRange: bi(req.body?.indicativeRange, 'Wholesale inquiry'),
      producerGroup: bi(req.body?.producerGroup, 'Paurakhi Producer Collective'),
      originLocation: bi(req.body?.originLocation, 'Kavrepalanchok'),
      harvestWindow: bi(req.body?.harvestWindow, 'Seasonal'),
      organicCertified: Boolean(req.body?.organicCertified ?? true),
      status: req.body?.status || 'published',
    };
    draft.products.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_PRODUCT', 'agricultural_product', item.id, `Added showcase product "${item.name.en}"`);
    return item;
  });
  return ok(res, created, 'Agricultural product added to showcase.', 201);
});

app.put('/api/v1/admin/products/:id', requireAuth, requirePermission('products.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const item = draft.products.find((p) => p.id === req.params.id);
    if (!item) return null;
    if (req.body?.availabilityStatus) item.availabilityStatus = req.body.availabilityStatus;
    if (req.body?.status) item.status = req.body.status;
    if (req.body?.name) item.name = bi(req.body.name);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_PRODUCT', 'agricultural_product', item.id, `Updated product "${item.name.en}" (${item.availabilityStatus})`);
    return item;
  });
  if (!updated) return fail(res, 404, 'Product not found.');
  return ok(res, updated, 'Product updated.');
});

app.post('/api/v1/admin/product-categories', requireAuth, requirePermission('products.manage'), (req: AuthenticatedRequest, res) => {
  const name = bi(req.body?.name);
  if (!name.en) return fail(res, 422, 'Category name is required.');
  const created = store.withTransaction((draft) => {
    const cat: ProductCategory = {
      id: `cat_${crypto.randomBytes(4).toString('hex')}`,
      slug: slugify(name.en),
      name,
      description: bi(req.body?.description),
    };
    draft.productCategories.push(cat);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_PRODUCT_CATEGORY', 'product_category', cat.id, `Created category "${cat.name.en}"`);
    return cat;
  });
  return ok(res, created, 'Product category added.', 201);
});

app.patch('/api/v1/admin/product-inquiries/:id', requireAuth, requirePermission('products.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const inq = draft.productInquiries.find((i) => i.id === req.params.id);
    if (!inq) return null;
    inq.status = req.body?.status || 'responded';
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_PRODUCT_INQUIRY', 'product_inquiry', inq.id, `Marked inquiry from ${inq.inquirerName} as ${inq.status}`);
    return inq;
  });
  if (!updated) return fail(res, 404, 'Inquiry not found.');
  return ok(res, updated, 'Inquiry status updated.');
});

// Reports & Documents Management
app.get('/api/v1/admin/reports', requireAuth, requirePermission('reports.manage', 'documents.manage'), (_req, res) => {
  return ok(res, store.getState().reports);
});

app.post('/api/v1/admin/reports', requireAuth, requirePermission('reports.manage', 'documents.manage'), (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  if (!title.en) return fail(res, 422, 'Document title is required.');
  const created = store.withTransaction((draft) => {
    const item: ReportDocument = {
      id: `rep_${crypto.randomBytes(4).toString('hex')}`,
      slug: slugify(title.en),
      category: req.body?.category || 'annual_report',
      fiscalYear: String(req.body?.fiscalYear || '2083/84'),
      title,
      description: bi(req.body?.description),
      fileName: String(req.body?.fileName || `${slugify(title.en)}.pdf`),
      fileSize: String(req.body?.fileSize || '1.4 MB'),
      visibility: req.body?.visibility || 'public',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: req.body?.status || 'published',
      highlights: bi(req.body?.highlights),
    };
    draft.reports.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPLOAD_DOCUMENT', 'report', item.id, `Uploaded "${item.title.en}" (${item.visibility})`);
    return item;
  });
  return ok(res, created, 'Document published.', 201);
});

app.put('/api/v1/admin/reports/:id', requireAuth, requirePermission('reports.manage', 'documents.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const item = draft.reports.find((r) => r.id === req.params.id);
    if (!item) return null;
    if (req.body?.visibility) item.visibility = req.body.visibility;
    if (req.body?.status) item.status = req.body.status;
    if (req.body?.fiscalYear) item.fiscalYear = req.body.fiscalYear;
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_DOCUMENT', 'report', item.id, `Updated "${item.title.en}" (visibility: ${item.visibility}, status: ${item.status})`);
    return item;
  });
  if (!updated) return fail(res, 404, 'Document not found.');
  return ok(res, updated, 'Document updated.');
});

// Communications (Contacts & Complaints)
app.get('/api/v1/admin/communications', requireAuth, requirePermission('complaints.manage', 'contact.manage'), (_req, res) => {
  const s = store.getState();
  return ok(res, {
    contactMessages: s.contactMessages,
    complaints: s.complaints,
  });
});

app.patch('/api/v1/admin/contact-messages/:id', requireAuth, requirePermission('contact.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const msg = draft.contactMessages.find((m) => m.id === req.params.id);
    if (!msg) return null;
    msg.status = req.body?.status || 'replied';
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_CONTACT_MESSAGE', 'contact_message', msg.id, `Marked message from ${msg.fullName} as ${msg.status}`);
    return msg;
  });
  if (!updated) return fail(res, 404, 'Contact message not found.');
  return ok(res, updated, 'Contact message updated.');
});

app.post('/api/v1/admin/complaints/:id/reply', requireAuth, requirePermission('complaints.manage'), (req: AuthenticatedRequest, res) => {
  const message = String(req.body?.message ?? '').trim();
  const nextStatus = req.body?.status || 'in_progress';
  if (!message) return fail(res, 422, 'Reply message is required.');
  const updated = store.withTransaction((draft) => {
    const ticket = draft.complaints.find((c) => c.id === req.params.id);
    if (!ticket) return null;
    const now = new Date().toISOString();
    ticket.replies.push({
      id: `creply_${crypto.randomBytes(4).toString('hex')}`,
      senderName: req.authUser!.fullName.en,
      senderRole: req.authUser!.role,
      message,
      createdAt: now,
    });
    ticket.status = nextStatus;
    ticket.updatedAt = now;
    if (ticket.memberId) {
      draft.notifications.unshift({
        id: `ntf_${crypto.randomBytes(4).toString('hex')}`,
        memberId: ticket.memberId,
        title: { en: `Reply on Ticket ${ticket.ticketNo}`, np: `गुनासो टिकट ${ticket.ticketNo} मा जवाफ` },
        message: { en: message, np: message },
        readByMemberIds: [],
        createdAt: now,
      });
    }
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'REPLY_COMPLAINT', 'complaint', ticket.id, `Replied to ${ticket.ticketNo} (${nextStatus})`);
    return ticket;
  });
  if (!updated) return fail(res, 404, 'Complaint ticket not found.');
  return ok(res, updated, 'Reply sent and ticket updated.');
});

// Users, Roles, Settings, Audit Logs
app.get('/api/v1/admin/users', requireAuth, requirePermission('users.manage', 'roles.manage'), (_req, res) => {
  const s = store.getState();
  return ok(res, {
    users: s.users.map((u) => store.toPublicUser(u)),
    roles: s.roles,
  });
});

app.post('/api/v1/admin/users', requireAuth, requirePermission('users.manage'), (req: AuthenticatedRequest, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const fullName = bi(req.body?.fullName);
  const phone = String(req.body?.phone ?? '').trim();
  const role = (req.body?.role ?? 'Reviewer') as RoleName;
  const password = String(req.body?.password || 'Password123!');

  if (!isValidEmail(email) || !fullName.en) {
    return fail(res, 422, 'Valid email and full name are required.');
  }
  if (store.getState().users.some((u) => u.email.toLowerCase() === email)) {
    return fail(res, 409, 'A user with this email already exists.');
  }

  const created = store.withTransaction((draft) => {
    const { hash, salt } = hashPassword(password);
    const user = {
      id: `usr_${crypto.randomBytes(5).toString('hex')}`,
      email,
      fullName,
      phone,
      passwordHash: hash,
      passwordSalt: salt,
      role,
      status: 'active' as const,
      memberId: null,
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    };
    draft.users.push(user);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'CREATE_USER', 'user', user.id, `Created user ${user.email} with role ${user.role}`);
    return store.toPublicUser(user);
  });

  return ok(res, created, 'User account created.', 201);
});

app.put('/api/v1/admin/users/:id', requireAuth, requirePermission('users.manage', 'roles.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const user = draft.users.find((u) => u.id === req.params.id);
    if (!user) return null;
    if (req.body?.role) user.role = req.body.role;
    if (req.body?.status) user.status = req.body.status;
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_USER', 'user', user.id, `Updated user ${user.email} (role: ${user.role}, status: ${user.status})`);
    return store.toPublicUser(user);
  });
  if (!updated) return fail(res, 404, 'User not found.');
  return ok(res, updated, 'User updated.');
});

app.get('/api/v1/admin/settings', requireAuth, requirePermission('settings.manage'), (_req, res) => {
  return ok(res, store.getState().settings);
});

app.put('/api/v1/admin/settings', requireAuth, requirePermission('settings.manage'), (req: AuthenticatedRequest, res) => {
  const updated = store.withTransaction((draft) => {
    const b = req.body ?? {};
    if (b.cooperativeName) draft.settings.cooperativeName = bi(b.cooperativeName);
    if (b.tagline) draft.settings.tagline = bi(b.tagline);
    if (b.address) draft.settings.address = bi(b.address);
    if (b.phone) draft.settings.phone = String(b.phone);
    if (b.email) draft.settings.email = String(b.email);
    if (b.officeHours) draft.settings.officeHours = bi(b.officeHours);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'UPDATE_SETTINGS', 'settings', 'global', 'Updated cooperative website settings.');
    return draft.settings;
  });
  return ok(res, updated, 'Cooperative settings updated.');
});

app.get('/api/v1/admin/audit-logs', requireAuth, requirePermission('audit.view'), (_req, res) => {
  return ok(res, store.getState().auditLogs);
});

app.post('/api/v1/admin/notifications/broadcast', requireAuth, requirePermission('members.manage', 'cms.manage'), (req: AuthenticatedRequest, res) => {
  const title = bi(req.body?.title);
  const message = bi(req.body?.message);
  if (!title.en || !message.en) return fail(res, 422, 'Title and message are required.');
  const created = store.withTransaction((draft) => {
    const item = {
      id: `ntf_${crypto.randomBytes(4).toString('hex')}`,
      memberId: 'all_members' as const,
      title,
      message,
      readByMemberIds: [],
      createdAt: new Date().toISOString(),
    };
    draft.notifications.unshift(item);
    store.addAuditLog(draft, { id: req.authUser!.id, name: req.authUser!.fullName.en, role: req.authUser!.role }, 'BROADCAST_NOTIFICATION', 'notification', item.id, `Broadcast notification "${item.title.en}" to all members`);
    return item;
  });
  return ok(res, created, 'Notification sent to all active members.', 201);
});

// Unknown API fallback
app.use('/api', (_req, res) => {
  return fail(res, 404, 'API endpoint not found.');
});

// ==========================================
// VITE / STATIC SERVING
// ==========================================
async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Paurakhi Cooperative Ecosystem server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
