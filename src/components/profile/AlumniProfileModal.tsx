import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  ExternalLink,
  Flag,
  GraduationCap,
  MapPin,
  MessageSquare,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  getNormalizedEntrepreneurStatus,
  getNormalizedHigherStudiesStatus,
  getUserBatchLabel,
  getVisibleFieldsForViewer,
} from '../../utils/alumniFilter';
import { Avatar, ModalSheet } from '../ui/Shared';

export const AlumniProfileModal: React.FC = () => {
  const {
    inspectedUserId,
    setInspectedUserId,
    users,
    mentors,
    currentUser,
    connections,
    opportunities,
    projects,
    messages,
    sendConnectionRequest,
    respondConnectionRequest,
    sendMessage,
    openChatWithUser,
    requestMentorship,
    reportContent,
    navigateTo,
  } = useApp();

  const [msgText, setMsgText] = useState('');
  const [msgSafetyAlert, setMsgSafetyAlert] = useState<{
    decision: 'WARNING' | 'BLOCKED';
    title: string;
    message: string;
  } | null>(null);
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [showMentorForm, setShowMentorForm] = useState(false);
  const [mentorTopic, setMentorTopic] = useState('');
  const [mentorReason, setMentorReason] = useState('');
  const [mentorDay, setMentorDay] = useState('Saturday');
  const [mentorSlot, setMentorSlot] = useState('06:30 PM IST');

  useEffect(() => {
    setMsgSafetyAlert(null);
    setMsgText('');
  }, [inspectedUserId]);

  const user = useMemo(
    () =>
      users.find((u) => u.id === inspectedUserId) ||
      mentors.find((m) => m.id === inspectedUserId) ||
      null,
    [users, mentors, inspectedUserId]
  );

  if (!user) return null;

  const conn = connections.find(
    (c) =>
      (c.fromUserId === currentUser.id && c.toUserId === user.id) ||
      (c.fromUserId === user.id && c.toUserId === currentUser.id)
  );

  // Mutual connections count
  const getAcceptedPeers = (uid: string) =>
    new Set(
      connections
        .filter((c) => c.status === 'accepted' && (c.fromUserId === uid || c.toUserId === uid))
        .map((c) => (c.fromUserId === uid ? c.toUserId : c.fromUserId))
    );

  const myPeers = getAcceptedPeers(currentUser.id);
  const theirPeers = getAcceptedPeers(user.id);
  const mutualCount = Array.from(myPeers).filter((id) => theirPeers.has(id)).length;

  const sharedOpps = opportunities.filter((o) => o.postedById === user.id);
  const sharedProjects = projects.filter((p) => p.ownerId === user.id);
  const thread = messages.filter(
    (m) =>
      (m.fromId === currentUser.id && m.toId === user.id) ||
      (m.fromId === user.id && m.toId === currentUser.id)
  );

  const handleSendMsg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() || isSendingMsg) return;
    setIsSendingMsg(true);
    const result = await sendMessage(user.id, msgText);
    setIsSendingMsg(false);
    if (result.ok) {
      setMsgSafetyAlert(null);
      setMsgText('');
    } else if (result.safety) {
      setMsgSafetyAlert(result.safety);
    }
  };

  const handleMentorBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mentorTopic.trim() || !mentorReason.trim()) return;
    requestMentorship({
      mentorId: user.id,
      topic: mentorTopic,
      reason: mentorReason,
      preferredDay: mentorDay,
      preferredTime: mentorSlot,
      mode: 'Online',
    });
    setShowMentorForm(false);
    setMentorTopic('');
    setMentorReason('');
  };

  return (
    <ModalSheet
      open={Boolean(user)}
      onClose={() => {
        setInspectedUserId(null);
        setShowMentorForm(false);
      }}
      title={user.fullName}
      subtitle={
        user.mentorType
          ? `${user.mentorType} · ${user.department} · ${user.experienceYears || 0} yrs exp`
          : `${user.role.toUpperCase()} · ${user.department} · Batch ${user.batchYear}`
      }
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Header Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-start gap-4">
            <Avatar user={user} size="xl" showVerified />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display font-bold text-lg text-[#0B1F3A]">{user.fullName}</h3>
                {user.verificationStatus === 'verified' && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                )}
              </div>
              {(() => {
                const visible = getVisibleFieldsForViewer(user, currentUser.role, currentUser.id);
                const batchLabel = getUserBatchLabel(user);
                return (
                  <>
                    <p className="text-sm text-slate-700 mt-0.5">
                      {user.role === 'alumni' && !visible.canSeeCompany
                        ? `${visible.designation || 'Alumnus'} · Company private`
                        : user.headline}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1.5">
                      {user.alumniId && <span>{user.alumniId}</span>}
                      {user.alumniId && <span aria-hidden="true">·</span>}
                      <span>{user.degree} · {user.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {user.mentorType
                          ? `${user.mentorType} · ${user.experienceYears || 0} yrs exp`
                          : user.role === 'alumni' && batchLabel
                          ? `Batch ${batchLabel} (Passing ${user.batchYear})`
                          : `Batch ${user.batchYear}`}
                      </span>
                      {visible.city && visible.canSeeMapPin && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {visible.city}, {visible.country}
                          </span>
                        </>
                      )}
                      {!visible.canSeeMapPin && user.role === 'alumni' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Location private</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{mutualCount} mutual connections</span>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>

          {user.id !== currentUser.id && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!conn && (
                <button
                  type="button"
                  onClick={() => sendConnectionRequest(user.id)}
                  className="px-3.5 py-2 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl hover:bg-[#132f57] flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Connect</span>
                </button>
              )}
              {conn?.status === 'pending' && conn.toUserId === currentUser.id && (
                <button
                  type="button"
                  onClick={() => respondConnectionRequest(conn.id, true)}
                  className="px-3.5 py-2 bg-[#0D9488] text-white text-xs font-medium rounded-xl flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Accept Request</span>
                </button>
              )}
              {conn?.status === 'pending' && conn.fromUserId === currentUser.id && (
                <span className="px-3 py-2 bg-slate-100 text-slate-600 text-xs font-medium rounded-xl">
                  Request Pending
                </span>
              )}
              {conn?.status === 'accepted' && (
                <span className="px-3 py-2 bg-[#0D9488]/10 text-[#0D9488] text-xs font-medium rounded-xl">
                  Connected
                </span>
              )}
              {user.isMentor && (
                <button
                  type="button"
                  onClick={() => setShowMentorForm((v) => !v)}
                  className="px-3.5 py-2 bg-[#0D9488] text-white text-xs font-medium rounded-xl hover:bg-[#0f766e] flex items-center gap-1.5"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Request Mentorship</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Inline Mentorship Request Drawer */}
        {showMentorForm && (
          <form
            onSubmit={handleMentorBook}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
          >
            <p className="font-display font-semibold text-sm text-[#0B1F3A]">
              Book Mentorship with {user.fullName}
            </p>
            <input
              type="text"
              required
              value={mentorTopic}
              onChange={(e) => setMentorTopic(e.target.value)}
              placeholder="Session topic (e.g., System Design & Referral Prep)"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <textarea
              required
              rows={2}
              value={mentorReason}
              onChange={(e) => setMentorReason(e.target.value)}
              placeholder="Explain your goal and questions for this mentorship session..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={mentorDay}
                onChange={(e) => setMentorDay(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              >
                {(user.availableDays && user.availableDays.length > 0
                  ? user.availableDays
                  : ['Wednesday', 'Saturday', 'Sunday']
                ).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={mentorSlot}
                onChange={(e) => setMentorSlot(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
              >
                {(user.availableSlots && user.availableSlots.length > 0
                  ? user.availableSlots
                  : ['06:30 PM IST', '08:00 PM IST']
                ).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowMentorForm(false)}
                className="px-3 py-1.5 text-xs text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#0B1F3A] text-white rounded-xl"
              >
                Send Request
              </button>
            </div>
          </form>
        )}

        {/* Bio & Skills */}
        <div>
          <h4 className="font-display font-semibold text-sm text-[#0B1F3A]">About</h4>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">{user.bio}</p>
          <p className="text-xs text-slate-500 mt-2">
            Skills: {user.skills.join(' · ')}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Focus Domains: {user.careerInterests.join(' · ')}
          </p>
          {(() => {
            const hsStatus = getNormalizedHigherStudiesStatus(user);
            const entStatus = getNormalizedEntrepreneurStatus(user);
            if (!user.industry && hsStatus === 'No' && entStatus === 'No') return null;
            return (
              <p className="text-xs text-slate-500 mt-1">
                {[
                  user.industry ? `Industry: ${user.industry}` : '',
                  hsStatus !== 'No'
                    ? `Higher Studies: ${hsStatus}${user.higherStudiesDetails ? ` (${user.higherStudiesDetails})` : ''}`
                    : '',
                  entStatus === 'Yes'
                    ? `Entrepreneur: Yes${user.startupName ? ` (${user.startupName})` : ''}`
                    : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            );
          })()}
        </div>

        {/* Career Journey */}
        {user.careerJourney && user.careerJourney.length > 0 && (
          <div>
            <h4 className="font-display font-semibold text-sm text-[#0B1F3A] mb-2">
              Career Journey
            </h4>
            <div className="space-y-2.5">
              {user.careerJourney.map((step, i) => (
                <div key={i} className="flex items-start gap-3 text-sm">
                  <Building2 className="w-4 h-4 text-[#0D9488] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium text-slate-900">
                      {step.role} · {step.company}
                    </p>
                    <p className="text-xs text-slate-500">
                      {step.period} · {step.location}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shared Opportunities & Projects */}
        {(sharedOpps.length > 0 || sharedProjects.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sharedOpps.length > 0 && (
              <div className="border border-slate-200 rounded-xl p-3">
                <p className="text-xs font-semibold text-[#0B1F3A] mb-1.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#0D9488]" />
                  Shared Opportunities ({sharedOpps.length})
                </p>
                {sharedOpps.slice(0, 2).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setInspectedUserId(null);
                      navigateTo('opportunities');
                    }}
                    className="block w-full text-left text-xs text-slate-600 hover:text-[#0D9488] truncate py-0.5"
                  >
                    {o.title} · {o.company}
                  </button>
                ))}
              </div>
            )}
            {sharedProjects.length > 0 && (
              <div className="border border-slate-200 rounded-xl p-3">
                <p className="text-xs font-semibold text-[#0B1F3A] mb-1.5">
                  Projects Led ({sharedProjects.length})
                </p>
                {sharedProjects.slice(0, 2).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setInspectedUserId(null);
                      navigateTo('community', 'projects');
                    }}
                    className="block w-full text-left text-xs text-slate-600 hover:text-[#0D9488] truncate py-0.5"
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Demo Direct Messaging (respects Data Sharing Consent & Limited visibility) */}
        {user.id !== currentUser.id &&
          user.privacy.allowDirectMessages &&
          user.dataSharingConsent !== false &&
          user.profileVisibility !== 'Limited' && (
          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h4 className="font-display font-semibold text-sm text-[#0B1F3A] flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#0D9488]" />
                <span>Direct Message</span>
              </h4>
              <button
                type="button"
                onClick={() => void openChatWithUser(user.id)}
                className="text-xs font-medium text-[#0D9488] hover:underline"
              >
                Open in Messages
              </button>
            </div>
            {thread.length > 0 && (
              <div className="bg-slate-50 rounded-xl p-3 mb-2.5 max-h-36 overflow-y-auto space-y-2">
                {thread.map((m) => (
                  <div
                    key={m.id}
                    className={`text-xs p-2 rounded-lg max-w-[85%] ${
                      m.fromId === currentUser.id
                        ? 'bg-[#0B1F3A] text-white ml-auto'
                        : 'bg-white border border-slate-200 text-slate-800'
                    }`}
                  >
                    <p>{m.text}</p>
                    <p className="text-[10px] opacity-70 mt-0.5">{m.timestamp}</p>
                  </div>
                ))}
              </div>
            )}
            {msgSafetyAlert && (
              <div
                role="alert"
                className={`mb-2.5 px-3 py-2.5 rounded-xl border flex items-start justify-between gap-2 text-xs ${
                  msgSafetyAlert.decision === 'BLOCKED'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-start gap-2">
                  {msgSafetyAlert.decision === 'BLOCKED' ? (
                    <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-bold">{msgSafetyAlert.title}</p>
                    <p className="mt-0.5">{msgSafetyAlert.message}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMsgSafetyAlert(null)}
                  aria-label="Dismiss safety notice"
                  className="p-0.5 rounded hover:bg-black/5 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <form onSubmit={handleSendMsg} className="flex gap-2">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder={`Message ${user.fullName.split(' ')[0]} (demo inbox)...`}
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                disabled={!msgText.trim() || isSendingMsg}
                className="px-3.5 py-2 bg-[#0D9488] disabled:opacity-50 text-white text-xs font-medium rounded-xl hover:bg-[#0f766e] flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        )}

        {/* Privacy & Safety Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            {user.linkedinUrl && (
              <span className="inline-flex items-center gap-1 text-slate-600">
                <ExternalLink className="w-3 h-3" />
                LinkedIn Connected
              </span>
            )}
            <span>Email &amp; phone protected by MSGI privacy</span>
          </div>
          {user.id !== currentUser.id && (
            <button
              type="button"
              onClick={() =>
                reportContent('user', user.id, user.fullName, 'Profile verification review requested')
              }
              className="text-slate-400 hover:text-red-600 inline-flex items-center gap-1"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report</span>
            </button>
          )}
        </div>
      </div>
    </ModalSheet>
  );
};
