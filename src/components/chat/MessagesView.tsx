import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Building2,
  Check,
  CheckCheck,
  ExternalLink,
  GraduationCap,
  Info,
  Lock,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Message, UserProfile } from '../../types';
import { getUserBatchLabel, getVisibleFieldsForViewer } from '../../utils/alumniFilter';
import { Avatar } from '../ui/Shared';

type DirectoryRoleFilter = 'All' | 'Student' | 'Alumni' | 'Faculty' | 'Mentor';

function getDateKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function formatDateSeparator(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recent';
  const now = new Date();
  const todayKey = getDateKey(now.toISOString());
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = getDateKey(yesterday.toISOString());
  const targetKey = getDateKey(iso);

  if (targetKey === todayKey) return 'Today';
  if (targetKey === yesterdayKey) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatListTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  if (getDateKey(iso) === getDateKey(now.toISOString())) {
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (getDateKey(iso) === getDateKey(yesterday.toISOString())) {
    return 'Yesterday';
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function getContactRoleLabel(person: UserProfile): string {
  if (person.mentorType) return person.mentorType;
  if (person.role === 'student') return 'Student';
  if (person.role === 'faculty') return 'Faculty';
  if (person.role === 'admin') return 'Administrator';
  return person.isMentor ? 'Alumni · Mentor' : 'Alumni';
}

function isMessagingAllowed(person: UserProfile): boolean {
  return (
    person.privacy.allowDirectMessages &&
    person.dataSharingConsent !== false &&
    person.profileVisibility !== 'Limited' &&
    person.profileVisibility !== 'Private'
  );
}

export const MessagesView: React.FC = () => {
  const {
    currentUser,
    users,
    mentors,
    conversations,
    chatMessages,
    activeConversationId,
    setActiveConversationId,
    onlineUserIds,
    chatSessionExpired,
    logoutToAuth,
    openChatWithUser,
    sendChatMessage,
    markConversationRead,
    setInspectedUserId,
  } = useApp();

  const [listMode, setListMode] = useState<'conversations' | 'directory'>('conversations');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<DirectoryRoleFilter>('All');
  const [messageDraft, setMessageDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [safetyAlert, setSafetyAlert] = useState<{
    decision: 'WARNING' | 'BLOCKED';
    title: string;
    message: string;
  } | null>(null);
  const [mobileScreen, setMobileScreen] = useState<'list' | 'thread'>(
    activeConversationId ? 'thread' : 'list'
  );
  const [showInfoDrawer, setShowInfoDrawer] = useState(false);

  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Deduplicated searchable directory of all MSGI Students, Alumni, Faculty, and Mentors
  const allDirectoryPeople = useMemo(() => {
    const byId = new Map<string, UserProfile>();
    for (const u of users) {
      if (u.id !== currentUser.id) byId.set(u.id, u);
    }
    for (const m of mentors) {
      if (m.id !== currentUser.id && !byId.has(m.id)) byId.set(m.id, m);
    }
    return Array.from(byId.values());
  }, [users, mentors, currentUser.id]);

  const peopleById = useMemo(() => {
    const map = new Map<string, UserProfile>();
    for (const u of users) map.set(u.id, u);
    for (const m of mentors) {
      if (!map.has(m.id)) map.set(m.id, m);
    }
    return map;
  }, [users, mentors]);

  const onlineSet = useMemo(() => new Set(onlineUserIds), [onlineUserIds]);

  // Pre-select first conversation cleanly on desktop if none is active yet
  useEffect(() => {
    if (!activeConversationId && conversations.length > 0 && window.innerWidth >= 1024) {
      setActiveConversationId(conversations[0].id);
    }
  }, [activeConversationId, conversations, setActiveConversationId]);

  const selectedConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const selectedPeer = useMemo(() => {
    if (!selectedConversation) return null;
    const peerId = selectedConversation.participantIds.find((id) => id !== currentUser.id);
    return peerId ? peopleById.get(peerId) || null : null;
  }, [selectedConversation, currentUser.id, peopleById]);

  const activeThreadMessages = useMemo(() => {
    if (!selectedConversation) return [];
    return chatMessages
      .filter((m) => m.conversationId === selectedConversation.id)
      .sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));
  }, [chatMessages, selectedConversation]);

  // Group thread messages with date separators
  const groupedMessages = useMemo(() => {
    const groups: Array<{ dateKey: string; dateLabel: string; items: Message[] }> = [];
    for (const msg of activeThreadMessages) {
      const key = getDateKey(msg.sentAt);
      const last = groups[groups.length - 1];
      if (!last || last.dateKey !== key) {
        groups.push({
          dateKey: key,
          dateLabel: formatDateSeparator(msg.sentAt),
          items: [msg],
        });
      } else {
        last.items.push(msg);
      }
    }
    return groups;
  }, [activeThreadMessages]);

  // Mark incoming messages as read when opening/viewing a conversation
  useEffect(() => {
    if (!selectedConversation) return;
    const hasUnread = activeThreadMessages.some(
      (m) => m.receiverId === currentUser.id && m.readStatus !== 'read'
    );
    if (hasUnread) {
      void markConversationRead(selectedConversation.id);
    }
  }, [selectedConversation, activeThreadMessages, currentUser.id, markConversationRead]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConversation?.id, activeThreadMessages.length]);

  useEffect(() => {
    setSafetyAlert(null);
  }, [selectedConversation?.id]);

  const conversationRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations
      .map((conv) => {
        const peerId = conv.participantIds.find((id) => id !== currentUser.id);
        const peer = peerId ? peopleById.get(peerId) : undefined;
        if (!peer) return null;

        const convMsgs = chatMessages
          .filter((m) => m.conversationId === conv.id)
          .sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));
        const lastMsg = convMsgs[convMsgs.length - 1] || null;
        const unreadCount = convMsgs.filter(
          (m) => m.receiverId === currentUser.id && m.readStatus !== 'read'
        ).length;

        if (q) {
          const searchable = [
            peer.fullName,
            peer.alumniId,
            peer.department,
            peer.company,
            peer.jobRole,
            lastMsg?.content,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!searchable.includes(q)) return null;
        }

        return {
          conversation: conv,
          peer,
          lastMsg,
          unreadCount,
          isOnline: onlineSet.has(peer.id),
        };
      })
      .filter((row): row is NonNullable<typeof row> => Boolean(row))
      .sort(
        (a, b) =>
          Date.parse(b.conversation.lastMessageAt) - Date.parse(a.conversation.lastMessageAt)
      );
  }, [conversations, chatMessages, currentUser.id, peopleById, searchQuery, onlineSet]);

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDirectoryPeople
      .filter((person) => {
        if (roleFilter === 'Student' && person.role !== 'student') return false;
        if (roleFilter === 'Alumni' && person.role !== 'alumni') return false;
        if (roleFilter === 'Faculty' && person.role !== 'faculty') return false;
        if (roleFilter === 'Mentor' && !person.isMentor && !person.mentorType) return false;

        if (!q) return true;
        const hay = [
          person.fullName,
          person.alumniId,
          person.department,
          person.company,
          person.jobRole,
          person.headline,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 60);
  }, [allDirectoryPeople, roleFilter, searchQuery]);

  const handleSelectConversation = (convId: string) => {
    setActiveConversationId(convId);
    setMobileScreen('thread');
    setShowInfoDrawer(false);
    void markConversationRead(convId);
  };

  const handleStartChatWithPerson = async (person: UserProfile) => {
    if (!isMessagingAllowed(person)) return;
    await openChatWithUser(person.id);
    setListMode('conversations');
    setSearchQuery('');
    setMobileScreen('thread');
    setShowInfoDrawer(false);
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConversation || !selectedPeer || !messageDraft.trim() || isSending) return;

    const text = messageDraft.trim();
    setIsSending(true);
    const result = await sendChatMessage(selectedPeer.id, text, selectedConversation.id);
    setIsSending(false);

    if (result.ok) {
      setSafetyAlert(null);
      setMessageDraft('');
      inputRef.current?.focus();
    } else if (result.safety) {
      setSafetyAlert(result.safety);
      inputRef.current?.focus();
    }
  };

  const renderContactInfoContent = (peer: UserProfile) => {
    const visible = getVisibleFieldsForViewer(peer, currentUser.role, currentUser.id);
    const batchLabel = getUserBatchLabel(peer);
    const online = onlineSet.has(peer.id);

    return (
      <div className="p-5 flex flex-col h-full justify-between gap-5 overflow-y-auto">
        <div className="space-y-5">
          <div className="flex flex-col items-center text-center pt-2">
            <div className="relative">
              <Avatar user={peer} size="xl" showVerified />
              {online && (
                <span
                  title="Online now"
                  className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-white"
                />
              )}
            </div>
            <h3 className="font-display font-bold text-base text-[#0B1F3A] mt-3">
              {peer.fullName}
            </h3>
            <p className="text-xs font-medium text-[#0D9488] mt-0.5">
              {getContactRoleLabel(peer)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {online ? 'Active now' : 'MSGI Community Member'}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
            {peer.alumniId && (
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-slate-400">Institutional ID</p>
                  <p className="font-medium text-slate-800">{peer.alumniId}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2.5">
              <GraduationCap className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-slate-400">Department &amp; Batch</p>
                <p className="font-medium text-slate-800">{peer.department}</p>
                <p className="text-slate-500 mt-0.5">
                  {peer.role === 'alumni' && batchLabel
                    ? `Batch ${batchLabel} (${peer.batchYear})`
                    : peer.mentorType
                    ? `${peer.experienceYears || 0} yrs experience`
                    : `Batch ${peer.batchYear}`}
                </p>
              </div>
            </div>

            {(visible.designation || visible.company) && (
              <div className="flex items-start gap-2.5">
                <Briefcase className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-slate-400">Role &amp; Organization</p>
                  <p className="font-medium text-slate-800">
                    {visible.designation || peer.designation || peer.jobRole || peer.headline}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {peer.role === 'alumni' && !visible.canSeeCompany
                      ? 'Company hidden by privacy settings'
                      : visible.company || peer.company || 'MSGI Institution'}
                  </p>
                </div>
              </div>
            )}

            {visible.canSeeMapPin && visible.city && (
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-slate-400">Location</p>
                  <p className="font-medium text-slate-800">
                    {visible.city}
                    {visible.country ? `, ${visible.country}` : ''}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-2">
          <button
            type="button"
            onClick={() => setInspectedUserId(peer.id)}
            className="w-full py-2.5 px-4 bg-[#0B1F3A] hover:bg-[#132f57] text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Profile</span>
          </button>
          <p className="text-[11px] text-center text-slate-400">
            Email &amp; phone stay protected by MSGI privacy
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#0B1F3A]">
            Messages
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Private direct conversations with MSGI students, alumni, faculty, and mentors
          </p>
        </div>
      </div>

      {chatSessionExpired && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Your messaging sign-in session has expired. Please sign in again to continue sending and receiving messages.
            </span>
          </div>
          <button
            type="button"
            onClick={logoutToAuth}
            className="px-3 py-1.5 bg-[#0B1F3A] hover:bg-[#132f57] text-white text-xs font-semibold rounded-lg shrink-0 transition-colors"
          >
            Sign In Again
          </button>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex h-[calc(100vh-14.5rem)] lg:h-[calc(100vh-10.5rem)] min-h-[520px] relative">
        {/* LEFT PANEL: Conversations & People Directory */}
        <section
          aria-label="Conversations"
          className={`${
            mobileScreen === 'thread' ? 'hidden lg:flex' : 'flex'
          } w-full lg:w-80 xl:w-[330px] shrink-0 border-r border-slate-200 flex-col bg-white`}
        >
          <div className="p-3.5 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-sm text-[#0B1F3A]">
                {listMode === 'conversations' ? 'Conversations' : 'New Chat'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setListMode((m) => (m === 'conversations' ? 'directory' : 'conversations'));
                  setSearchQuery('');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                  listMode === 'directory'
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-[#0D9488] text-white hover:bg-[#0f766e]'
                }`}
              >
                {listMode === 'directory' ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Chats</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Chat</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  listMode === 'conversations'
                    ? 'Search conversations...'
                    : 'Search name, ID, dept, company...'
                }
                aria-label={
                  listMode === 'conversations' ? 'Search conversations' : 'Search MSGI people'
                }
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white"
              />
            </div>

            {listMode === 'directory' && (
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {(['All', 'Student', 'Alumni', 'Faculty', 'Mentor'] as DirectoryRoleFilter[]).map(
                  (role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setRoleFilter(role)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-lg whitespace-nowrap transition-colors ${
                        roleFilter === role
                          ? 'bg-[#0B1F3A] text-white'
                          : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {role}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {listMode === 'conversations' ? (
              conversationRows.length === 0 ? (
                <div className="p-6 text-center space-y-2.5">
                  <MessageSquare className="w-7 h-7 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-[#0B1F3A]">
                    {searchQuery ? 'No matching conversations' : 'No conversations yet'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Start a private conversation with MSGI students, alumni, faculty, or mentors.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setListMode('directory');
                      setSearchQuery('');
                    }}
                    className="px-3.5 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-xl"
                  >
                    Find People
                  </button>
                </div>
              ) : (
                conversationRows.map(
                  ({ conversation, peer, lastMsg, unreadCount, isOnline }) => {
                    const active = conversation.id === activeConversationId;
                    const previewText = lastMsg
                      ? lastMsg.senderId === currentUser.id
                        ? `You: ${lastMsg.content}`
                        : lastMsg.content
                      : 'No messages yet';

                    return (
                      <button
                        key={conversation.id}
                        type="button"
                        onClick={() => handleSelectConversation(conversation.id)}
                        className={`w-full text-left px-3.5 py-3 flex items-start gap-3 transition-colors ${
                          active
                            ? 'bg-[#0B1F3A]/[0.06] border-l-2 border-l-[#0D9488]'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="relative shrink-0 mt-0.5">
                          <Avatar user={peer} size="md" />
                          {isOnline && (
                            <span
                              title="Online"
                              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[#0B1F3A] truncate">
                              {peer.fullName}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                              {formatListTimestamp(
                                lastMsg?.sentAt || conversation.lastMessageAt
                              )}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {getContactRoleLabel(peer)} · {peer.department}
                          </p>
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <p
                              className={`text-xs truncate ${
                                unreadCount > 0
                                  ? 'font-semibold text-[#0B1F3A]'
                                  : 'text-slate-500'
                              }`}
                            >
                              {previewText}
                            </p>
                            {unreadCount > 0 && (
                              <span className="min-w-[18px] h-[18px] px-1.5 bg-[#0D9488] text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 tabular-nums">
                                {unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  }
                )
              )
            ) : filteredDirectory.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <Users className="w-7 h-7 mx-auto text-slate-300" />
                <p className="text-xs font-semibold text-[#0B1F3A]">No members found</p>
                <p className="text-[11px] text-slate-500">
                  Try searching by full name, ID (e.g., AL001, ST001, ME001), department, or company.
                </p>
              </div>
            ) : (
              filteredDirectory.map((person) => {
                const hasExisting = conversations.some(
                  (c) =>
                    c.participantIds.includes(currentUser.id) &&
                    c.participantIds.includes(person.id)
                );
                const allowed = hasExisting || isMessagingAllowed(person);
                const visible = getVisibleFieldsForViewer(
                  person,
                  currentUser.role,
                  currentUser.id
                );
                const online = onlineSet.has(person.id);

                return (
                  <div
                    key={person.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2.5 hover:bg-slate-50"
                  >
                    <button
                      type="button"
                      disabled={!allowed}
                      onClick={() => void handleStartChatWithPerson(person)}
                      className={`flex-1 flex items-center gap-2.5 text-left min-w-0 ${
                        allowed ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <Avatar user={person} size="sm" />
                        {online && (
                          <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0B1F3A] truncate">
                          {person.fullName}
                          {person.alumniId ? (
                            <span className="text-[10px] font-normal text-slate-400 ml-1">
                              ({person.alumniId})
                            </span>
                          ) : null}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {getContactRoleLabel(person)} · {person.department}
                          {visible.canSeeCompany && visible.company ? ` · ${visible.company}` : ''}
                        </p>
                        {!allowed && (
                          <p className="text-[10px] text-amber-700 flex items-center gap-1 mt-0.5">
                            <Lock className="w-2.5 h-2.5" />
                            <span>Direct messages disabled</span>
                          </p>
                        )}
                      </div>
                    </button>
                    {allowed && (
                      <button
                        type="button"
                        onClick={() => void handleStartChatWithPerson(person)}
                        className="px-2.5 py-1.5 text-[11px] font-semibold bg-slate-100 hover:bg-[#0B1F3A] hover:text-white text-[#0B1F3A] rounded-lg transition-colors shrink-0"
                      >
                        Chat
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* MIDDLE PANEL: Active Chat Thread */}
        <section
          aria-label="Chat window"
          className={`${
            mobileScreen === 'list' ? 'hidden lg:flex' : 'flex'
          } flex-1 flex-col min-w-0 bg-[#F8FAFC]`}
        >
          {!selectedConversation || !selectedPeer ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 text-[#0D9488]">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-base text-[#0B1F3A]">
                Your MSGI One Inbox
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Select an existing conversation on the left or start a new private chat with any student, alumni, faculty member, or mentor.
              </p>
              <button
                type="button"
                onClick={() => {
                  setListMode('directory');
                  setMobileScreen('list');
                }}
                className="mt-4 px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-xl hover:bg-[#132f57]"
              >
                Start New Chat
              </button>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileScreen('list')}
                    aria-label="Back to conversations"
                    className="lg:hidden min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="relative shrink-0">
                    <Avatar user={selectedPeer} size="md" showVerified />
                    {onlineSet.has(selectedPeer.id) && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-[#0B1F3A] truncate">
                      {selectedPeer.fullName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {(() => {
                        const visible = getVisibleFieldsForViewer(
                          selectedPeer,
                          currentUser.role,
                          currentUser.id
                        );
                        const parts = [getContactRoleLabel(selectedPeer), selectedPeer.department];
                        if (visible.canSeeCompany && visible.company) parts.push(visible.company);
                        if (onlineSet.has(selectedPeer.id)) parts.push('Online');
                        return parts.join(' · ');
                      })()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInspectedUserId(selectedPeer.id)}
                    className="hidden sm:inline-flex xl:hidden items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowInfoDrawer((v) => !v)}
                    aria-label="Contact information"
                    className="xl:hidden min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                {groupedMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10">
                    <Building2 className="w-7 h-7 text-slate-300 mb-2" />
                    <p className="text-xs font-semibold text-[#0B1F3A]">
                      Start a conversation with {selectedPeer.fullName}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-xs">
                      Messages sent here stay private between you and {selectedPeer.fullName.split(' ')[0]}.
                    </p>
                  </div>
                ) : (
                  groupedMessages.map((group) => (
                    <div key={group.dateKey} className="space-y-2.5">
                      <div className="flex items-center justify-center">
                        <span className="px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 bg-white border border-slate-200 rounded-full">
                          {group.dateLabel}
                        </span>
                      </div>

                      {group.items.map((msg) => {
                        const isMine = msg.senderId === currentUser.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[82%] sm:max-w-[72%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed ${
                                isMine
                                  ? 'bg-[#0B1F3A] text-white rounded-br-sm'
                                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                              <div
                                className={`flex items-center justify-end gap-1 mt-1 text-[10px] tabular-nums ${
                                  isMine ? 'text-slate-300' : 'text-slate-400'
                                }`}
                              >
                                <span>{formatMessageTime(msg.sentAt)}</span>
                                {isMine && (
                                  <span
                                    title={
                                      msg.readStatus === 'read'
                                        ? 'Read'
                                        : msg.readStatus === 'delivered'
                                        ? 'Delivered'
                                        : 'Sent'
                                    }
                                    aria-label={`Message status: ${msg.readStatus}`}
                                    className="inline-flex items-center"
                                  >
                                    {msg.readStatus === 'read' ? (
                                      <CheckCheck className="w-3.5 h-3.5 text-[#2DD4BF]" />
                                    ) : msg.readStatus === 'delivered' ? (
                                      <CheckCheck className="w-3.5 h-3.5 text-slate-300" />
                                    ) : (
                                      <Check className="w-3.5 h-3.5 text-slate-300" />
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
                <div ref={bottomAnchorRef} />
              </div>

              {/* Safety Alert Banner (when blocked or flagged for review) */}
              {safetyAlert && (
                <div
                  role="alert"
                  className={`px-4 py-3 border-t flex items-start justify-between gap-3 shrink-0 ${
                    safetyAlert.decision === 'BLOCKED'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {safetyAlert.decision === 'BLOCKED' ? (
                      <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs leading-relaxed">
                      <p className="font-bold">{safetyAlert.title}</p>
                      <p className="mt-0.5">{safetyAlert.message}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSafetyAlert(null)}
                    aria-label="Dismiss safety notice"
                    className={`p-1 rounded-lg shrink-0 ${
                      safetyAlert.decision === 'BLOCKED'
                        ? 'text-red-500 hover:bg-red-100'
                        : 'text-amber-600 hover:bg-amber-100'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Message Input Bar */}
              {selectedConversation || isMessagingAllowed(selectedPeer) ? (
                <form
                  onSubmit={handleSendMessage}
                  className="bg-white border-t border-slate-200 p-3 flex items-center gap-2 shrink-0"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={messageDraft}
                    onChange={(e) => setMessageDraft(e.target.value)}
                    maxLength={2000}
                    placeholder={`Write a message to ${selectedPeer.fullName.split(' ')[0]}...`}
                    aria-label="Message input"
                    className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={!messageDraft.trim() || isSending}
                    className="px-4 py-2.5 bg-[#0D9488] hover:bg-[#0f766e] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              ) : (
                <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Direct messaging is currently restricted by this user’s privacy settings.</span>
                </div>
              )}
            </>
          )}
        </section>

        {/* RIGHT PANEL: Contact Information (Desktop xl) */}
        {selectedPeer && (
          <aside
            aria-label="Contact information"
            className="hidden xl:flex w-72 shrink-0 border-l border-slate-200 bg-white flex-col"
          >
            {renderContactInfoContent(selectedPeer)}
          </aside>
        )}

        {/* MOBILE/TABLET CONTACT INFO DRAWER (< xl) */}
        {selectedPeer && showInfoDrawer && (
          <div className="xl:hidden absolute inset-0 z-20 flex justify-end bg-slate-900/30">
            <div className="w-80 max-w-full bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="font-display font-bold text-sm text-[#0B1F3A]">
                  Contact Information
                </span>
                <button
                  type="button"
                  onClick={() => setShowInfoDrawer(false)}
                  aria-label="Close contact info"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderContactInfoContent(selectedPeer)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
