import React, { useMemo, useState } from 'react';
import {
  Check,
  GraduationCap,
  Lock,
  LogOut,
  MessageSquare,
  RotateCcw,
  Send,
  Shield,
  UserCheck,
  Users,
} from 'lucide-react';
import { ALL_SKILLS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { AdminDashboard } from '../admin/AdminDashboard';
import { MentorConnectView } from '../mentors/MentorConnectView';
import { Avatar, EmptyState } from '../ui/Shared';

export const ProfileView: React.FC = () => {
  const {
    currentUser,
    users,
    connections,
    messages,
    profileSubTab,
    setProfileSubTab,
    updateCurrentUser,
    respondConnectionRequest,
    sendMessage,
    setInspectedUserId,
    logoutToAuth,
    resetDemoData,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [headlineDraft, setHeadlineDraft] = useState(currentUser.headline);
  const [bioDraft, setBioDraft] = useState(currentUser.bio);
  const [companyDraft, setCompanyDraft] = useState(currentUser.company || '');
  const [roleDraft, setRoleDraft] = useState(currentUser.jobRole || '');
  const [cityDraft, setCityDraft] = useState(currentUser.city || '');
  const [countryDraft, setCountryDraft] = useState(currentUser.country || '');
  const [goalDraft, setGoalDraft] = useState(currentUser.careerGoal || '');
  const [skillsDraft, setSkillsDraft] = useState<string[]>(currentUser.skills);

  // Messaging state
  const [activePeerId, setActivePeerId] = useState<string>('AL001');
  const [chatText, setChatText] = useState('');

  const incomingConnections = useMemo(
    () => connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending'),
    [connections, currentUser.id]
  );

  const acceptedConnections = useMemo(
    () =>
      connections.filter(
        (c) =>
          c.status === 'accepted' &&
          (c.fromUserId === currentUser.id || c.toUserId === currentUser.id)
      ),
    [connections, currentUser.id]
  );

  const chatPeers = useMemo(() => {
    const peerIds = new Set<string>();
    acceptedConnections.forEach((c) => {
      peerIds.add(c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId);
    });
    messages.forEach((m) => {
      if (m.fromId === currentUser.id) peerIds.add(m.toId);
      if (m.toId === currentUser.id) peerIds.add(m.fromId);
    });
    return Array.from(peerIds)
      .map((id) => users.find((u) => u.id === id))
      .filter(Boolean);
  }, [acceptedConnections, messages, currentUser.id, users]);

  const activeThread = useMemo(
    () =>
      messages.filter(
        (m) =>
          (m.fromId === currentUser.id && m.toId === activePeerId) ||
          (m.fromId === activePeerId && m.toId === currentUser.id)
      ),
    [messages, currentUser.id, activePeerId]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      headline: headlineDraft,
      bio: bioDraft,
      company: companyDraft || undefined,
      jobRole: roleDraft || undefined,
      city: cityDraft || undefined,
      country: countryDraft || undefined,
      careerGoal: goalDraft || undefined,
      skills: skillsDraft,
    });
    setEditing(false);
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#0B1F3A]">
            {profileSubTab === 'mentors'
              ? 'Mentor Connect'
              : profileSubTab === 'admin'
              ? 'Admin Console'
              : 'Profile & Network'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your institutional profile, connections, mentorships, and privacy settings
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto no-scrollbar max-w-full">
          {[
            { id: 'overview' as const, label: 'My Profile' },
            {
              id: 'connections' as const,
              label: `Connections (${acceptedConnections.length})`,
            },
            { id: 'mentors' as const, label: 'Mentor Connect' },
            { id: 'messages' as const, label: 'Messages' },
            ...(currentUser.role === 'admin'
              ? [{ id: 'admin' as const, label: 'Admin Console' }]
              : []),
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setProfileSubTab(t.id)}
              className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                profileSubTab === t.id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {profileSubTab === 'mentors' && <MentorConnectView />}
      {profileSubTab === 'admin' && <AdminDashboard />}

      {profileSubTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            {/* Profile Card */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar user={currentUser} size="xl" showVerified />
                  <div>
                    <h2 className="font-display font-bold text-xl text-[#0B1F3A]">
                      {currentUser.fullName}
                    </h2>
                    <p className="text-sm text-slate-600">{currentUser.headline}</p>
                    <p className="text-xs text-slate-500 mt-1 capitalize">
                      {currentUser.role} · {currentUser.department} · Batch {currentUser.batchYear} ·{' '}
                      {currentUser.verificationStatus}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHeadlineDraft(currentUser.headline);
                    setBioDraft(currentUser.bio);
                    setCompanyDraft(currentUser.company || '');
                    setRoleDraft(currentUser.jobRole || '');
                    setCityDraft(currentUser.city || '');
                    setCountryDraft(currentUser.country || '');
                    setGoalDraft(currentUser.careerGoal || '');
                    setSkillsDraft(currentUser.skills);
                    setEditing((v) => !v);
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-[#0B1F3A] text-white rounded-xl self-start"
                >
                  {editing ? 'Cancel Edit' : 'Edit Profile'}
                </button>
              </div>

              {editing ? (
                <form onSubmit={handleSaveProfile} className="mt-5 pt-5 border-t border-slate-100 space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Headline</label>
                    <input
                      type="text"
                      value={headlineDraft}
                      onChange={(e) => setHeadlineDraft(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Bio</label>
                    <textarea
                      rows={3}
                      value={bioDraft}
                      onChange={(e) => setBioDraft(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                    />
                  </div>
                  {currentUser.role === 'alumni' && (
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={companyDraft}
                        onChange={(e) => setCompanyDraft(e.target.value)}
                        placeholder="Company"
                        className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                      />
                      <input
                        type="text"
                        value={roleDraft}
                        onChange={(e) => setRoleDraft(e.target.value)}
                        placeholder="Job Role"
                        className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                      />
                      <input
                        type="text"
                        value={cityDraft}
                        onChange={(e) => setCityDraft(e.target.value)}
                        placeholder="City"
                        className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                      />
                      <input
                        type="text"
                        value={countryDraft}
                        onChange={(e) => setCountryDraft(e.target.value)}
                        placeholder="Country"
                        className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                      />
                    </div>
                  )}
                  {currentUser.role === 'student' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Career Goal
                      </label>
                      <input
                        type="text"
                        value={goalDraft}
                        onChange={(e) => setGoalDraft(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Skills</label>
                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                      {ALL_SKILLS.map((s) => {
                        const active = skillsDraft.includes(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() =>
                              setSkillsDraft((prev) =>
                                prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                              )
                            }
                            className={`px-2.5 py-1 text-xs rounded-lg border flex items-center gap-1 ${
                              active
                                ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                            <span>{s}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#0D9488] text-white text-xs font-semibold rounded-xl"
                  >
                    Save Changes
                  </button>
                </form>
              ) : (
                <div className="mt-5 pt-5 border-t border-slate-100 space-y-3 text-sm">
                  <p className="text-slate-700 leading-relaxed">{currentUser.bio}</p>
                  <p className="text-xs text-slate-500">
                    Skills: {currentUser.skills.join(' · ')}
                  </p>
                  <p className="text-xs text-slate-500">
                    Career Domains: {currentUser.careerInterests.join(' · ')}
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Privacy & Account Controls */}
          <div className="space-y-4">
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#0B1F3A] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#0D9488]" />
                <span>Privacy &amp; Visibility</span>
              </h3>

              <label className="flex items-center justify-between gap-3 text-xs text-slate-700 py-1 cursor-pointer">
                <span>Show city pin on Global Map</span>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.showOnMap}
                  onChange={(e) =>
                    updateCurrentUser({
                      privacy: { ...currentUser.privacy, showOnMap: e.target.checked },
                    })
                  }
                  className="accent-[#0D9488]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-slate-700 py-1 cursor-pointer">
                <span>Allow direct member messages</span>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.allowDirectMessages}
                  onChange={(e) =>
                    updateCurrentUser({
                      privacy: { ...currentUser.privacy, allowDirectMessages: e.target.checked },
                    })
                  }
                  className="accent-[#0D9488]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 text-xs text-slate-700 py-1 cursor-pointer">
                <span>Hide contact details until approved</span>
                <input
                  type="checkbox"
                  checked={currentUser.privacy.showMentorshipContactOnlyWhenApproved}
                  onChange={(e) =>
                    updateCurrentUser({
                      privacy: {
                        ...currentUser.privacy,
                        showMentorshipContactOnlyWhenApproved: e.target.checked,
                      },
                    })
                  }
                  className="accent-[#0D9488]"
                />
              </label>
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
              <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
                Session Management
              </h3>
              <button
                type="button"
                onClick={logoutToAuth}
                className="w-full py-2.5 px-3 bg-slate-100 hover:bg-red-50 hover:text-red-700 text-[#0B1F3A] text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="w-full py-2.5 px-3 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-xl flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Dataset</span>
              </button>
            </section>
          </div>
        </div>
      )}

      {profileSubTab === 'connections' && (
        <div className="space-y-5">
          {incomingConnections.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
                Pending Connection Requests ({incomingConnections.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {incomingConnections.map((c) => {
                  const sender = users.find((u) => u.id === c.fromUserId);
                  if (!sender) return null;
                  return (
                    <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setInspectedUserId(sender.id)}
                        className="flex items-center gap-3 text-left min-w-0"
                      >
                        <Avatar user={sender} size="md" showVerified />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                            {sender.fullName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{c.note || sender.headline}</p>
                        </div>
                      </button>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => respondConnectionRequest(c.id, false)}
                          className="px-3 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg"
                        >
                          Ignore
                        </button>
                        <button
                          type="button"
                          onClick={() => respondConnectionRequest(c.id, true)}
                          className="px-3 py-1.5 text-xs bg-[#0B1F3A] text-white rounded-lg font-medium flex items-center gap-1"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          Accept
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              My MSGI Connections ({acceptedConnections.length})
            </h3>
            {acceptedConnections.length === 0 ? (
              <EmptyState
                icon={<Users className="w-6 h-6" />}
                title="No connections yet"
                description="Explore Discover & Smart AI Match to connect with MSGI alumni and peers."
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {acceptedConnections.map((c) => {
                  const peerId = c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId;
                  const peer = users.find((u) => u.id === peerId);
                  if (!peer) return null;
                  return (
                    <div
                      key={c.id}
                      className="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => setInspectedUserId(peer.id)}
                        className="flex items-center gap-3 text-left min-w-0"
                      >
                        <Avatar user={peer} size="md" showVerified />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                            {peer.fullName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{peer.headline}</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActivePeerId(peer.id);
                          setProfileSubTab('messages');
                        }}
                        className="px-3 py-1.5 text-xs font-medium bg-slate-100 text-[#0B1F3A] rounded-lg shrink-0"
                      >
                        Message
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {profileSubTab === 'messages' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[420px]">
          <div className="border-b md:border-b-0 md:border-r border-slate-200 p-3 space-y-1">
            <p className="text-xs font-semibold text-slate-500 px-2 py-1">Conversations</p>
            {chatPeers.length === 0 ? (
              <p className="text-xs text-slate-400 px-2 py-4">
                Connect with alumni or students to start messaging.
              </p>
            ) : (
              chatPeers.map((peer) => {
                if (!peer) return null;
                return (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => setActivePeerId(peer.id)}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center gap-2.5 transition-colors ${
                      activePeerId === peer.id ? 'bg-[#0B1F3A] text-white' : 'hover:bg-slate-50'
                    }`}
                  >
                    <Avatar user={peer} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{peer.fullName}</p>
                      <p
                        className={`text-[11px] truncate ${
                          activePeerId === peer.id ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {peer.company || peer.department}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="md:col-span-2 flex flex-col justify-between p-4">
            <div className="space-y-2.5 overflow-y-auto max-h-72">
              {activeThread.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  <MessageSquare className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                  Start a direct message thread below.
                </div>
              ) : (
                activeThread.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-2xl text-xs max-w-[80%] ${
                      m.fromId === currentUser.id
                        ? 'bg-[#0B1F3A] text-white ml-auto'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <p>{m.text}</p>
                    <p className="text-[10px] opacity-70 mt-1">{m.timestamp}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatText.trim()) return;
                sendMessage(activePeerId, chatText);
                setChatText('');
              }}
              className="flex gap-2 pt-3 border-t border-slate-100 mt-3"
            >
              <input
                type="text"
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#0D9488] text-white text-xs font-semibold rounded-xl flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
