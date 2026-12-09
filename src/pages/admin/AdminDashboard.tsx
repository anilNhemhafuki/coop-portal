import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Newspaper,
  Settings,
  Shield,
  Sprout,
  Users,
} from 'lucide-react';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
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
  MemberRecord,
  MembershipApplication,
  NewsItem,
  NoticeItem,
  ProductCategory,
  ProductInquiry,
  ProfileChangeRequest,
  PublicUser,
  ReportDocument,
  RoleDefinition,
  RoleName,
  WebsiteSettings,
} from '../../types/ecosystem.ts';
import { AdminMembershipPanel } from './AdminMembershipPanel.tsx';
import { AdminCmsPanel } from './AdminCmsPanel.tsx';

interface AdminDashboardOverview {
  kpis: {
    totalMembers: number;
    activeMembers: number;
    pendingApplications: number;
    publishedNews: number;
    activeNotices: number;
    publishedDocuments: number;
    agriculturalProducts: number;
    unresolvedComplaints: number;
    unreadContacts: number;
    newProductInquiries: number;
  };
  recentAuditLogs: AuditLogEntry[];
}

export function AdminDashboard({ onSettingsChanged }: { onSettingsChanged: () => void }) {
  const { user, loading, login, logout, hasPermission } = useAuth();
  const { lang, bi, formatDate } = useLanguage();

  const [tab, setTab] = useState<'overview' | 'membership' | 'cms' | 'products' | 'reports' | 'comms' | 'rbac' | 'settings' | 'audit'>('overview');
  const [email, setEmail] = useState('admin@paurakhi.coop.np');
  const [password, setPassword] = useState('Password123!');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminDashboardOverview | null>(null);
  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [changeRequests, setChangeRequests] = useState<ProfileChangeRequest[]>([]);
  const [cms, setCms] = useState<{
    news: NewsItem[];
    notices: NoticeItem[];
    events: EventItem[];
    services: CooperativeService[];
    boardMembers: BoardMember[];
    faqs: FaqItem[];
    gallery: GalleryAlbum[];
  } | null>(null);
  const [productsData, setProductsData] = useState<{
    categories: ProductCategory[];
    products: AgriculturalProduct[];
    inquiries: ProductInquiry[];
  } | null>(null);
  const [reports, setReports] = useState<ReportDocument[]>([]);
  const [comms, setComms] = useState<{ contactMessages: ContactMessage[]; complaints: ComplaintItem[] } | null>(null);
  const [rbac, setRbac] = useState<{ users: PublicUser[]; roles: RoleDefinition[] } | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Quick forms for Products, Reports, Users, Settings
  const [prodNameEn, setProdNameEn] = useState('');
  const [prodNameNp, setProdNameNp] = useState('');
  const [prodSummaryEn, setProdSummaryEn] = useState('');
  const [prodCatId, setProdCatId] = useState('cat_spices');

  const [repTitleEn, setRepTitleEn] = useState('');
  const [repTitleNp, setRepTitleNp] = useState('');
  const [repFiscalYear, setRepFiscalYear] = useState('2083/84');
  const [repVisibility, setRepVisibility] = useState<'public' | 'members_only' | 'internal'>('public');

  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<RoleName>('Reviewer');

  const [cmpReply, setCmpReply] = useState<Record<string, string>>({});

  const loadAdminData = useCallback(async () => {
    if (!user || user.role === 'Member') return;
    try {
      const ov = await apiRequest<AdminDashboardOverview>('/admin/dashboard');
      setOverview(ov);

      const tasks: Promise<void>[] = [];
      if (hasPermission('applications.review') || hasPermission('applications.approve')) {
        tasks.push(apiRequest<MembershipApplication[]>('/admin/membership-applications').then(setApplications));
      }
      if (hasPermission('members.manage')) {
        tasks.push(
          apiRequest<{ members: MemberRecord[]; profileChangeRequests: ProfileChangeRequest[] }>('/admin/members').then((d) => {
            setMembers(d.members);
            setChangeRequests(d.profileChangeRequests);
          })
        );
      }
      if (hasPermission('cms.manage') || hasPermission('news.manage')) {
        tasks.push(apiRequest<NonNullable<typeof cms>>('/admin/cms').then(setCms));
      }
      if (hasPermission('products.manage')) {
        tasks.push(apiRequest<NonNullable<typeof productsData>>('/admin/products').then(setProductsData));
      }
      if (hasPermission('reports.manage') || hasPermission('documents.manage')) {
        tasks.push(apiRequest<ReportDocument[]>('/admin/reports').then(setReports));
      }
      if (hasPermission('complaints.manage') || hasPermission('contact.manage')) {
        tasks.push(apiRequest<NonNullable<typeof comms>>('/admin/communications').then(setComms));
      }
      if (hasPermission('users.manage') || hasPermission('roles.manage')) {
        tasks.push(apiRequest<NonNullable<typeof rbac>>('/admin/users').then(setRbac));
      }
      if (hasPermission('settings.manage')) {
        tasks.push(apiRequest<WebsiteSettings>('/admin/settings').then(setSettings));
      }
      if (hasPermission('audit.view')) {
        tasks.push(apiRequest<AuditLogEntry[]>('/admin/audit-logs').then(setAuditLogs));
      }
      await Promise.all(tasks);
    } catch {
      // Handled per-tab
    }
  }, [user, hasPermission]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await login(email, password);
      if (res.user.role === 'Member') {
        setLoginError('Member accounts cannot access the Administration Dashboard.');
      }
    } catch (err) {
      setLoginError(err instanceof ApiRequestError ? err.message : 'Sign in failed.');
    }
  };

  const quickRoleLogin = async (staffEmail: string) => {
    setEmail(staffEmail);
    setPassword('Password123!');
    setLoginError(null);
    await login(staffEmail, 'Password123!');
    setTab('overview');
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm">Loading Administration Console...</div>;
  }

  if (!user || user.role === 'Member') {
    const demoStaff = [
      { role: 'Super Admin', email: 'admin@paurakhi.coop.np', scope: 'Full system access, RBAC, settings & audits' },
      { role: 'Member Manager', email: 'membership@paurakhi.coop.np', scope: 'Review & approve applications, manage members' },
      { role: 'Content Manager', email: 'content@paurakhi.coop.np', scope: 'Manage News, Notices, Events & Services' },
      { role: 'Agriculture Manager', email: 'agriculture@paurakhi.coop.np', scope: 'Manage agricultural showcase & buyer inquiries' },
      { role: 'Document Manager', email: 'compliance@paurakhi.coop.np', scope: 'Manage reports, disclosures & visibility' },
    ];

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-6 p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">admin.paurakhi.coop.np</p>
            <h1 className="text-2xl font-bold mt-1">
              {lang === 'np' ? 'पौरखी प्रशासन ड्यासबोर्ड' : 'Paurakhi Administration Console'}
            </h1>
            <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">
              Role-Based Access Control enforced on both Express REST API and UI modules.
            </p>
          </div>

          {user?.role === 'Member' && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
              <span>Member accounts ({user.email}) are blocked from admin routes (HTTP 403).</span>
              <button type="button" onClick={() => void logout()} className="underline shrink-0">
                Sign Out
              </button>
            </div>
          )}

          {loginError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Staff Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
            >
              Sign In to Admin Console
            </button>
          </form>
        </div>

        <div className="md:col-span-6 p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE]">
            <Shield className="w-4 h-4" />
            <span>Test Role-Based Access Control (1-Click Sign In)</span>
          </div>
          <div className="space-y-2">
            {demoStaff.map((s) => (
              <button
                key={s.email}
                type="button"
                onClick={() => void quickRoleLogin(s.email)}
                className="w-full p-3 rounded-lg text-left bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/10 dark:border-[#F2F5F1]/10 hover:border-[#245B38]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{s.role}</span>
                  <span className="text-[11px] font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">{s.email}</span>
                </div>
                <p className="text-[11px] text-[#202820]/65 dark:text-[#F2F5F1]/65 mt-0.5">{s.scope}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const sidebarTabs = [
    { id: 'overview' as const, label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" />, show: true },
    {
      id: 'membership' as const,
      label: 'Membership & Applications',
      icon: <Users className="w-4 h-4" />,
      show: hasPermission('applications.review') || hasPermission('applications.approve') || hasPermission('members.manage'),
    },
    {
      id: 'cms' as const,
      label: 'Website CMS Content',
      icon: <Newspaper className="w-4 h-4" />,
      show: hasPermission('cms.manage') || hasPermission('news.manage'),
    },
    {
      id: 'products' as const,
      label: 'Agricultural Showcase',
      icon: <Sprout className="w-4 h-4" />,
      show: hasPermission('products.manage'),
    },
    {
      id: 'reports' as const,
      label: 'Reports & Documents',
      icon: <FileSpreadsheet className="w-4 h-4" />,
      show: hasPermission('reports.manage') || hasPermission('documents.manage'),
    },
    {
      id: 'comms' as const,
      label: 'Complaints & Messages',
      icon: <MessageCircle className="w-4 h-4" />,
      show: hasPermission('complaints.manage') || hasPermission('contact.manage'),
    },
    {
      id: 'rbac' as const,
      label: 'Users & RBAC Roles',
      icon: <Shield className="w-4 h-4" />,
      show: hasPermission('users.manage') || hasPermission('roles.manage'),
    },
    {
      id: 'settings' as const,
      label: 'Website Settings',
      icon: <Settings className="w-4 h-4" />,
      show: hasPermission('settings.manage'),
    },
    {
      id: 'audit' as const,
      label: 'Audit Logs',
      icon: <Activity className="w-4 h-4" />,
      show: hasPermission('audit.view'),
    },
  ].filter((t) => t.show);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/products', {
      method: 'POST',
      body: {
        categoryId: prodCatId,
        name: { en: prodNameEn, np: prodNameNp || prodNameEn },
        summary: { en: prodSummaryEn, np: prodSummaryEn },
        description: { en: prodSummaryEn, np: prodSummaryEn },
      },
    });
    setProdNameEn('');
    setProdNameNp('');
    setProdSummaryEn('');
    setToast('Agricultural product added to showcase.');
    await loadAdminData();
  };

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/reports', {
      method: 'POST',
      body: {
        title: { en: repTitleEn, np: repTitleNp || repTitleEn },
        fiscalYear: repFiscalYear,
        visibility: repVisibility,
        description: { en: 'Uploaded statutory cooperative document.', np: 'सहकारी दस्तावेज अपलोड गरिएको।' },
        highlights: { en: `Fiscal Year ${repFiscalYear} · Visibility: ${repVisibility}`, np: `आ.व. ${repFiscalYear}` },
      },
    });
    setRepTitleEn('');
    setRepTitleNp('');
    setToast('Document published.');
    await loadAdminData();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/users', {
        method: 'POST',
        body: { email: newUserEmail, fullName: { en: newUserName, np: newUserName }, role: newUserRole },
      });
      setNewUserEmail('');
      setNewUserName('');
      setToast(`User ${newUserEmail} created with role ${newUserRole}.`);
      await loadAdminData();
    } catch (err) {
      setToast(err instanceof ApiRequestError ? err.message : 'Unable to create user.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await apiRequest('/admin/settings', { method: 'PUT', body: settings });
    setToast('Cooperative website settings saved.');
    onSettingsChanged();
    await loadAdminData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-1">
            <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">{user.role}</p>
            <p className="text-sm font-bold">{bi(user.fullName)}</p>
            <p className="text-[11px] font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">{user.email}</p>
          </div>

          <nav className="p-2 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-1">
            {sidebarTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setToast(null);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-left transition-colors ${
                  tab === item.id
                    ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                    : 'text-[#202820]/80 dark:text-[#F2F5F1]/80 hover:bg-[#F6F8F3] dark:hover:bg-[#17251C]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-left text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 space-y-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
            <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/70">
              Admin Console / <span className="font-semibold text-[#202820] dark:text-[#F2F5F1] capitalize">{tab}</span>
            </p>
            <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
              {user.role === 'Super Admin' ? 'All Permissions' : `${user.permissions.length} Permissions`}
            </p>
          </div>

          {toast && (
            <div className="p-3.5 rounded-lg bg-[#245B38]/10 dark:bg-[#A7D2AE]/15 border border-[#245B38]/30 dark:border-[#A7D2AE]/30 text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
              {toast}
            </div>
          )}

          {tab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Members', val: overview.kpis.totalMembers },
                  { label: 'Active Members', val: overview.kpis.activeMembers },
                  { label: 'Pending Applications', val: overview.kpis.pendingApplications },
                  { label: 'Published News', val: overview.kpis.publishedNews },
                  { label: 'Active Notices', val: overview.kpis.activeNotices },
                  { label: 'Published Docs', val: overview.kpis.publishedDocuments },
                  { label: 'Agri Products', val: overview.kpis.agriculturalProducts },
                  { label: 'Open Complaints', val: overview.kpis.unresolvedComplaints },
                  { label: 'Unread Messages', val: overview.kpis.unreadContacts },
                  { label: 'Product Inquiries', val: overview.kpis.newProductInquiries },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10"
                  >
                    <p className="text-[11px] text-[#202820]/65 dark:text-[#F2F5F1]/65">{k.label}</p>
                    <p className="text-2xl font-bold font-mono-tabular text-[#245B38] dark:text-[#A7D2AE] mt-1">{k.val}</p>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3">
                <h2 className="text-base font-bold">Recent Administrative Activities</h2>
                <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                  {overview.recentAuditLogs.map((a) => (
                    <div key={a.id} className="py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tabular font-semibold text-[#245B38] dark:text-[#A7D2AE]">{a.action}</span>{' '}
                        · {a.summary}
                      </div>
                      <span className="text-[#202820]/60 dark:text-[#F2F5F1]/60 shrink-0">
                        {a.actorName} · {formatDate(a.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'membership' && (
            <AdminMembershipPanel
              applications={applications}
              members={members}
              changeRequests={changeRequests}
              onRefresh={loadAdminData}
              onNotify={(msg) => setToast(msg)}
            />
          )}

          {tab === 'cms' && cms && (
            <AdminCmsPanel
              news={cms.news}
              notices={cms.notices}
              events={cms.events}
              faqs={cms.faqs}
              onRefresh={loadAdminData}
              onNotify={(msg) => setToast(msg)}
            />
          )}

          {tab === 'products' && productsData && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddProduct}
                className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3"
              >
                <h2 className="text-base font-bold">Add Agricultural Showcase Product (No E-Commerce)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={prodNameEn}
                    onChange={(e) => setProdNameEn(e.target.value)}
                    placeholder="Product Name (EN)"
                    className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <input
                    value={prodNameNp}
                    onChange={(e) => setProdNameNp(e.target.value)}
                    placeholder="उत्पादन नाम (नेपाली)"
                    className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <select
                    value={prodCatId}
                    onChange={(e) => setProdCatId(e.target.value)}
                    className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    {productsData.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {bi(c.name)}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  required
                  value={prodSummaryEn}
                  onChange={(e) => setProdSummaryEn(e.target.value)}
                  placeholder="Short produce description & producer details"
                  className="w-full px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                />
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                  Add Product to Showcase
                </button>
              </form>

              <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                {productsData.products.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="text-sm font-bold">{bi(p.name)}</p>
                      <p className="text-[#202820]/65 dark:text-[#F2F5F1]/65">{bi(p.producerGroup)}</p>
                    </div>
                    <select
                      value={p.availabilityStatus}
                      onChange={async (e) => {
                        await apiRequest(`/admin/products/${p.id}`, {
                          method: 'PUT',
                          body: { availabilityStatus: e.target.value },
                        });
                        setToast('Availability status updated.');
                        await loadAdminData();
                      }}
                      className="px-2.5 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    >
                      <option value="in_season">In Season</option>
                      <option value="limited_stock">Limited Stock</option>
                      <option value="harvesting_soon">Harvesting Soon</option>
                      <option value="out_of_season">Out of Season</option>
                    </select>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3">
                <h3 className="text-sm font-bold">Wholesale Buyer Inquiries ({productsData.inquiries.length})</h3>
                <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                  {productsData.inquiries.map((inq) => (
                    <div key={inq.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold">
                          {inq.inquirerName} ({inq.organization}) — {bi(inq.productName)}
                        </p>
                        <p className="text-[#202820]/70 dark:text-[#F2F5F1]/70">
                          {inq.quantityNote} · {inq.phone} · {inq.email}
                        </p>
                      </div>
                      <select
                        value={inq.status}
                        onChange={async (e) => {
                          await apiRequest(`/admin/product-inquiries/${inq.id}`, {
                            method: 'PATCH',
                            body: { status: e.target.value },
                          });
                          await loadAdminData();
                        }}
                        className="px-2 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                      >
                        <option value="new">New</option>
                        <option value="responded">Responded</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'reports' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddReport}
                className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3"
              >
                <h2 className="text-base font-bold">Publish Statutory Report or Document</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    required
                    value={repTitleEn}
                    onChange={(e) => setRepTitleEn(e.target.value)}
                    placeholder="Document Title (EN)"
                    className="sm:col-span-2 px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <input
                    value={repFiscalYear}
                    onChange={(e) => setRepFiscalYear(e.target.value)}
                    placeholder="Fiscal Year (2083/84)"
                    className="px-3 py-2 rounded-lg text-xs font-mono-tabular bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <select
                    value={repVisibility}
                    onChange={(e) => setRepVisibility(e.target.value as 'public' | 'members_only' | 'internal')}
                    className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    <option value="public">Public</option>
                    <option value="members_only">Members Only</option>
                    <option value="internal">Internal</option>
                  </select>
                </div>
                <input
                  value={repTitleNp}
                  onChange={(e) => setRepTitleNp(e.target.value)}
                  placeholder="दस्तावेज शीर्षक (नेपाली)"
                  className="w-full px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                />
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                  Upload & Publish Document
                </button>
              </form>

              <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                {reports.map((r) => (
                  <div key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                    <div>
                      <p className="text-sm font-bold">{bi(r.title)}</p>
                      <p className="font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">
                        FY {r.fiscalYear} · {r.fileName}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={r.visibility}
                        onChange={async (e) => {
                          await apiRequest(`/admin/reports/${r.id}`, {
                            method: 'PUT',
                            body: { visibility: e.target.value },
                          });
                          setToast('Document visibility permission updated.');
                          await loadAdminData();
                        }}
                        className="px-2.5 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                      >
                        <option value="public">Public</option>
                        <option value="members_only">Members Only</option>
                        <option value="internal">Internal</option>
                      </select>
                      <select
                        value={r.status}
                        onChange={async (e) => {
                          await apiRequest(`/admin/reports/${r.id}`, {
                            method: 'PUT',
                            body: { status: e.target.value },
                          });
                          await loadAdminData();
                        }}
                        className="px-2.5 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'comms' && comms && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
                <h2 className="text-base font-bold">Member Complaints & Feedback Tickets</h2>
                {comms.complaints.map((c) => (
                  <div key={c.id} className="p-4 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-mono-tabular font-bold text-[#245B38] dark:text-[#A7D2AE]">
                        {c.ticketNo} · {c.memberCode || c.submitterName}
                      </span>
                      <span className="uppercase font-mono-tabular">{c.status}</span>
                    </div>
                    <p className="text-sm font-semibold">{c.subject}</p>
                    <p>{c.description}</p>
                    <div className="flex gap-2 pt-2">
                      <input
                        value={cmpReply[c.id] || ''}
                        onChange={(e) => setCmpReply((p) => ({ ...p, [c.id]: e.target.value }))}
                        placeholder="Write administrative reply..."
                        className="flex-1 px-3 py-1.5 rounded bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!cmpReply[c.id]?.trim()) return;
                          await apiRequest(`/admin/complaints/${c.id}/reply`, {
                            method: 'POST',
                            body: { message: cmpReply[c.id], status: 'resolved' },
                          });
                          setCmpReply((p) => ({ ...p, [c.id]: '' }));
                          setToast(`Replied and resolved ${c.ticketNo}.`);
                          await loadAdminData();
                        }}
                        className="px-3.5 py-1.5 rounded font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                      >
                        Reply & Resolve
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3">
                <h2 className="text-base font-bold">Public Contact Messages</h2>
                <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                  {comms.contactMessages.map((m) => (
                    <div key={m.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <p className="font-semibold">
                          {m.fullName} ({m.email}) — {m.subject}
                        </p>
                        <p className="text-[#202820]/75 dark:text-[#F2F5F1]/75 mt-0.5">{m.message}</p>
                      </div>
                      <select
                        value={m.status}
                        onChange={async (e) => {
                          await apiRequest(`/admin/contact-messages/${m.id}`, {
                            method: 'PATCH',
                            body: { status: e.target.value },
                          });
                          await loadAdminData();
                        }}
                        className="px-2 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                      >
                        <option value="unread">Unread</option>
                        <option value="replied">Replied</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'rbac' && rbac && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateUser}
                className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3"
              >
                <h2 className="text-base font-bold">Create Staff / Admin Account</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="Full Name"
                    className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <input
                    required
                    type="email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="staff@paurakhi.coop.np"
                    className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as RoleName)}
                    className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    {rbac.roles
                      .filter((r) => r.name !== 'Member')
                      .map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                  </select>
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                  Create User (Default Password: Password123!)
                </button>
              </form>

              <div className="rounded-xl overflow-x-auto bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#202820]/10 dark:border-[#F2F5F1]/10 text-[#202820]/65 dark:text-[#F2F5F1]/65">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Assigned Role</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                    {rbac.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 px-4 font-semibold">{bi(u.fullName)}</td>
                        <td className="py-3 px-4 font-mono-tabular">{u.email}</td>
                        <td className="py-3 px-4">
                          <select
                            value={u.role}
                            onChange={async (e) => {
                              await apiRequest(`/admin/users/${u.id}`, { method: 'PUT', body: { role: e.target.value } });
                              setToast(`Updated role for ${u.email}.`);
                              await loadAdminData();
                            }}
                            className="px-2 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                          >
                            {rbac.roles.map((r) => (
                              <option key={r.id} value={r.name}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 uppercase font-mono-tabular">{u.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3">
                <h3 className="text-sm font-bold">8-Role RBAC Matrix</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {rbac.roles.map((r) => (
                    <div key={r.id} className="p-3.5 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C]">
                      <p className="font-bold">{r.name}</p>
                      <p className="text-[#202820]/70 dark:text-[#F2F5F1]/70 mt-0.5">{bi(r.description)}</p>
                      <p className="font-mono-tabular text-[11px] text-[#245B38] dark:text-[#A7D2AE] mt-1.5">
                        {r.permissions.length ? r.permissions.join(' · ') : 'Member Portal Self-Service Only'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && settings && (
            <form
              onSubmit={handleSaveSettings}
              className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4 max-w-2xl"
            >
              <h2 className="text-base font-bold">Cooperative Website Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium mb-1">Cooperative Name (EN)</label>
                  <input
                    value={settings.cooperativeName.en}
                    onChange={(e) =>
                      setSettings({ ...settings, cooperativeName: { ...settings.cooperativeName, en: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">सहकारी नाम (नेपाली)</label>
                  <input
                    value={settings.cooperativeName.np}
                    onChange={(e) =>
                      setSettings({ ...settings, cooperativeName: { ...settings.cooperativeName, np: e.target.value } })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Official Phone</label>
                  <input
                    value={settings.phone}
                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Official Email</label>
                  <input
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
              </div>
              <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                Save Website Settings
              </button>
            </form>
          )}

          {tab === 'audit' && (
            <div className="rounded-xl overflow-x-auto bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#202820]/10 dark:border-[#F2F5F1]/10 text-[#202820]/65 dark:text-[#F2F5F1]/65">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor & Role</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 px-4 font-mono-tabular whitespace-nowrap">{formatDate(log.createdAt)}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {log.actorName} ({log.actorRole})
                      </td>
                      <td className="py-3 px-4 font-mono-tabular font-semibold text-[#245B38] dark:text-[#A7D2AE]">
                        {log.action}
                      </td>
                      <td className="py-3 px-4">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
