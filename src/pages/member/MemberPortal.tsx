import React, { useCallback, useEffect, useState } from 'react';
import { Bell, FileText, LayoutDashboard, LogOut, MessageSquare, Settings, ShieldCheck, User } from 'lucide-react';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type {
  ComplaintItem,
  EventItem,
  MemberDocument,
  MemberRecord,
  MembershipType,
  NoticeItem,
  NotificationItem,
  ProfileChangeRequest,
  ReportDocument,
} from '../../types/ecosystem.ts';

interface MemberDashboardPayload {
  member: MemberRecord;
  membershipType: MembershipType | null;
  applicationStatus: string;
  unreadNotificationsCount: number;
  recentNotices: NoticeItem[];
  upcomingEvents: EventItem[];
  complaintsSummary: { total: number; open: number };
}

export function MemberPortal() {
  const { user, member, loading, login, logout, refreshUser } = useAuth();
  const { lang, bi, formatDate, formatMoney } = useLanguage();

  const [tab, setTab] = useState<'dashboard' | 'profile' | 'documents' | 'notifications' | 'complaints' | 'settings'>('dashboard');
  const [email, setEmail] = useState('sita.gurung@paurakhi.coop.np');
  const [password, setPassword] = useState('Password123!');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [dash, setDash] = useState<MemberDashboardPayload | null>(null);
  const [changeRequests, setChangeRequests] = useState<ProfileChangeRequest[]>([]);
  const [personalDocs, setPersonalDocs] = useState<MemberDocument[]>([]);
  const [coopDocs, setCoopDocs] = useState<ReportDocument[]>([]);
  const [notifications, setNotifications] = useState<(NotificationItem & { read: boolean })[]>([]);
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Forms
  const [phoneInput, setPhoneInput] = useState('');
  const [changeField, setChangeField] = useState<'address' | 'phone' | 'citizenship' | 'occupation'>('address');
  const [changeValue, setChangeValue] = useState('');
  const [changeReason, setChangeReason] = useState('');

  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocFile, setNewDocFile] = useState('');

  const [cmpSubject, setCmpSubject] = useState('');
  const [cmpCategory, setCmpCategory] = useState<'service' | 'account' | 'agriculture' | 'governance' | 'feedback'>('agriculture');
  const [cmpDesc, setCmpDesc] = useState('');
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const loadMemberData = useCallback(async () => {
    if (!user?.memberId) return;
    try {
      const [d, p, docs, notifs, cmps] = await Promise.all([
        apiRequest<MemberDashboardPayload>('/member/dashboard'),
        apiRequest<{ member: MemberRecord; changeRequests: ProfileChangeRequest[] }>('/member/profile'),
        apiRequest<{ personalDocuments: MemberDocument[]; cooperativeDocuments: ReportDocument[] }>('/member/documents'),
        apiRequest<(NotificationItem & { read: boolean })[]>('/member/notifications'),
        apiRequest<ComplaintItem[]>('/member/complaints'),
      ]);
      setDash(d);
      setChangeRequests(p.changeRequests);
      setPhoneInput(p.member.phone);
      setPersonalDocs(docs.personalDocuments);
      setCoopDocs(docs.cooperativeDocuments);
      setNotifications(notifs);
      setComplaints(cmps);
    } catch {
      // Handled by auth state
    }
  }, [user?.memberId]);

  useEffect(() => {
    void loadMemberData();
  }, [loadMemberData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setAuthBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setLoginError(err instanceof ApiRequestError ? err.message : 'Sign in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setLoginError(null);
    setAuthBusy(true);
    try {
      await login(demoEmail, 'Password123!');
    } catch (err) {
      setLoginError(err instanceof ApiRequestError ? err.message : 'Sign in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#202820]/70 dark:text-[#F2F5F1]/70">
        Loading Member Portal...
      </div>
    );
  }

  if (!user || !user.memberId) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-7 p-6 sm:p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">members.paurakhi.coop.np</p>
            <h1 className="text-2xl font-bold text-[#202820] dark:text-[#F2F5F1] mt-1">
              {lang === 'np' ? 'पौरखी सदस्य पोर्टल लग-इन' : 'Paurakhi Member Portal Sign In'}
            </h1>
            <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 mt-1">
              {lang === 'np'
                ? 'तपाईंको सदस्यता विवरण, व्यक्तिगत कागजात र गुनासोहरू सुरक्षित रूपमा हेर्नुहोस्।'
                : 'Access your private membership profile, share capital ledger, documents, and notifications.'}
            </p>
          </div>

          {user && !user.memberId && (
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3">
              <span>
                Signed in as {user.role} ({user.email}) without a linked member profile. Sign in with a Member account below.
              </span>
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
              <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'सदस्य इमेल' : 'Member Email'}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'पासवर्ड' : 'Password'}</label>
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
              disabled={authBusy}
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
            >
              {authBusy ? (lang === 'np' ? 'प्रवेश हुँदै...' : 'Signing In...') : lang === 'np' ? 'लग-इन गर्नुहोस्' : 'Sign In to Member Portal'}
            </button>
          </form>
        </div>

        <div className="md:col-span-5 p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#245B38] dark:text-[#A7D2AE]">
            <ShieldCheck className="w-4 h-4" />
            <span>{lang === 'np' ? 'डेमो सदस्य खाताहरू' : 'Demo Member Accounts'}</span>
          </div>
          <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/75 leading-relaxed">
            {lang === 'np'
              ? 'प्रत्येक सदस्यले केवल आफ्नै निजी अभिलेख, कागजात र गुनासो मात्र हेर्न सक्छन्।'
              : 'Member data isolation is enforced on the backend: each member sees only their own records and private KYC documents.'}
          </p>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => void quickDemoLogin('sita.gurung@paurakhi.coop.np')}
              className="w-full p-3 rounded-lg text-left bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/10 dark:border-[#F2F5F1]/10 hover:border-[#245B38]"
            >
              <p className="text-xs font-bold">Sita Maya Gurung · PRK-2081-0142</p>
              <p className="text-[11px] font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">sita.gurung@paurakhi.coop.np</p>
            </button>
            <button
              type="button"
              onClick={() => void quickDemoLogin('ram.karki@paurakhi.coop.np')}
              className="w-full p-3 rounded-lg text-left bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/10 dark:border-[#F2F5F1]/10 hover:border-[#245B38]"
            >
              <p className="text-xs font-bold">Ram Chandra Karki · PRK-2081-0189</p>
              <p className="text-[11px] font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">ram.karki@paurakhi.coop.np</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeMember = dash?.member || member;
  const navItems = [
    { id: 'dashboard' as const, label: lang === 'np' ? 'ड्यासबोर्ड' : 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile' as const, label: lang === 'np' ? 'मेरो प्रोफाइल' : 'My Profile', icon: <User className="w-4 h-4" /> },
    { id: 'documents' as const, label: lang === 'np' ? 'मेरा कागजात' : 'My Documents', icon: <FileText className="w-4 h-4" /> },
    {
      id: 'notifications' as const,
      label: `${lang === 'np' ? 'सूचनाहरू' : 'Notifications'} (${notifications.filter((n) => !n.read).length})`,
      icon: <Bell className="w-4 h-4" />,
    },
    { id: 'complaints' as const, label: lang === 'np' ? 'गुनासो र सुझाव' : 'Complaints & Feedback', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings' as const, label: lang === 'np' ? 'खाता सेटिङ' : 'Account Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/member/profile', { method: 'PUT', body: { phone: phoneInput } });
    setStatusMessage(lang === 'np' ? 'सम्पर्क नम्बर अद्यावधिक भयो।' : 'Contact phone updated.');
    await refreshUser();
    await loadMemberData();
  };

  const handleRequestChange = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/member/profile-change-requests', {
      method: 'POST',
      body: { field: changeField, requestedValue: changeValue, reason: changeReason },
    });
    setChangeValue('');
    setChangeReason('');
    setStatusMessage(lang === 'np' ? 'प्रोफाइल संशोधन अनुरोध प्रशासनमा पठाइयो।' : 'Profile change request submitted for admin approval.');
    await loadMemberData();
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/member/documents', {
      method: 'POST',
      body: { title: { en: newDocTitle, np: newDocTitle }, fileName: newDocFile, docType: 'other' },
    });
    setNewDocTitle('');
    setNewDocFile('');
    setStatusMessage(lang === 'np' ? 'निजी कागजात सुरक्षित गरियो।' : 'Private document saved.');
    await loadMemberData();
  };

  const handleMarkRead = async (id: string) => {
    await apiRequest(`/member/notifications/${id}/read`, { method: 'PATCH' });
    await loadMemberData();
  };

  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/member/complaints', {
      method: 'POST',
      body: { subject: cmpSubject, category: cmpCategory, description: cmpDesc },
    });
    setCmpSubject('');
    setCmpDesc('');
    setStatusMessage(lang === 'np' ? 'गुनासो / सुझाव दर्ता भयो।' : 'Complaint / feedback ticket submitted.');
    await loadMemberData();
  };

  const handleReplyComplaint = async (id: string) => {
    const msg = replyText[id]?.trim();
    if (!msg) return;
    await apiRequest(`/member/complaints/${id}/replies`, { method: 'POST', body: { message: msg } });
    setReplyText((prev) => ({ ...prev, [id]: '' }));
    await loadMemberData();
  };

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/change-password', { method: 'POST', body: { currentPassword: currPass, newPassword: newPass } });
      setCurrPass('');
      setNewPass('');
      setStatusMessage(lang === 'np' ? 'पासवर्ड सफलतापूर्वक परिवर्तन भयो।' : 'Password updated successfully.');
    } catch (err) {
      setStatusMessage(err instanceof ApiRequestError ? err.message : 'Unable to change password.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-1">
            <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
              {activeMember?.memberCode || 'PRK-MEMBER'}
            </p>
            <p className="text-base font-bold text-[#202820] dark:text-[#F2F5F1]">{bi(user.fullName)}</p>
            <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{user.email}</p>
          </div>

          <nav className="p-2 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setStatusMessage(null);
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
              <span>{lang === 'np' ? 'लग-आउट' : 'Sign Out'}</span>
            </button>
          </nav>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 space-y-6">
          {statusMessage && (
            <div className="p-3.5 rounded-lg bg-[#245B38]/10 dark:bg-[#A7D2AE]/15 border border-[#245B38]/30 dark:border-[#A7D2AE]/30 text-xs font-medium text-[#245B38] dark:text-[#A7D2AE]">
              {statusMessage}
            </div>
          )}

          {tab === 'dashboard' && activeMember && dash && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{lang === 'np' ? 'सदस्यता अवस्था' : 'Membership Status'}</p>
                  <p className="text-lg font-bold text-[#245B38] dark:text-[#A7D2AE] mt-1 uppercase">{activeMember.status}</p>
                  <p className="text-xs font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65 mt-1">{activeMember.memberCode}</p>
                </div>
                <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{lang === 'np' ? 'शेयर पूँजी' : 'Share Capital'}</p>
                  <p className="text-lg font-bold font-mono-tabular mt-1">{formatMoney(activeMember.shareCapitalNpr)}</p>
                  <p className="text-xs font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65 mt-1">{activeMember.shareUnits} units</p>
                </div>
                <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{lang === 'np' ? 'बचत मौज्दात' : 'Savings Balance'}</p>
                  <p className="text-lg font-bold font-mono-tabular mt-1">{formatMoney(activeMember.savingsBalanceNpr)}</p>
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65 mt-1">
                    {lang === 'np' ? 'सदस्य मिति:' : 'Joined:'} {formatDate(activeMember.joinedDate)}
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{lang === 'np' ? 'नपढिएका सूचना' : 'Unread Notifications'}</p>
                  <p className="text-lg font-bold font-mono-tabular mt-1">{dash.unreadNotificationsCount}</p>
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65 mt-1">
                    {lang === 'np' ? 'खुला गुनासो:' : 'Open Tickets:'} {dash.complaintsSummary.open}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
                  <h2 className="text-base font-bold">{lang === 'np' ? 'पछिल्ला घोषणाहरू' : 'Recent Announcements'}</h2>
                  <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                    {dash.recentNotices.map((n) => (
                      <div key={n.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                          {n.noticeNo} · {formatDate(n.publishedAt)}
                        </p>
                        <p className="text-sm font-semibold">{bi(n.title)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
                  <h2 className="text-base font-bold">{lang === 'np' ? 'आगामी कार्यक्रमहरू' : 'Upcoming Cooperative Events'}</h2>
                  <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                    {dash.upcomingEvents.map((e) => (
                      <div key={e.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                          {formatDate(e.eventDate)} · {e.timeRange}
                        </p>
                        <p className="text-sm font-semibold">{bi(e.title)}</p>
                        <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{bi(e.location)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'profile' && activeMember && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
                <h2 className="text-lg font-bold">{lang === 'np' ? 'मेरो सदस्यता विवरण' : 'Membership & Personal Profile'}</h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'सदस्य कोड' : 'Member Code'}</dt>
                    <dd className="font-mono-tabular font-semibold">{activeMember.memberCode}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'नागरिकता नं.' : 'Citizenship No.'}</dt>
                    <dd className="font-mono-tabular font-semibold">{activeMember.citizenshipNo}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'स्थायी ठेगाना' : 'Permanent Address'}</dt>
                    <dd>
                      {bi(activeMember.permanentAddress.municipality)}-{activeMember.permanentAddress.ward},{' '}
                      {bi(activeMember.permanentAddress.district)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#202820]/60 dark:text-[#F2F5F1]/60">{lang === 'np' ? 'पेशा' : 'Occupation'}</dt>
                    <dd>{bi(activeMember.occupation)}</dd>
                  </div>
                </dl>

                <form onSubmit={handleSavePhone} className="pt-4 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 flex flex-wrap items-end gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'सम्पर्क मोबाइल नं.' : 'Direct Contact Phone'}</label>
                    <input
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="px-3 py-2 rounded-lg text-sm font-mono-tabular bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                    {lang === 'np' ? 'फोन अद्यावधिक गर्नुहोस्' : 'Save Contact Phone'}
                  </button>
                </form>
              </div>

              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
                <h3 className="text-base font-bold">
                  {lang === 'np' ? 'प्रशासन स्वीकृति आवश्यक विवरण संशोधन अनुरोध' : 'Request Sensitive Profile / Address Change'}
                </h3>
                <form onSubmit={handleRequestChange} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={changeField}
                    onChange={(e) => setChangeField(e.target.value as 'address' | 'phone' | 'citizenship' | 'occupation')}
                    className="px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    <option value="address">{lang === 'np' ? 'ठेगाना' : 'Address / Tole'}</option>
                    <option value="occupation">{lang === 'np' ? 'पेशा' : 'Occupation'}</option>
                    <option value="citizenship">{lang === 'np' ? 'नागरिकता विवरण' : 'Citizenship No.'}</option>
                  </select>
                  <input
                    required
                    value={changeValue}
                    onChange={(e) => setChangeValue(e.target.value)}
                    placeholder={lang === 'np' ? 'नयाँ विवरण' : 'New requested value'}
                    className="px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <input
                    required
                    value={changeReason}
                    onChange={(e) => setChangeReason(e.target.value)}
                    placeholder={lang === 'np' ? 'कारण' : 'Reason for update'}
                    className="px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <div className="sm:col-span-3">
                    <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                      {lang === 'np' ? 'संशोधन अनुरोध पठाउनुहोस्' : 'Submit Change Request'}
                    </button>
                  </div>
                </form>

                {changeRequests.length > 0 && (
                  <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 pt-2">
                    {changeRequests.map((r) => (
                      <div key={r.id} className="py-2.5 text-xs flex items-center justify-between gap-4">
                        <span>
                          <strong>{r.field}</strong> → {r.requestedValue}
                        </span>
                        <span className="font-mono-tabular uppercase text-[#245B38] dark:text-[#A7D2AE]">{r.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'documents' && (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
                <h2 className="text-lg font-bold">{lang === 'np' ? 'मेरा निजी कागजातहरू' : 'My Private Documents'}</h2>
                <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                  {personalDocs.map((doc) => (
                    <div key={doc.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold">{bi(doc.title)}</p>
                        <p className="text-xs font-mono-tabular text-[#202820]/65 dark:text-[#F2F5F1]/65">
                          {doc.fileName} · {doc.verified ? 'Verified' : 'Pending Verification'} · Private
                        </p>
                      </div>
                      <span className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">{formatDate(doc.uploadedAt)}</span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleUploadDoc} className="pt-4 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    placeholder={lang === 'np' ? 'कागजातको शीर्षक' : 'Document title'}
                    className="px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <input
                    required
                    value={newDocFile}
                    onChange={(e) => setNewDocFile(e.target.value)}
                    placeholder="e.g. ward_verification_2083.pdf"
                    className="px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                    {lang === 'np' ? 'कागजात थप्नुहोस्' : 'Upload Private Document'}
                  </button>
                </form>
              </div>

              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3">
                <h3 className="text-base font-bold">{lang === 'np' ? 'सदस्य-मात्र सहकारी प्रतिवेदन' : 'Members-Only & Official Documents'}</h3>
                <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                  {coopDocs.map((doc) => (
                    <div key={doc.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <p className="text-sm font-semibold">{bi(doc.title)}</p>
                        <p className="text-[#202820]/65 dark:text-[#F2F5F1]/65">
                          FY {doc.fiscalYear} · {doc.visibility.replace('_', ' ')} · {doc.fileSize}
                        </p>
                      </div>
                      <span className="font-mono-tabular">{doc.fileName}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4">
              <h2 className="text-lg font-bold">{lang === 'np' ? 'सूचना केन्द्र' : 'Notifications'}</h2>
              <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                {notifications.map((n) => (
                  <div key={n.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">{bi(n.title)}</p>
                      <p className="text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75">{bi(n.message)}</p>
                      <p className="text-[11px] text-[#202820]/60 dark:text-[#F2F5F1]/60">{formatDate(n.createdAt)}</p>
                    </div>
                    {!n.read ? (
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(n.id)}
                        className="px-3 py-1 rounded-lg text-xs font-medium border border-[#245B38] dark:border-[#A7D2AE] text-[#245B38] dark:text-[#A7D2AE] shrink-0"
                      >
                        {lang === 'np' ? 'पढियो' : 'Mark Read'}
                      </button>
                    ) : (
                      <span className="text-xs text-[#202820]/50 dark:text-[#F2F5F1]/50 shrink-0">{lang === 'np' ? 'पढिएको' : 'Read'}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'complaints' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateComplaint}
                className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-4"
              >
                <h2 className="text-lg font-bold">{lang === 'np' ? 'नयाँ गुनासो वा सुझाव दर्ता' : 'Submit Complaint or Feedback'}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    value={cmpSubject}
                    onChange={(e) => setCmpSubject(e.target.value)}
                    placeholder={lang === 'np' ? 'विषय' : 'Subject'}
                    className="sm:col-span-2 px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                  <select
                    value={cmpCategory}
                    onChange={(e) => setCmpCategory(e.target.value as typeof cmpCategory)}
                    className="px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  >
                    <option value="agriculture">{lang === 'np' ? 'कृषि / शीतभण्डार' : 'Agriculture'}</option>
                    <option value="account">{lang === 'np' ? 'खाता / शेयर' : 'Account / Shares'}</option>
                    <option value="service">{lang === 'np' ? 'सेवा' : 'Service'}</option>
                    <option value="feedback">{lang === 'np' ? 'सुझाव' : 'Feedback'}</option>
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={cmpDesc}
                  onChange={(e) => setCmpDesc(e.target.value)}
                  placeholder={lang === 'np' ? 'विस्तृत विवरण लेख्नुहोस्...' : 'Describe your inquiry or feedback...'}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                />
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                  {lang === 'np' ? 'टिकट पेश गर्नुहोस्' : 'Submit Ticket'}
                </button>
              </form>

              <div className="space-y-4">
                {complaints.map((c) => (
                  <div
                    key={c.id}
                    className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                        {c.ticketNo} · {c.status.replace('_', ' ').toUpperCase()}
                      </p>
                      <span className="text-xs text-[#202820]/60 dark:text-[#F2F5F1]/60">{formatDate(c.updatedAt)}</span>
                    </div>
                    <h3 className="text-base font-bold">{c.subject}</h3>
                    <p className="text-sm text-[#202820]/80 dark:text-[#F2F5F1]/80">{c.description}</p>

                    {c.replies.length > 0 && (
                      <div className="pt-3 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-2">
                        {c.replies.map((r) => (
                          <div key={r.id} className="p-3 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] text-xs">
                            <p className="font-semibold">
                              {r.senderName} ({r.senderRole})
                            </p>
                            <p className="mt-1">{r.message}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <input
                        value={replyText[c.id] || ''}
                        onChange={(e) => setReplyText((prev) => ({ ...prev, [c.id]: e.target.value }))}
                        placeholder={lang === 'np' ? 'थप जवाफ लेख्नुहोस्...' : 'Write a follow-up reply...'}
                        className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                      />
                      <button
                        type="button"
                        onClick={() => void handleReplyComplaint(c.id)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                      >
                        {lang === 'np' ? 'पठाउनुहोस्' : 'Reply'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 max-w-md space-y-4">
              <h2 className="text-lg font-bold">{lang === 'np' ? 'पासवर्ड परिवर्तन गर्नुहोस्' : 'Change Portal Password'}</h2>
              <form onSubmit={handleChangePass} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'हालको पासवर्ड' : 'Current Password'}</label>
                  <input
                    type="password"
                    required
                    value={currPass}
                    onChange={(e) => setCurrPass(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{lang === 'np' ? 'नयाँ पासवर्ड (कम्तीमा ८ अक्षर)' : 'New Password (min 8 chars)'}</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                  />
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
                  {lang === 'np' ? 'पासवर्ड अद्यावधिक गर्नुहोस्' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
