import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ADMIN_USER,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CONNECTIONS,
  INITIAL_EVENTS,
  INITIAL_MEMORIES,
  INITIAL_MENTORS,
  INITIAL_MENTORSHIP_REQUESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITIES,
  INITIAL_OPPORTUNITY_APPLICATIONS,
  INITIAL_PROJECT_APPLICATIONS,
  INITIAL_PROJECTS,
  INITIAL_QUESTIONS,
  INITIAL_REPORTED_CONTENT,
  INITIAL_USERS,
  MSGI_BATCHES,
  MSGI_DEPARTMENTS,
} from '../data/seedData';
import {
  Announcement,
  ApplicationStatus,
  BatchItem,
  Connection,
  Conversation,
  DepartmentItem,
  DirectMessage,
  EventItem,
  MainTab,
  Memory,
  MentorshipRequest,
  MentorshipStatus,
  Message,
  NotificationItem,
  Opportunity,
  OpportunityApplication,
  Project,
  ProjectApplication,
  Question,
  ReportedContent,
  SmartMatchPreferences,
  UserProfile,
  UserRole,
  VerificationStatus,
} from '../types';

export type DiscoverSubTab = 'match' | 'directory' | 'map';
export type CommunitySubTab = 'memories' | 'events' | 'projects' | 'qa';
export type ProfileSubTab = 'overview' | 'connections' | 'mentors' | 'messages' | 'admin';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface AppContextValue {
  isAuthenticated: boolean;
  isRestoringSession: boolean;
  showAuthOnboarding: boolean;
  chatSessionExpired: boolean;
  currentUser: UserProfile;
  users: UserProfile[];
  mentors: UserProfile[];
  departments: DepartmentItem[];
  batches: BatchItem[];
  opportunities: Opportunity[];
  savedOpportunityIds: string[];
  opportunityApplications: OpportunityApplication[];
  projects: Project[];
  projectApplications: ProjectApplication[];
  memories: Memory[];
  events: EventItem[];
  questions: Question[];
  connections: Connection[];
  mentorshipRequests: MentorshipRequest[];
  notifications: NotificationItem[];
  announcements: Announcement[];
  reportedContent: ReportedContent[];
  messages: DirectMessage[];
  conversations: Conversation[];
  chatMessages: Message[];
  activeConversationId: string | null;
  onlineUserIds: string[];
  unreadMessageCount: number;
  chatConnectionState: 'connected' | 'connecting' | 'disconnected';
  smartMatchPrefs: SmartMatchPreferences;
  recentSearches: string[];
  globalSearchQuery: string;

  // Navigation
  activeTab: MainTab;
  discoverSubTab: DiscoverSubTab;
  communitySubTab: CommunitySubTab;
  profileSubTab: ProfileSubTab;
  inspectedUserId: string | null;
  notificationsOpen: boolean;
  toast: ToastMessage | null;

  setActiveTab: (tab: MainTab) => void;
  setDiscoverSubTab: (sub: DiscoverSubTab) => void;
  setCommunitySubTab: (sub: CommunitySubTab) => void;
  setProfileSubTab: (sub: ProfileSubTab) => void;
  setActiveConversationId: (id: string | null) => void;
  navigateTo: (tab: MainTab, sub?: string) => void;
  setInspectedUserId: (id: string | null) => void;
  setNotificationsOpen: (open: boolean) => void;
  setGlobalSearchQuery: (q: string) => void;
  addRecentSearch: (q: string) => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;

  // Auth & Session
  authenticateWithCredentials: (
    identifier: string,
    password: string,
    rememberMe: boolean
  ) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  completeOnboardingUser: (newProfile: Partial<UserProfile> & { role: UserRole; fullName: string }) => void;
  logoutToAuth: () => void;
  updateCurrentUser: (patch: Partial<UserProfile>) => void;
  updateSmartMatchPrefs: (patch: Partial<SmartMatchPreferences>) => void;

  // Connections & Messaging
  sendConnectionRequest: (toUserId: string, note?: string) => void;
  respondConnectionRequest: (connId: string, accept: boolean) => void;
  sendMessage: (
    toUserId: string,
    text: string
  ) => Promise<{
    ok: boolean;
    safety?: { decision: 'WARNING' | 'BLOCKED'; title: string; message: string };
    error?: string;
  }>;
  openChatWithUser: (peerId: string) => Promise<void>;
  sendChatMessage: (
    receiverId: string,
    content: string,
    conversationId?: string
  ) => Promise<{
    ok: boolean;
    safety?: { decision: 'WARNING' | 'BLOCKED'; title: string; message: string };
    error?: string;
  }>;
  markConversationRead: (conversationId: string) => Promise<void>;

  // Opportunities
  toggleSaveOpportunity: (oppId: string) => void;
  applyToOpportunity: (oppId: string, coverNote: string) => void;
  updateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  createOpportunity: (opp: Omit<Opportunity, 'id' | 'postedAt' | 'moderated' | 'postedById'>) => void;

  // Projects
  createProject: (proj: Omit<Project, 'id' | 'ownerId' | 'teamMemberIds' | 'milestones' | 'createdAt' | 'moderated'>) => void;
  applyToProject: (projectId: string, roleApplied: string, skills: string[], message: string) => void;
  respondProjectApplication: (appId: string, accept: boolean) => void;
  toggleProjectMilestone: (projectId: string, milestoneId: string) => void;

  // Memories
  createMemory: (mem: Omit<Memory, 'id' | 'authorId' | 'likedByIds' | 'comments' | 'moderationStatus'>) => void;
  toggleMemoryLike: (memoryId: string) => void;
  addMemoryComment: (memoryId: string, text: string) => void;

  // Events
  createEvent: (evt: Omit<EventItem, 'id' | 'organizerId' | 'qrCodeToken' | 'registeredIds' | 'interestedIds' | 'checkedInIds' | 'galleryImages' | 'feedback'>) => void;
  toggleEventRegister: (eventId: string) => void;
  toggleEventInterested: (eventId: string) => void;
  checkInEventQR: (eventId: string) => void;
  submitEventFeedback: (eventId: string, rating: number, comment: string) => void;
  addEventPhoto: (eventId: string, imageUrl: string) => void;

  // Ask an Alum
  postQuestion: (title: string, description: string, category: Question['category'], isAnonymous: boolean) => void;
  recommendAskAlumAnswers: (
    title: string,
    description: string,
    category: Question['category']
  ) => Promise<{
    ok: boolean;
    analysis?: { topic: string; intent: string; keywords: string[] };
    recommendations?: Array<{ questionId: string; relevanceScore: number; matchReason: string }>;
    error?: string;
    code?: string;
  }>;
  postAnswer: (questionId: string, body: string) => void;
  toggleUpvoteAnswer: (questionId: string, answerId: string) => void;
  toggleMarkHelpfulAnswer: (questionId: string, answerId: string) => void;
  toggleFollowQuestion: (questionId: string) => void;

  // Mentors
  requestMentorship: (req: Omit<MentorshipRequest, 'id' | 'menteeId' | 'status' | 'createdAt'>) => void;
  respondMentorshipRequest: (reqId: string, status: MentorshipStatus, noteOrLink?: string) => void;
  submitMentorshipFeedback: (reqId: string, rating: number, comment: string) => void;

  // Faculty & Admin
  postAnnouncement: (title: string, body: string, audience: Announcement['audience'], department: string) => void;
  verifyAlumni: (userId: string, status: VerificationStatus) => void;
  moderateMemory: (memoryId: string, status: Memory['moderationStatus']) => void;
  resolveReport: (reportId: string, status: ReportedContent['status']) => void;
  reportContent: (targetType: ReportedContent['targetType'], targetId: string, targetTitle: string, reason: string) => void;
  addDepartment: (code: string, name: string, hodName: string) => void;
  addBatch: (year: number, coordinator: string) => void;
  deleteOpportunity: (oppId: string) => void;
  deleteProject: (projId: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = 'msgi_one_state_v1';
const LEGACY_REMEMBERED_SESSION_KEY = 'msgi_one_remembered_session_v1';
const REMEMBERED_IDENTIFIER_KEY = 'msgi_one_remembered_identifier_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Server-verified authentication state; restored cleanly across refreshes via HttpOnly session cookie
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isRestoringSession, setIsRestoringSession] = useState<boolean>(true);
  const [showAuthOnboarding, setShowAuthOnboarding] = useState<boolean>(true);
  const [chatSessionExpired, setChatSessionExpired] = useState<boolean>(false);

  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [mentors, setMentors] = useState<UserProfile[]>(INITIAL_MENTORS);
  const [currentUserId, setCurrentUserId] = useState<string>('student-demo');
  const [departments, setDepartments] = useState<DepartmentItem[]>(MSGI_DEPARTMENTS);
  const [batches, setBatches] = useState<BatchItem[]>(MSGI_BATCHES);
  const [opportunities, setOpportunities] = useState<Opportunity[]>(INITIAL_OPPORTUNITIES);
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<string[]>(['OP001', 'OP002']);
  const [opportunityApplications, setOpportunityApplications] = useState<OpportunityApplication[]>(INITIAL_OPPORTUNITY_APPLICATIONS);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [projectApplications, setProjectApplications] = useState<ProjectApplication[]>(INITIAL_PROJECT_APPLICATIONS);
  const [memories, setMemories] = useState<Memory[]>(INITIAL_MEMORIES);
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [connections, setConnections] = useState<Connection[]>(INITIAL_CONNECTIONS);
  const [mentorshipRequests, setMentorshipRequests] = useState<MentorshipRequest[]>(INITIAL_MENTORSHIP_REQUESTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [reportedContent, setReportedContent] = useState<ReportedContent[]>(INITIAL_REPORTED_CONTENT);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<string[]>([]);
  const [chatConnectionState, setChatConnectionState] = useState<'connected' | 'connecting' | 'disconnected'>('disconnected');

  const chatTokenRef = useRef<string | null>(null);
  const websocketSupportedRef = useRef<boolean>(false);
  const sessionInitPromiseRef = useRef<Promise<string | null> | null>(null);
  const sessionExpiredRef = useRef<boolean>(false);
  const wsRef = useRef<WebSocket | null>(null);
  const activeTabRef = useRef<MainTab>('home');
  const activeConvIdRef = useRef<string | null>(null);
  const currentUserIdRef = useRef<string>('student-demo');
  const isAuthenticatedRef = useRef<boolean>(false);

  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [discoverSubTab, setDiscoverSubTab] = useState<DiscoverSubTab>('match');
  const [communitySubTab, setCommunitySubTab] = useState<CommunitySubTab>('memories');
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('overview');
  const [inspectedUserId, setInspectedUserId] = useState<string | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [recentSearches, setRecentSearches] = useState<string[]>(['Zoho', 'Google', 'TCS', 'Python', 'Bengaluru']);

  const [smartMatchPrefs, setSmartMatchPrefs] = useState<SmartMatchPreferences>({
    careerGoal: 'Become an AI Systems & Full-Stack Software Engineer at a product engineering firm',
    desiredRoles: ['AI Engineer', 'Software Engineer', 'Data Scientist'],
    preferredIndustries: ['Information Technology', 'Product Development', 'Cloud Computing'],
    skillsToLearn: ['Python', 'Deep Learning', 'Kubernetes', 'Docker', 'AWS'],
    preferredLocations: ['Bengaluru', 'Chennai', 'San Francisco'],
    interestedDomains: ['AI & Machine Learning', 'Software Development', 'Cloud Computing'],
  });

  // Clear any legacy persisted auth session on startup and only load non-auth preferences
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_REMEMBERED_SESSION_KEY);
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.savedOpportunityIds) setSavedOpportunityIds(parsed.savedOpportunityIds);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Protect against browser Back navigation restoring a protected view after logout or unauthenticated entry
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (!isAuthenticated || event.state?.msgiAuthenticated !== true) {
        setIsAuthenticated(false);
        setShowAuthOnboarding(true);
        setInspectedUserId(null);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ savedOpportunityIds })
      );
    } catch {
      // ignore storage errors
    }
  }, [savedOpportunityIds]);

  const currentUser = useMemo(() => {
    return users.find((u) => u.id === currentUserId) || users[0] || ADMIN_USER;
  }, [users, currentUserId]);

  const showToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t-${Date.now()}`;
    setToast({ id, text, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  };

  const pushNotification = (
    type: NotificationItem['type'],
    title: string,
    body: string,
    targetNav?: NotificationItem['targetNav']
  ) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        title,
        body,
        timestamp: 'Just now',
        read: false,
        targetNav,
      },
      ...prev,
    ]);
  };

  const navigateTo = (tab: MainTab, sub?: string) => {
    setActiveTab(tab);
    if (tab === 'discover' && (sub === 'match' || sub === 'directory' || sub === 'map')) {
      setDiscoverSubTab(sub);
    }
    if (tab === 'community' && (sub === 'memories' || sub === 'events' || sub === 'projects' || sub === 'qa')) {
      setCommunitySubTab(sub);
    }
    if (
      tab === 'profile' &&
      (sub === 'overview' || sub === 'connections' || sub === 'mentors' || sub === 'messages' || sub === 'admin')
    ) {
      setProfileSubTab(sub);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addRecentSearch = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 6));
  };

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    activeConvIdRef.current = activeConversationId;
  }, [activeConversationId]);

  useEffect(() => {
    currentUserIdRef.current = currentUserId;
  }, [currentUserId]);

  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  const messages = useMemo<DirectMessage[]>(() => {
    return chatMessages.map((m) => ({
      id: m.id,
      fromId: m.senderId,
      toId: m.receiverId,
      text: m.content,
      timestamp: new Date(m.sentAt).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      }),
    }));
  }, [chatMessages]);

  const unreadMessageCount = useMemo(() => {
    return chatMessages.filter(
      (m) => m.receiverId === currentUser.id && m.readStatus !== 'read'
    ).length;
  }, [chatMessages, currentUser.id]);

  const closeChatSession = useCallback(() => {
    chatTokenRef.current = null;
    sessionInitPromiseRef.current = null;
    websocketSupportedRef.current = false;
    if (wsRef.current) {
      try {
        wsRef.current.close(1000, 'Session ended');
      } catch {
        // ignore close errors
      }
      wsRef.current = null;
    }
    setChatConnectionState('disconnected');
    sessionExpiredRef.current = false;
    setChatSessionExpired(false);
    setConversations([]);
    setChatMessages([]);
    setActiveConversationId(null);
    setOnlineUserIds([]);
  }, []);

  useEffect(() => {
    return () => {
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const connectChatWebSocket = useCallback(
    (token: string) => {
      if (!websocketSupportedRef.current) {
        setChatConnectionState('connected');
        return;
      }
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
      }
      setChatConnectionState('connecting');
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/chat?token=${encodeURIComponent(token)}`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (wsRef.current === ws) {
          setChatConnectionState('connected');
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string) as {
            type: string;
            onlineUserIds?: string[];
            conversation?: Conversation;
            message?: Message;
            conversationId?: string;
            messageIds?: string[];
          };

          if (data.type === 'chat:presence' && Array.isArray(data.onlineUserIds)) {
            setOnlineUserIds(data.onlineUserIds);
            return;
          }

          if (data.type === 'chat:message' && data.conversation && data.message) {
            const incomingConv = data.conversation;
            const incomingMsg = data.message;

            setConversations((prev) => {
              const filtered = prev.filter((c) => c.id !== incomingConv.id);
              return [incomingConv, ...filtered].sort(
                (a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt)
              );
            });

            setChatMessages((prev) => {
              if (prev.some((m) => m.id === incomingMsg.id)) return prev;
              return [...prev, incomingMsg];
            });

            if (
              incomingMsg.receiverId === currentUserIdRef.current &&
              incomingMsg.senderId !== currentUserIdRef.current &&
              activeTabRef.current === 'messages' &&
              activeConvIdRef.current === incomingMsg.conversationId
            ) {
              const activeTok = chatTokenRef.current;
              if (activeTok) {
                void fetch(`/api/chat/conversations/${encodeURIComponent(incomingMsg.conversationId)}/read`, {
                  method: 'POST',
                  credentials: 'include',
                  headers: {
                    Authorization: `Bearer ${activeTok}`,
                    'Content-Type': 'application/json',
                  },
                }).catch(() => {});
              }
            }
            return;
          }

          if (data.type === 'chat:read' && data.conversationId && Array.isArray(data.messageIds)) {
            const readIds = new Set(data.messageIds);
            setChatMessages((prev) =>
              prev.map((m) =>
                m.conversationId === data.conversationId && readIds.has(m.id)
                  ? { ...m, readStatus: 'read' }
                  : m
              )
            );
          }
        } catch {
          // ignore malformed socket payloads
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          setChatConnectionState('disconnected');
          wsRef.current = null;
          if (isAuthenticatedRef.current && chatTokenRef.current === token && websocketSupportedRef.current) {
            setTimeout(() => {
              if (isAuthenticatedRef.current && chatTokenRef.current === token && websocketSupportedRef.current) {
                connectChatWebSocket(token);
              }
            }, 2500);
          }
        }
      };
    },
    []
  );

  const ensureChatSession = useCallback(
    async (forceRefresh = false): Promise<string | null> => {
      if (!forceRefresh && chatTokenRef.current) {
        return chatTokenRef.current;
      }
      if (forceRefresh) {
        chatTokenRef.current = null;
      }
      if (sessionInitPromiseRef.current) {
        return sessionInitPromiseRef.current;
      }

      const promise = (async (): Promise<string | null> => {
        try {
          const res = await fetch('/api/auth/session', {
            method: 'GET',
            credentials: 'include',
          });
          if (!res.ok) {
            if (res.status === 401) {
              chatTokenRef.current = null;
              sessionExpiredRef.current = true;
              setChatSessionExpired(true);
              setChatConnectionState('disconnected');
            }
            return null;
          }
          const data = (await res.json()) as {
            authenticated?: boolean;
            userId?: string;
            token?: string;
            realtime?: { websocket?: boolean };
          };
          if (!data.authenticated || !data.token) {
            sessionExpiredRef.current = true;
            setChatSessionExpired(true);
            return null;
          }
          chatTokenRef.current = data.token;
          websocketSupportedRef.current = Boolean(data.realtime?.websocket);
          sessionExpiredRef.current = false;
          setChatSessionExpired(false);
          if (data.userId && currentUserIdRef.current !== data.userId) {
            currentUserIdRef.current = data.userId;
            setCurrentUserId(data.userId);
          }
          if (websocketSupportedRef.current && !wsRef.current) {
            connectChatWebSocket(data.token);
          } else if (!websocketSupportedRef.current) {
            setChatConnectionState('connected');
          }
          return data.token;
        } catch {
          return null;
        } finally {
          sessionInitPromiseRef.current = null;
        }
      })();

      sessionInitPromiseRef.current = promise;
      return promise;
    },
    [connectChatWebSocket]
  );

  const syncConversations = useCallback(
    async (tokenOverride?: string): Promise<boolean> => {
      let token = tokenOverride || (await ensureChatSession());
      if (!token) return false;

      try {
        let convRes = await fetch('/api/chat/conversations', {
          credentials: 'include',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (convRes.status === 401) {
          token = await ensureChatSession(true);
          if (!token) return false;
          convRes = await fetch('/api/chat/conversations', {
            credentials: 'include',
            headers: { Authorization: `Bearer ${token}` },
          });
        }
        if (convRes.status === 401) {
          sessionExpiredRef.current = true;
          setChatSessionExpired(true);
          return false;
        }
        if (!convRes.ok) return false;

        const payload = (await convRes.json()) as {
          conversations: Conversation[];
          messages: Message[];
          onlineUserIds: string[];
        };
        setConversations(payload.conversations || []);
        setChatMessages(payload.messages || []);
        setOnlineUserIds(payload.onlineUserIds || []);
        sessionExpiredRef.current = false;
        setChatSessionExpired(false);
        return true;
      } catch {
        return false;
      }
    },
    [ensureChatSession]
  );

  const markConversationRead = useCallback(
    async (conversationId: string) => {
      if (!conversationId) return;
      let token = await ensureChatSession();
      if (!token) return;

      const uid = currentUserIdRef.current;
      setChatMessages((prev) =>
        prev.map((m) =>
          m.conversationId === conversationId && m.receiverId === uid && m.readStatus !== 'read'
            ? { ...m, readStatus: 'read' }
            : m
        )
      );

      try {
        let res = await fetch(`/api/chat/conversations/${encodeURIComponent(conversationId)}/read`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (res.status === 401) {
          token = await ensureChatSession(true);
          if (token) {
            res = await fetch(`/api/chat/conversations/${encodeURIComponent(conversationId)}/read`, {
              method: 'POST',
              credentials: 'include',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            });
          }
        }
      } catch {
        // ignore transient network errors
      }
    },
    [ensureChatSession]
  );

  const initChatSession = useCallback(
    async (token: string, websocketSupported: boolean) => {
      chatTokenRef.current = token;
      websocketSupportedRef.current = websocketSupported;
      setChatSessionExpired(false);
      await syncConversations(token);
      if (websocketSupported) {
        connectChatWebSocket(token);
      } else {
        setChatConnectionState('connected');
      }
    },
    [connectChatWebSocket, syncConversations]
  );

  // Restore server-backed HttpOnly session across page refreshes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/session', {
          method: 'GET',
          credentials: 'include',
        });
        if (cancelled) return;
        if (res.ok) {
          const data = (await res.json()) as {
            authenticated?: boolean;
            userId?: string;
            role?: UserRole;
            token?: string;
            realtime?: { websocket?: boolean };
          };
          if (data.authenticated && data.userId && data.token) {
            currentUserIdRef.current = data.userId;
            isAuthenticatedRef.current = true;
            setCurrentUserId(data.userId);
            setIsAuthenticated(true);
            setShowAuthOnboarding(false);
            setChatSessionExpired(false);
            if (data.role === 'admin') {
              setActiveTab('profile');
              setProfileSubTab('admin');
            }
            try {
              window.history.replaceState({ msgiAuthenticated: true }, '', window.location.pathname);
            } catch {
              // ignore history errors
            }
            await initChatSession(data.token, Boolean(data.realtime?.websocket));
          }
        }
      } catch {
        // Leave user on login screen if backend session check fails
      } finally {
        if (!cancelled) setIsRestoringSession(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initChatSession]);

  // Keep conversations synced on Messages tab entry & via lightweight polling when WebSocket is unavailable (e.g. Vercel serverless)
  useEffect(() => {
    if (!isAuthenticated || chatSessionExpired) return;
    if (activeTab === 'messages') {
      void syncConversations();
    }
    const intervalMs = !websocketSupportedRef.current
      ? activeTab === 'messages'
        ? 4000
        : 15000
      : 30000;
    const timer = window.setInterval(() => {
      if (!websocketSupportedRef.current || activeTabRef.current === 'messages') {
        void syncConversations();
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isAuthenticated, activeTab, chatSessionExpired, syncConversations]);

  const authenticateWithCredentials = async (
    identifier: string,
    password: string,
    rememberMe: boolean
  ): Promise<{ ok: boolean; error?: string; role?: UserRole }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, rememberMe }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        userId?: string;
        role?: UserRole;
        displayName?: string;
        token?: string;
        realtime?: { websocket?: boolean };
        error?: string;
      };

      if (!res.ok || !payload.ok || !payload.userId || !payload.token || !payload.role) {
        return {
          ok: false,
          error:
            payload.error ||
            'Invalid username/email or password. Please check your credentials and try again.',
        };
      }

      // Remember only the non-sensitive username/email input hint when requested; never store passwords or tokens in storage
      try {
        localStorage.removeItem(LEGACY_REMEMBERED_SESSION_KEY);
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_IDENTIFIER_KEY, identifier.trim());
        } else {
          localStorage.removeItem(REMEMBERED_IDENTIFIER_KEY);
        }
      } catch {
        // ignore storage errors
      }

      currentUserIdRef.current = payload.userId;
      isAuthenticatedRef.current = true;
      setCurrentUserId(payload.userId);
      setIsAuthenticated(true);
      setShowAuthOnboarding(false);
      sessionExpiredRef.current = false;
      setChatSessionExpired(false);
      setInspectedUserId(null);
      setNotificationsOpen(false);
      setActiveTab(payload.role === 'admin' ? 'profile' : 'home');
      setProfileSubTab(payload.role === 'admin' ? 'admin' : 'overview');
      void initChatSession(payload.token, Boolean(payload.realtime?.websocket));
      try {
        window.history.pushState({ msgiAuthenticated: true }, '', window.location.pathname);
      } catch {
        // ignore history errors
      }
      showToast(`Welcome back, ${payload.displayName || 'MSGI Member'}`);
      return { ok: true, role: payload.role };
    } catch {
      return {
        ok: false,
        error: 'Unable to reach the authentication server. Please try again shortly.',
      };
    }
  };

  const completeOnboardingUser = (newProfile: Partial<UserProfile> & { role: UserRole; fullName: string }) => {
    const initials = newProfile.fullName
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const id = `custom-${Date.now()}`;
    const created: UserProfile = {
      id,
      role: newProfile.role,
      fullName: newProfile.fullName,
      initials: initials || 'MS',
      avatarTone: 'bg-[#0B1F3A] text-white',
      department: newProfile.department || 'CSE',
      batchYear: newProfile.batchYear || 2026,
      degree: newProfile.degree || 'B.E.',
      headline:
        newProfile.headline ||
        (newProfile.role === 'alumni'
          ? `${newProfile.jobRole || 'Software Engineer'} at ${newProfile.company || 'Tech Corp'}`
          : `${newProfile.department || 'CSE'} · Batch ${newProfile.batchYear || 2026}`),
      bio: newProfile.bio || 'MSGI One community member eager to collaborate and connect across generations.',
      skills: newProfile.skills && newProfile.skills.length > 0 ? newProfile.skills : ['Python', 'React', 'SQL'],
      careerInterests:
        newProfile.careerInterests && newProfile.careerInterests.length > 0
          ? newProfile.careerInterests
          : ['AI & Machine Learning', 'Software Development'],
      verificationStatus: newProfile.role === 'alumni' ? 'pending' : 'verified',
      privacy: {
        showOnMap: newProfile.role === 'alumni',
        showCompany: true,
        allowDirectMessages: true,
        showMentorshipContactOnlyWhenApproved: true,
      },
      careerGoal: newProfile.careerGoal || 'Explore engineering mentorship and product opportunities',
      skillsToLearn: newProfile.skillsToLearn || ['System Design', 'PyTorch'],
      desiredRoles: newProfile.desiredRoles || ['Software Engineer'],
      preferredIndustries: ['Enterprise SaaS'],
      preferredLocations: ['Chennai', 'Bengaluru'],
      company: newProfile.company,
      jobRole: newProfile.jobRole,
      city: newProfile.city || 'Chennai',
      country: newProfile.country || 'India',
      lat: 13.0827,
      lng: 80.2707,
      isMentor: newProfile.isMentor || false,
    };
    setUsers((prev) => [created, ...prev]);
    setCurrentUserId(id);
    if (created.careerGoal || created.careerInterests) {
      setSmartMatchPrefs((prev) => ({
        ...prev,
        careerGoal: created.careerGoal || prev.careerGoal,
        interestedDomains: created.careerInterests,
        skillsToLearn: created.skills,
      }));
    }
    setIsAuthenticated(true);
    setShowAuthOnboarding(false);
    setActiveTab('home');
    showToast(`Welcome to MSGI One, ${created.fullName}!`);
  };

  const logoutToAuth = () => {
    void fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
    try {
      localStorage.removeItem(LEGACY_REMEMBERED_SESSION_KEY);
      window.history.replaceState({ msgiAuthenticated: false }, '', window.location.pathname);
    } catch {
      // ignore storage/history errors
    }
    isAuthenticatedRef.current = false;
    closeChatSession();
    setIsAuthenticated(false);
    setShowAuthOnboarding(true);
    setCurrentUserId('student-demo');
    setInspectedUserId(null);
    setNotificationsOpen(false);
    setActiveTab('home');
    setProfileSubTab('overview');
    showToast('Signed out of MSGI One', 'info');
  };

  const updateCurrentUser = (patch: Partial<UserProfile>) => {
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)));
    if (patch.privacy && typeof patch.privacy.allowDirectMessages === 'boolean' && chatTokenRef.current) {
      void fetch('/api/chat/privacy', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${chatTokenRef.current}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ allowDirectMessages: patch.privacy.allowDirectMessages }),
      }).catch(() => {});
    }
    showToast('Profile updated');
  };

  const updateSmartMatchPrefs = (patch: Partial<SmartMatchPreferences>) => {
    setSmartMatchPrefs((prev) => ({ ...prev, ...patch }));
  };

  const sendConnectionRequest = (toUserId: string, note?: string) => {
    const exists = connections.find(
      (c) =>
        (c.fromUserId === currentUser.id && c.toUserId === toUserId) ||
        (c.fromUserId === toUserId && c.toUserId === currentUser.id)
    );
    if (exists) {
      showToast('Connection already exists or is pending', 'info');
      return;
    }
    const target = users.find((u) => u.id === toUserId);
    setConnections((prev) => [
      {
        id: `conn-${Date.now()}`,
        fromUserId: currentUser.id,
        toUserId,
        status: 'pending',
        note: note || `Hi ${target?.fullName.split(' ')[0] || 'there'}, I would love to connect on MSGI One.`,
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    showToast(`Connection request sent to ${target?.fullName || 'member'}`);
  };

  const respondConnectionRequest = (connId: string, accept: boolean) => {
    setConnections((prev) =>
      prev.map((c) => (c.id === connId ? { ...c, status: accept ? 'accepted' : 'rejected' } : c))
    );
    showToast(accept ? 'Connection accepted' : 'Connection declined', accept ? 'success' : 'info');
  };

  const openChatWithUser = async (peerId: string) => {
    if (peerId === currentUser.id) {
      showToast('You cannot open a direct chat with your own account', 'info');
      return;
    }

    let token = await ensureChatSession();
    if (!token) {
      showToast(
        sessionExpiredRef.current
          ? 'Your sign-in session has expired. Please sign in again.'
          : 'Unable to reach the messaging service right now. Please try again.',
        'warning'
      );
      return;
    }

    try {
      let res = await fetch('/api/chat/conversations', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ participantId: peerId }),
      });

      if (res.status === 401) {
        token = await ensureChatSession(true);
        if (token) {
          res = await fetch('/api/chat/conversations', {
            method: 'POST',
            credentials: 'include',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ participantId: peerId }),
          });
        }
      }

      if (res.status === 401) {
        setChatSessionExpired(true);
        showToast('Your sign-in session has expired. Please sign in again.', 'warning');
        return;
      }

      const payload = (await res.json()) as {
        conversation?: Conversation;
        messages?: Message[];
        error?: string;
      };

      if (!res.ok || !payload.conversation) {
        showToast(payload.error || 'Unable to start conversation', 'warning');
        return;
      }

      const conv = payload.conversation;
      const fetchedMsgs = payload.messages || [];

      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== conv.id);
        return [conv, ...filtered].sort(
          (a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt)
        );
      });

      setChatMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const additions = fetchedMsgs.filter((m) => !existingIds.has(m.id));
        return additions.length > 0 ? [...prev, ...additions] : prev;
      });

      setActiveConversationId(conv.id);
      setInspectedUserId(null);
      navigateTo('messages');
      void markConversationRead(conv.id);
    } catch {
      showToast('Unable to reach messaging server', 'warning');
    }
  };

  const sendChatMessage = async (
    receiverId: string,
    content: string,
    conversationId?: string
  ): Promise<{
    ok: boolean;
    safety?: { decision: 'WARNING' | 'BLOCKED'; title: string; message: string };
    error?: string;
  }> => {
    const trimmed = content.trim();
    if (!trimmed) return { ok: false, error: 'Message content cannot be empty.' };

    let token = await ensureChatSession();
    if (!token) {
      const errText = sessionExpiredRef.current
        ? 'Your sign-in session has expired. Please sign in again.'
        : 'Unable to reach the messaging service right now. Please try again.';
      showToast(errText, 'warning');
      return { ok: false, error: errText };
    }

    try {
      let res = await fetch('/api/chat/messages', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversationId,
          receiverId,
          senderId: currentUser.id,
          content: trimmed,
        }),
      });

      if (res.status === 401) {
        token = await ensureChatSession(true);
        if (token) {
          res = await fetch('/api/chat/messages', {
            method: 'POST',
            credentials: 'include',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              conversationId,
              receiverId,
              senderId: currentUser.id,
              content: trimmed,
            }),
          });
        }
      }

      if (res.status === 401) {
        setChatSessionExpired(true);
        const errText = 'Your sign-in session has expired. Please sign in again.';
        showToast(errText, 'warning');
        return { ok: false, error: errText };
      }

      const payload = (await res.json()) as {
        conversation?: Conversation;
        message?: Message;
        error?: string;
        safety?: {
          decision: 'WARNING' | 'BLOCKED';
          title: string;
          message: string;
        };
      };

      if (!res.ok || !payload.conversation || !payload.message) {
        if (payload.safety) {
          return {
            ok: false,
            safety: payload.safety,
            error: payload.error || payload.safety.message,
          };
        }
        const errText = payload.error || 'Message failed to send';
        showToast(errText, 'warning');
        return { ok: false, error: errText };
      }

      const sentConv = payload.conversation;
      const sentMsg = payload.message;

      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== sentConv.id);
        return [sentConv, ...filtered].sort(
          (a, b) => Date.parse(b.lastMessageAt) - Date.parse(a.lastMessageAt)
        );
      });

      setChatMessages((prev) => {
        if (prev.some((m) => m.id === sentMsg.id)) return prev;
        return [...prev, sentMsg];
      });

      setActiveConversationId(sentConv.id);
      return { ok: true };
    } catch {
      const errText = 'Unable to reach messaging server';
      showToast(errText, 'warning');
      return { ok: false, error: errText };
    }
  };

  const sendMessage = async (toUserId: string, text: string) => {
    if (!text.trim()) return { ok: false, error: 'Message content cannot be empty.' };
    const result = await sendChatMessage(toUserId, text);
    if (result.ok) {
      showToast('Message delivered');
    }
    return result;
  };

  const toggleSaveOpportunity = (oppId: string) => {
    setSavedOpportunityIds((prev) => {
      const exists = prev.includes(oppId);
      showToast(exists ? 'Removed from saved opportunities' : 'Opportunity bookmarked', exists ? 'info' : 'success');
      return exists ? prev.filter((id) => id !== oppId) : [...prev, oppId];
    });
  };

  const applyToOpportunity = (oppId: string, coverNote: string) => {
    const already = opportunityApplications.some(
      (a) => a.opportunityId === oppId && a.applicantId === currentUser.id
    );
    if (already) {
      showToast('You have already applied for this role', 'info');
      return;
    }
    const opp = opportunities.find((o) => o.id === oppId);
    setOpportunityApplications((prev) => [
      {
        id: `oa-${Date.now()}`,
        opportunityId: oppId,
        applicantId: currentUser.id,
        status: 'Applied',
        appliedAt: 'Just now',
        coverNote: coverNote.trim() || 'Excited to apply via the MSGI One Alumni Network.',
      },
      ...prev,
    ]);
    pushNotification(
      'opportunity_match',
      'Application Submitted',
      `Your application for ${opp?.title || 'role'} at ${opp?.company || ''} has been recorded.`,
      { tab: 'opportunities' }
    );
    showToast(`Applied to ${opp?.company || 'opportunity'}!`);
  };

  const updateApplicationStatus = (appId: string, status: ApplicationStatus) => {
    setOpportunityApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
    showToast(`Application status updated to ${status}`);
  };

  const createOpportunity = (opp: Omit<Opportunity, 'id' | 'postedAt' | 'moderated' | 'postedById'>) => {
    const created: Opportunity = {
      ...opp,
      id: `opp-${Date.now()}`,
      postedById: currentUser.id,
      postedAt: 'Just now',
      moderated: true,
    };
    setOpportunities((prev) => [created, ...prev]);
    pushNotification(
      'opportunity_match',
      `New ${created.type}: ${created.title}`,
      `${currentUser.fullName} shared a new opportunity at ${created.company}.`,
      { tab: 'opportunities' }
    );
    showToast('Opportunity published to Hub');
  };

  const createProject = (
    proj: Omit<Project, 'id' | 'ownerId' | 'teamMemberIds' | 'milestones' | 'createdAt' | 'moderated'>
  ) => {
    const created: Project = {
      ...proj,
      id: `proj-${Date.now()}`,
      ownerId: currentUser.id,
      teamMemberIds: [currentUser.id],
      milestones: [
        { id: `ms-${Date.now()}-1`, title: 'Kickoff & Architecture Specification', dueDate: 'Week 2', completed: false },
        { id: `ms-${Date.now()}-2`, title: 'MVP Build & Peer Review', dueDate: 'Week 6', completed: false },
        { id: `ms-${Date.now()}-3`, title: 'Final Showcase & Documentation', dueDate: 'Week 10', completed: false },
      ],
      createdAt: 'Just now',
      moderated: true,
    };
    setProjects((prev) => [created, ...prev]);
    pushNotification(
      'project_match',
      `New Project: ${created.title}`,
      `${currentUser.fullName} launched a ${created.category} collaboration looking for contributors.`,
      { tab: 'community', subView: 'projects' }
    );
    showToast('Project published to Collaboration Hub');
  };

  const applyToProject = (projectId: string, roleApplied: string, skills: string[], message: string) => {
    const existing = projectApplications.find(
      (pa) => pa.projectId === projectId && pa.applicantId === currentUser.id
    );
    if (existing) {
      showToast('Join request already sent for this project', 'info');
      return;
    }
    setProjectApplications((prev) => [
      {
        id: `pa-${Date.now()}`,
        projectId,
        applicantId: currentUser.id,
        roleApplied,
        skills,
        message,
        status: 'Pending',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    showToast('Project join request submitted');
  };

  const respondProjectApplication = (appId: string, accept: boolean) => {
    const targetApp = projectApplications.find((a) => a.id === appId);
    setProjectApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: accept ? 'Accepted' : 'Rejected' } : a))
    );
    if (accept && targetApp) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === targetApp.projectId && !p.teamMemberIds.includes(targetApp.applicantId)
            ? { ...p, teamMemberIds: [...p.teamMemberIds, targetApp.applicantId] }
            : p
        )
      );
      pushNotification(
        'project_status',
        'Project Application Accepted',
        `You were accepted as ${targetApp.roleApplied}! Check team milestones.`,
        { tab: 'community', subView: 'projects' }
      );
    }
    showToast(accept ? 'Applicant added to project team' : 'Application declined', accept ? 'success' : 'info');
  };

  const toggleProjectMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : p
      )
    );
    showToast('Milestone progress updated');
  };

  const createMemory = (
    mem: Omit<Memory, 'id' | 'authorId' | 'likedByIds' | 'comments' | 'moderationStatus'>
  ) => {
    const created: Memory = {
      ...mem,
      id: `mem-${Date.now()}`,
      authorId: currentUser.id,
      likedByIds: [currentUser.id],
      comments: [],
      moderationStatus: 'approved',
    };
    setMemories((prev) => [created, ...prev]);
    showToast('Memory shared to Memory Lane');
  };

  const toggleMemoryLike = (memoryId: string) => {
    setMemories((prev) =>
      prev.map((m) => {
        if (m.id !== memoryId) return m;
        const liked = m.likedByIds.includes(currentUser.id);
        return {
          ...m,
          likedByIds: liked
            ? m.likedByIds.filter((id) => id !== currentUser.id)
            : [...m.likedByIds, currentUser.id],
        };
      })
    );
  };

  const addMemoryComment = (memoryId: string, text: string) => {
    if (!text.trim()) return;
    setMemories((prev) =>
      prev.map((m) =>
        m.id === memoryId
          ? {
              ...m,
              comments: [
                ...m.comments,
                {
                  id: `mc-${Date.now()}`,
                  authorId: currentUser.id,
                  text: text.trim(),
                  createdAt: 'Just now',
                },
              ],
            }
          : m
      )
    );
    showToast('Comment posted');
  };

  const createEvent = (
    evt: Omit<
      EventItem,
      'id' | 'organizerId' | 'qrCodeToken' | 'registeredIds' | 'interestedIds' | 'checkedInIds' | 'galleryImages' | 'feedback'
    >
  ) => {
    const created: EventItem = {
      ...evt,
      id: `evt-${Date.now()}`,
      organizerId: currentUser.id,
      qrCodeToken: `MSGI-EVT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      registeredIds: [currentUser.id],
      interestedIds: [],
      checkedInIds: [],
      galleryImages: [],
      feedback: [],
    };
    setEvents((prev) => [created, ...prev]);
    pushNotification(
      'event_reminder',
      `New Event: ${created.title}`,
      `${created.date} · ${created.venue}`,
      { tab: 'community', subView: 'events' }
    );
    showToast('Event published!');
  };

  const toggleEventRegister = (eventId: string) => {
    setEvents((prev) =>
      prev.map((e) => {
        if (e.id !== eventId) return e;
        const reg = e.registeredIds.includes(currentUser.id);
        if (!reg) {
          pushNotification(
            'event_registered',
            `Registered: ${e.title}`,
            `Your digital pass (${e.qrCodeToken}) is ready for ${e.date}.`,
            { tab: 'community', subView: 'events' }
          );
          showToast('Registration confirmed! QR pass ready.');
        } else {
          showToast('Registration cancelled', 'info');
        }
        return {
          ...e,
          registeredIds: reg
            ? e.registeredIds.filter((id) => id !== currentUser.id)
            : [...e.registeredIds, currentUser.id],
        };
      })
    );
  };

  const toggleEventInterested = (eventId: string) => {
    setEvents((prev) =>
      prev.map((e) => {
        if (e.id !== eventId) return e;
        const exists = e.interestedIds.includes(currentUser.id);
        return {
          ...e,
          interestedIds: exists
            ? e.interestedIds.filter((id) => id !== currentUser.id)
            : [...e.interestedIds, currentUser.id],
        };
      })
    );
  };

  const checkInEventQR = (eventId: string) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId && !e.checkedInIds.includes(currentUser.id)
          ? { ...e, checkedInIds: [...e.checkedInIds, currentUser.id] }
          : e
      )
    );
    showToast('QR Attendance Checked In!');
  };

  const submitEventFeedback = (eventId: string, rating: number, comment: string) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? {
              ...e,
              feedback: [
                ...e.feedback,
                {
                  id: `fb-${Date.now()}`,
                  userId: currentUser.id,
                  rating,
                  comment,
                  createdAt: 'Just now',
                },
              ],
            }
          : e
      )
    );
    showToast('Thank you for your event feedback!');
  };

  const addEventPhoto = (eventId: string, imageUrl: string) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === eventId ? { ...e, galleryImages: [...e.galleryImages, imageUrl] } : e))
    );
    showToast('Event photograph uploaded');
  };

  const postQuestion = (
    title: string,
    description: string,
    category: Question['category'],
    isAnonymous: boolean
  ) => {
    const created: Question = {
      id: `q-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category,
      authorId: currentUser.id,
      isAnonymous,
      createdAt: 'Just now',
      followerIds: [currentUser.id],
      answers: [],
    };
    setQuestions((prev) => [created, ...prev]);
    showToast('Question posted to Ask an Alum');
  };

  const recommendAskAlumAnswers = async (
    title: string,
    description: string,
    category: Question['category']
  ) => {
    const token = await ensureChatSession();
    if (!token) {
      return {
        ok: false,
        code: 'AUTH_SESSION_UNAVAILABLE',
        error: 'Unable to authenticate with the server for AI recommendation. You can still submit your question directly.',
      };
    }

    const candidates = questions
      .filter((q) => q.answers.length > 0)
      .slice(0, 60)
      .map((q) => ({
        id: q.id,
        title: q.title,
        category: q.category,
        description: q.description,
        answerSummaries: q.answers.map((a) => a.body),
      }));

    try {
      const res = await fetch('/api/qa/recommend', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description, category, candidates }),
      });

      const payload = (await res.json()) as {
        analysis?: { topic: string; intent: string; keywords: string[] };
        recommendations?: Array<{ questionId: string; relevanceScore: number; matchReason: string }>;
        error?: string;
        code?: string;
      };

      if (!res.ok) {
        return {
          ok: false,
          code: payload.code || 'AI_ERROR',
          error:
            payload.error ||
            'AI answer recommendation is unavailable right now. You can still submit your question directly.',
        };
      }

      return {
        ok: true,
        analysis: payload.analysis,
        recommendations: payload.recommendations || [],
      };
    } catch {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Unable to reach the AI recommendation service. You can still submit your question directly.',
      };
    }
  };

  const postAnswer = (questionId: string, body: string) => {
    if (!body.trim()) return;
    const targetQ = questions.find((q) => q.id === questionId);
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              answers: [
                ...q.answers,
                {
                  id: `ans-${Date.now()}`,
                  questionId,
                  authorId: currentUser.id,
                  body: body.trim(),
                  helpfulVotes: 1,
                  upvotedByIds: [currentUser.id],
                  isMarkedHelpful: false,
                  createdAt: 'Just now',
                },
              ],
            }
          : q
      )
    );
    pushNotification(
      'question_answered',
      'New Alumni Answer',
      `${currentUser.fullName} answered "${targetQ?.title.slice(0, 50) || 'Question'}..."`,
      { tab: 'community', subView: 'qa' }
    );
    showToast('Answer published!');
  };

  const toggleUpvoteAnswer = (questionId: string, answerId: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              answers: q.answers.map((a) => {
                if (a.id !== answerId) return a;
                const voted = a.upvotedByIds.includes(currentUser.id);
                return {
                  ...a,
                  helpfulVotes: voted ? Math.max(0, a.helpfulVotes - 1) : a.helpfulVotes + 1,
                  upvotedByIds: voted
                    ? a.upvotedByIds.filter((id) => id !== currentUser.id)
                    : [...a.upvotedByIds, currentUser.id],
                };
              }),
            }
          : q
      )
    );
  };

  const toggleMarkHelpfulAnswer = (questionId: string, answerId: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              answers: q.answers.map((a) =>
                a.id === answerId ? { ...a, isMarkedHelpful: !a.isMarkedHelpful } : a
              ),
            }
          : q
      )
    );
  };

  const toggleFollowQuestion = (questionId: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        const following = q.followerIds.includes(currentUser.id);
        return {
          ...q,
          followerIds: following
            ? q.followerIds.filter((id) => id !== currentUser.id)
            : [...q.followerIds, currentUser.id],
        };
      })
    );
  };

  const requestMentorship = (
    req: Omit<MentorshipRequest, 'id' | 'menteeId' | 'status' | 'createdAt'>
  ) => {
    const mentor =
      mentors.find((m) => m.id === req.mentorId) || users.find((u) => u.id === req.mentorId);
    setMentorshipRequests((prev) => [
      {
        ...req,
        id: `mr-${Date.now()}`,
        menteeId: currentUser.id,
        status: 'Pending',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    pushNotification(
      'mentorship_request',
      'Mentorship Request Sent',
      `Your request to ${mentor?.fullName || 'mentor'} for ${req.preferredDay} (${req.preferredTime}) is pending review.`,
      { tab: 'profile', subView: 'mentors' }
    );
    showToast(`Mentorship request sent to ${mentor?.fullName || 'mentor'}`);
  };

  const respondMentorshipRequest = (
    reqId: string,
    status: MentorshipStatus,
    noteOrLink?: string
  ) => {
    setMentorshipRequests((prev) =>
      prev.map((r) => {
        if (r.id !== reqId) return r;
        return {
          ...r,
          status,
          meetingLink:
            status === 'Approved'
              ? noteOrLink || `https://meet.msgione.edu/session-${r.id}`
              : r.meetingLink,
          rescheduleNote: status === 'Rescheduled' ? noteOrLink : r.rescheduleNote,
        };
      })
    );
    pushNotification(
      status === 'Approved' ? 'mentorship_approved' : 'mentorship_rescheduled',
      `Mentorship ${status}`,
      noteOrLink || `Session status updated to ${status}.`,
      { tab: 'profile', subView: 'mentors' }
    );
    showToast(`Mentorship request ${status.toLowerCase()}`);
  };

  const submitMentorshipFeedback = (reqId: string, rating: number, comment: string) => {
    setMentorshipRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              status: 'Completed',
              feedback: { rating, comment, submittedAt: 'Just now' },
            }
          : r
      )
    );
    showToast('Mentorship session feedback recorded');
  };

  const postAnnouncement = (
    title: string,
    body: string,
    audience: Announcement['audience'],
    department: string
  ) => {
    setAnnouncements((prev) => [
      {
        id: `ann-${Date.now()}`,
        title,
        body,
        authorId: currentUser.id,
        audience,
        department,
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    pushNotification('announcement', title, body, { tab: 'home' });
    showToast('Announcement broadcasted to community');
  };

  const verifyAlumni = (userId: string, status: VerificationStatus) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, verificationStatus: status } : u))
    );
    showToast(`Alumni verification set to ${status}`);
  };

  const moderateMemory = (memoryId: string, status: Memory['moderationStatus']) => {
    setMemories((prev) =>
      prev.map((m) => (m.id === memoryId ? { ...m, moderationStatus: status } : m))
    );
    showToast(`Memory ${status}`);
  };

  const resolveReport = (reportId: string, status: ReportedContent['status']) => {
    setReportedContent((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
    showToast(`Report marked ${status}`);
  };

  const reportContent = (
    targetType: ReportedContent['targetType'],
    targetId: string,
    targetTitle: string,
    reason: string
  ) => {
    setReportedContent((prev) => [
      {
        id: `rep-${Date.now()}`,
        targetType,
        targetId,
        targetTitle,
        reason,
        reportedById: currentUser.id,
        status: 'open',
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    showToast('Content reported for administrator review', 'info');
  };

  const addDepartment = (code: string, name: string, hodName: string) => {
    setDepartments((prev) => [
      ...prev,
      {
        id: `dept-${Date.now()}`,
        code: code.toUpperCase(),
        name,
        hodName,
        establishedYear: 2026,
        studentCount: 60,
        alumniCount: 0,
      },
    ]);
    showToast(`Department ${code.toUpperCase()} added`);
  };

  const addBatch = (year: number, coordinator: string) => {
    if (batches.some((b) => b.year === year)) {
      showToast('Batch year already exists', 'warning');
      return;
    }
    setBatches((prev) =>
      [{ year, label: `Batch of ${year}`, alumniCount: 0, coordinator }, ...prev].sort(
        (a, b) => b.year - a.year
      )
    );
    showToast(`Batch of ${year} added`);
  };

  const deleteOpportunity = (oppId: string) => {
    setOpportunities((prev) => prev.filter((o) => o.id !== oppId));
    showToast('Opportunity removed by moderation', 'info');
  };

  const deleteProject = (projId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projId));
    showToast('Project removed by moderation', 'info');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');
  };

  const clearNotifications = () => {
    setNotifications([]);
    showToast('Notification inbox cleared', 'info');
  };

  const resetDemoData = () => {
    setUsers(INITIAL_USERS);
    setMentors(INITIAL_MENTORS);
    setOpportunities(INITIAL_OPPORTUNITIES);
    setProjects(INITIAL_PROJECTS);
    setMemories(INITIAL_MEMORIES);
    setEvents(INITIAL_EVENTS);
    setQuestions(INITIAL_QUESTIONS);
    setConnections(INITIAL_CONNECTIONS);
    setMentorshipRequests(INITIAL_MENTORSHIP_REQUESTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setReportedContent(INITIAL_REPORTED_CONTENT);
    void syncConversations();
    showToast('Demo state restored to initial MSGI dataset');
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        isRestoringSession,
        showAuthOnboarding,
        chatSessionExpired,
        currentUser,
        users,
        mentors,
        departments,
        batches,
        opportunities,
        savedOpportunityIds,
        opportunityApplications,
        projects,
        projectApplications,
        memories,
        events,
        questions,
        connections,
        mentorshipRequests,
        notifications,
        announcements,
        reportedContent,
        messages,
        conversations,
        chatMessages,
        activeConversationId,
        onlineUserIds,
        unreadMessageCount,
        chatConnectionState,
        smartMatchPrefs,
        recentSearches,
        globalSearchQuery,
        activeTab,
        discoverSubTab,
        communitySubTab,
        profileSubTab,
        inspectedUserId,
        notificationsOpen,
        toast,
        setActiveTab,
        setDiscoverSubTab,
        setCommunitySubTab,
        setProfileSubTab,
        setActiveConversationId,
        navigateTo,
        setInspectedUserId,
        setNotificationsOpen,
        setGlobalSearchQuery,
        addRecentSearch,
        showToast,
        authenticateWithCredentials,
        completeOnboardingUser,
        logoutToAuth,
        updateCurrentUser,
        updateSmartMatchPrefs,
        sendConnectionRequest,
        respondConnectionRequest,
        sendMessage,
        openChatWithUser,
        sendChatMessage,
        markConversationRead,
        toggleSaveOpportunity,
        applyToOpportunity,
        updateApplicationStatus,
        createOpportunity,
        createProject,
        applyToProject,
        respondProjectApplication,
        toggleProjectMilestone,
        createMemory,
        toggleMemoryLike,
        addMemoryComment,
        createEvent,
        toggleEventRegister,
        toggleEventInterested,
        checkInEventQR,
        submitEventFeedback,
        addEventPhoto,
        postQuestion,
        recommendAskAlumAnswers,
        postAnswer,
        toggleUpvoteAnswer,
        toggleMarkHelpfulAnswer,
        toggleFollowQuestion,
        requestMentorship,
        respondMentorshipRequest,
        submitMentorshipFeedback,
        postAnnouncement,
        verifyAlumni,
        moderateMemory,
        resolveReport,
        reportContent,
        addDepartment,
        addBatch,
        deleteOpportunity,
        deleteProject,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
