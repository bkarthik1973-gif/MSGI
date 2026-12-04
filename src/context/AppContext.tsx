import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ADMIN_USER,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CONNECTIONS,
  INITIAL_EVENTS,
  INITIAL_MEMORIES,
  INITIAL_MENTORS,
  INITIAL_MENTORSHIP_REQUESTS,
  INITIAL_MESSAGES,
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
  DepartmentItem,
  DirectMessage,
  EventItem,
  MainTab,
  Memory,
  MentorshipRequest,
  MentorshipStatus,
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
  showAuthOnboarding: boolean;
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
  sendMessage: (toUserId: string, text: string) => void;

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

interface DemoAccountRecord {
  identifiers: string[];
  passcode: string;
  userId: string;
  role: UserRole;
  displayName: string;
}

const DEMO_AUTH_ACCOUNTS: DemoAccountRecord[] = [
  {
    identifiers: ['student@msgi.edu.in', 'student'],
    passcode: 'Student@123',
    userId: 'student-demo',
    role: 'student',
    displayName: 'MSGI Student',
  },
  {
    identifiers: ['alumni@msgi.edu.in', 'alumni001@example.com', 'vikram.r@msgi.edu.in', 'alumni'],
    passcode: 'Alumni@123',
    userId: 'AL001',
    role: 'alumni',
    displayName: 'Vikram R',
  },
  {
    identifiers: ['faculty@msgi.edu.in', 'staff001@example.com', 'rohit.iyer@msgi.edu.in', 'faculty'],
    passcode: 'Faculty@123',
    userId: 'ST001',
    role: 'faculty',
    displayName: 'Rohit Iyer',
  },
  {
    identifiers: ['admin@msgi.edu.in', 'msgi.admin@msgi.edu.in'],
    passcode: 'Admin@MSGI2026',
    userId: 'admin-1',
    role: 'admin',
    displayName: 'MSGI Administrator',
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Mandatory login on every app entry — never auto-login or persist auth sessions across restarts
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [showAuthOnboarding, setShowAuthOnboarding] = useState<boolean>(true);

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
  const [messages, setMessages] = useState<DirectMessage[]>(INITIAL_MESSAGES);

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

  const authenticateWithCredentials = async (
    identifier: string,
    password: string,
    rememberMe: boolean
  ): Promise<{ ok: boolean; error?: string; role?: UserRole }> => {
    await new Promise((resolve) => setTimeout(resolve, 450));

    const normalizedId = identifier.trim().toLowerCase();
    const match = DEMO_AUTH_ACCOUNTS.find(
      (acct) => acct.identifiers.includes(normalizedId) && acct.passcode === password
    );

    if (!match) {
      return {
        ok: false,
        error: 'Invalid username/email or password. Please check your credentials and try again.',
      };
    }

    // Remember only the non-sensitive username/email input hint when requested; never persist an authenticated session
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

    setCurrentUserId(match.userId);
    setIsAuthenticated(true);
    setShowAuthOnboarding(false);
    setInspectedUserId(null);
    setNotificationsOpen(false);
    setActiveTab(match.role === 'admin' ? 'profile' : 'home');
    setProfileSubTab(match.role === 'admin' ? 'admin' : 'overview');
    try {
      window.history.pushState({ msgiAuthenticated: true }, '', window.location.pathname);
    } catch {
      // ignore history errors
    }
    showToast(`Welcome back, ${match.displayName}`);
    return { ok: true, role: match.role };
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
    try {
      localStorage.removeItem(LEGACY_REMEMBERED_SESSION_KEY);
      window.history.replaceState({ msgiAuthenticated: false }, '', window.location.pathname);
    } catch {
      // ignore storage/history errors
    }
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

  const sendMessage = (toUserId: string, text: string) => {
    if (!text.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        fromId: currentUser.id,
        toId: toUserId,
        text: text.trim(),
        timestamp: 'Just now',
      },
    ]);
    showToast('Message delivered');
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
    setMessages(INITIAL_MESSAGES);
    showToast('Demo state restored to initial MSGI dataset');
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        showAuthOnboarding,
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
