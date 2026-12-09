import React, { useState } from 'react';
import { apiRequest, ApiRequestError } from '../../lib/api.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useLanguage } from '../../contexts/LanguageContext.tsx';
import type { MemberRecord, MembershipApplication, ProfileChangeRequest } from '../../types/ecosystem.ts';

interface AdminMembershipPanelProps {
  applications: MembershipApplication[];
  members: MemberRecord[];
  changeRequests: ProfileChangeRequest[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminMembershipPanel({
  applications,
  members,
  changeRequests,
  onRefresh,
  onNotify,
}: AdminMembershipPanelProps) {
  const { hasPermission } = useAuth();
  const { lang, bi, formatDate, formatMoney } = useLanguage();
  const [subTab, setSubTab] = useState<'applications' | 'members' | 'requests'>('applications');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedApp, setSelectedApp] = useState<MembershipApplication | null>(applications[0] ?? null);
  const [reviewNote, setReviewNote] = useState('');
  const [busy, setBusy] = useState(false);

  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');

  const filteredApps =
    statusFilter === 'all' ? applications : applications.filter((a) => a.status === statusFilter);

  const handleAppAction = async (
    appId: string,
    action: 'review' | 'request-information' | 'approve' | 'reject'
  ) => {
    setBusy(true);
    try {
      const res = await apiRequest<{ application?: MembershipApplication; member?: MemberRecord } | MembershipApplication>(
        `/admin/membership-applications/${appId}/${action}`,
        {
          method: 'POST',
          body: { note: reviewNote || undefined },
        }
      );
      setReviewNote('');
      await onRefresh();
      if ('member' in res && res.member) {
        onNotify(`Approved! Official Member Code ${res.member.memberCode} generated.`);
        setSelectedApp(res.application ?? null);
      } else {
        onNotify(`Application status updated (${action}).`);
        setSelectedApp(res as MembershipApplication);
      }
    } catch (err) {
      onNotify(err instanceof ApiRequestError ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleMemberStatus = async (memberId: string, status: MemberRecord['status']) => {
    await apiRequest(`/admin/members/${memberId}`, { method: 'PUT', body: { status } });
    onNotify(`Member status updated to ${status}.`);
    await onRefresh();
  };

  const handleResolveChange = async (id: string, decision: 'approved' | 'rejected') => {
    await apiRequest(`/admin/profile-change-requests/${id}/resolve`, {
      method: 'POST',
      body: { decision },
    });
    onNotify(`Profile change request ${decision}.`);
    await onRefresh();
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/notifications/broadcast', {
      method: 'POST',
      body: {
        title: { en: broadcastTitle, np: broadcastTitle },
        message: { en: broadcastBody, np: broadcastBody },
      },
    });
    setBroadcastTitle('');
    setBroadcastBody('');
    onNotify('Notification broadcast to all cooperative members.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          <button
            type="button"
            onClick={() => setSubTab('applications')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              subTab === 'applications'
                ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
            }`}
          >
            {lang === 'np' ? 'सदस्यता आवेदन' : 'Applications'} ({applications.length})
          </button>
          {hasPermission('members.manage') && (
            <>
              <button
                type="button"
                onClick={() => setSubTab('members')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                  subTab === 'members'
                    ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                    : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
                }`}
              >
                {lang === 'np' ? 'सदस्य सूची' : 'Members Directory'} ({members.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab('requests')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                  subTab === 'requests'
                    ? 'bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]'
                    : 'text-[#202820]/75 dark:text-[#F2F5F1]/75'
                }`}
              >
                {lang === 'np' ? 'विवरण संशोधन अनुरोध' : 'Change Requests'} ({changeRequests.filter((r) => r.status === 'pending').length})
              </button>
            </>
          )}
        </div>
      </div>

      {subTab === 'applications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs font-medium bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
            >
              <option value="all">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="needs_information">Needs Information</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
              {filteredApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedApp(app)}
                  className={`w-full p-4 text-left transition-colors ${
                    selectedApp?.id === app.id ? 'bg-[#F6F8F3] dark:bg-[#17251C]' : ''
                  }`}
                >
                  <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                    {app.trackingCode} · {app.status.replace('_', ' ').toUpperCase()}
                  </p>
                  <p className="text-sm font-bold mt-0.5">{bi(app.applicantName)}</p>
                  <p className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65 mt-0.5">
                    {bi(app.municipality)}-{app.ward} · {app.initialSharesRequested} shares
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            {selectedApp ? (
              <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#202820]/10 dark:border-[#F2F5F1]/10">
                  <div>
                    <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                      {selectedApp.trackingCode} · {selectedApp.status.replace('_', ' ').toUpperCase()}
                    </p>
                    <h3 className="text-xl font-bold mt-1">{bi(selectedApp.applicantName)}</h3>
                    {selectedApp.assignedMemberCode && (
                      <p className="text-xs font-mono-tabular font-semibold text-[#245B38] dark:text-[#A7D2AE] mt-1">
                        Assigned Member Code: {selectedApp.assignedMemberCode}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-[#202820]/65 dark:text-[#F2F5F1]/65">
                    {formatDate(selectedApp.createdAt)}
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">Citizenship No.</dt>
                    <dd className="font-mono-tabular font-semibold">{selectedApp.citizenshipNo}</dd>
                  </div>
                  <div>
                    <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">Phone / Email</dt>
                    <dd className="font-mono-tabular">{selectedApp.phone} · {selectedApp.email}</dd>
                  </div>
                  <div>
                    <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">Address</dt>
                    <dd>
                      {bi(selectedApp.municipality)}-{selectedApp.ward}, {bi(selectedApp.district)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#202820]/60 dark:text-[#F2F5F1]/60">Requested Share Units</dt>
                    <dd className="font-mono-tabular font-semibold">{selectedApp.initialSharesRequested} units</dd>
                  </div>
                </dl>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold">Uploaded KYC Documents ({selectedApp.documents.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedApp.documents.map((d) => (
                      <span key={d.id} className="text-xs font-mono-tabular text-[#202820]/75 dark:text-[#F2F5F1]/75">
                        {d.fileName} ({d.fileSizeKb} KB)
                      </span>
                    ))}
                  </div>
                </div>

                {selectedApp.status !== 'approved' && selectedApp.status !== 'rejected' && selectedApp.status !== 'withdrawn' && (
                  <div className="p-4 rounded-lg bg-[#F6F8F3] dark:bg-[#17251C] space-y-3">
                    <textarea
                      rows={2}
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Reviewer decision note or requested clarification details..."
                      className="w-full px-3 py-2 rounded-lg text-xs bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                    />
                    <div className="flex flex-wrap gap-2">
                      {hasPermission('applications.review') && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleAppAction(selectedApp.id, 'review')}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#202820]/20 dark:border-[#F2F5F1]/20"
                          >
                            Mark Under Review
                          </button>
                          <button
                            type="button"
                            disabled={busy || !reviewNote.trim()}
                            onClick={() => void handleAppAction(selectedApp.id, 'request-information')}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#D5A52B] text-[#202820] disabled:opacity-50"
                          >
                            Request Info
                          </button>
                        </>
                      )}
                      {hasPermission('applications.approve') && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleAppAction(selectedApp.id, 'approve')}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                          >
                            Approve & Create Member
                          </button>
                          <button
                            type="button"
                            disabled={busy || !reviewNote.trim()}
                            onClick={() => void handleAppAction(selectedApp.id, 'reject')}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-red-400 text-red-700 dark:text-red-300 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-[#202820]/10 dark:border-[#F2F5F1]/10">
                  <p className="text-xs font-semibold">Review History</p>
                  {selectedApp.reviewHistory.map((r) => (
                    <div key={r.id} className="text-xs text-[#202820]/75 dark:text-[#F2F5F1]/75">
                      <span className="font-semibold">{r.action.toUpperCase()}</span> · {r.reviewerName} ({r.reviewerRole}) — {r.note}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 text-center text-xs">
                Select an application to review.
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'members' && (
        <div className="space-y-6">
          <div className="rounded-xl overflow-x-auto bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#202820]/10 dark:border-[#F2F5F1]/10 text-[#202820]/65 dark:text-[#F2F5F1]/65">
                <tr>
                  <th className="py-3 px-4">Member Code</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Municipality</th>
                  <th className="py-3 px-4 text-right">Shares</th>
                  <th className="py-3 px-4 text-right">Savings</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10">
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4 font-mono-tabular font-semibold">{m.memberCode}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{bi(m.fullName)}</p>
                      <p className="text-[11px] text-[#202820]/60 dark:text-[#F2F5F1]/60">{m.email}</p>
                    </td>
                    <td className="py-3 px-4">{bi(m.permanentAddress.municipality)}-{m.permanentAddress.ward}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular">{m.shareUnits}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular">{formatMoney(m.savingsBalanceNpr)}</td>
                    <td className="py-3 px-4 uppercase font-mono-tabular">{m.status}</td>
                    <td className="py-3 px-4 text-right">
                      <select
                        value={m.status}
                        onChange={(e) => void handleMemberStatus(m.id, e.target.value as MemberRecord['status'])}
                        className="px-2 py-1 rounded bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                        <option value="terminated">Terminated</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleBroadcast}
            className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10 space-y-3"
          >
            <h3 className="text-sm font-bold">Broadcast Notification to All Members</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                placeholder="Notification title"
                className="px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              />
              <input
                required
                value={broadcastBody}
                onChange={(e) => setBroadcastBody(e.target.value)}
                placeholder="Message to members..."
                className="sm:col-span-2 px-3 py-2 rounded-lg text-xs bg-[#F6F8F3] dark:bg-[#17251C] border border-[#202820]/15 dark:border-[#F2F5F1]/15"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]">
              Send Broadcast
            </button>
          </form>
        </div>
      )}

      {subTab === 'requests' && (
        <div className="divide-y divide-[#202820]/10 dark:divide-[#F2F5F1]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#22352A] border border-[#202820]/10 dark:border-[#F2F5F1]/10">
          {changeRequests.map((r) => (
            <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono-tabular text-[#245B38] dark:text-[#A7D2AE]">
                  {r.memberCode} · {bi(r.memberName)} · {r.status.toUpperCase()}
                </p>
                <p className="text-sm font-semibold">
                  Update {r.field}: {r.requestedValue}
                </p>
                <p className="text-xs text-[#202820]/70 dark:text-[#F2F5F1]/70">Reason: {r.reason}</p>
              </div>
              {r.status === 'pending' && (
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleResolveChange(r.id, 'approved')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#245B38] text-white dark:bg-[#A7D2AE] dark:text-[#17251C]"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleResolveChange(r.id, 'rejected')}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-red-400 text-red-700 dark:text-red-300"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
