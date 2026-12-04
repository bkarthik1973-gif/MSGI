import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Compass,
  FolderGit2,
  Globe2,
  GraduationCap,
  Heart,
  HelpCircle,
  Megaphone,
  Search,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeAlumniMatches, computeRelevantOpportunities } from '../../utils/matching';
import { Avatar, ModalSheet, MsgiCrest, ResilientImage } from '../ui/Shared';

export const HomeDashboard: React.FC = () => {
  const {
    currentUser,
    users,
    mentors,
    opportunities,
    events,
    projects,
    memories,
    announcements,
    connections,
    mentorshipRequests,
    smartMatchPrefs,
    navigateTo,
    setInspectedUserId,
    setGlobalSearchQuery,
    addRecentSearch,
    respondConnectionRequest,
    postAnnouncement,
    toggleEventRegister,
  } = useApp();

  const [searchText, setSearchText] = useState('');
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annAudience, setAnnAudience] = useState<'All' | 'Students' | 'Alumni' | 'Faculty'>('All');

  // Compute profile completion percentage dynamically
  const profileCompletion = useMemo(() => {
    let score = 40;
    if (currentUser.bio.length > 20) score += 15;
    if (currentUser.skills.length >= 3) score += 15;
    if (currentUser.careerInterests.length >= 1) score += 15;
    if (currentUser.role === 'alumni' && currentUser.company) score += 15;
    else if (currentUser.role === 'student' && currentUser.careerGoal) score += 15;
    else if (currentUser.role === 'faculty' || currentUser.role === 'admin') score += 15;
    return Math.min(100, score);
  }, [currentUser]);

  const topMatches = useMemo(
    () => computeAlumniMatches(users, smartMatchPrefs, currentUser.department).slice(0, 6),
    [users, smartMatchPrefs, currentUser.department]
  );

  const relevantOpps = useMemo(
    () => computeRelevantOpportunities(opportunities, currentUser).slice(0, 4),
    [opportunities, currentUser]
  );

  const upcomingEvents = useMemo(
    () => events.filter((e) => !e.isPast).slice(0, 4),
    [events]
  );

  const trendingProjects = useMemo(
    () => projects.filter((p) => p.status !== 'Completed').slice(0, 4),
    [projects]
  );

  const recentMemories = useMemo(
    () => memories.filter((m) => m.moderationStatus === 'approved').slice(0, 4),
    [memories]
  );

  const recommendedMentors = useMemo(
    () => mentors.filter((m) => m.id !== currentUser.id).slice(0, 4),
    [mentors, currentUser.id]
  );

  const pendingIncomingConnections = useMemo(
    () => connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending'),
    [connections, currentUser.id]
  );

  const pendingMentorships = useMemo(
    () =>
      mentorshipRequests.filter(
        (m) => (m.mentorId === currentUser.id || m.menteeId === currentUser.id) && m.status === 'Pending'
      ),
    [mentorshipRequests, currentUser.id]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchText.trim()) {
      navigateTo('discover', 'directory');
      return;
    }
    setGlobalSearchQuery(searchText.trim());
    addRecentSearch(searchText.trim());
    navigateTo('discover', 'directory');
  };

  const quickActions = [
    { label: 'Smart AI Match', sub: 'Personalized alumni', icon: <Sparkles className="w-5 h-5" />, onClick: () => navigateTo('discover', 'match') },
    { label: 'Opportunity Hub', sub: `${opportunities.length} active roles`, icon: <Briefcase className="w-5 h-5" />, onClick: () => navigateTo('opportunities') },
    { label: 'Memory Lane', sub: `${memories.length} batch stories`, icon: <Heart className="w-5 h-5" />, onClick: () => navigateTo('community', 'memories') },
    { label: 'Events & Reunions', sub: `${upcomingEvents.length} upcoming`, icon: <Calendar className="w-5 h-5" />, onClick: () => navigateTo('community', 'events') },
    { label: 'Project Hub', sub: `${trendingProjects.length} open teams`, icon: <FolderGit2 className="w-5 h-5" />, onClick: () => navigateTo('community', 'projects') },
    { label: 'Ask an Alum', sub: 'Career Q&A forum', icon: <HelpCircle className="w-5 h-5" />, onClick: () => navigateTo('community', 'qa') },
    { label: 'Mentor Connect', sub: '1-on-1 guidance', icon: <GraduationCap className="w-5 h-5" />, onClick: () => navigateTo('profile', 'mentors') },
    { label: 'Global Alumni Map', sub: '18+ world hubs', icon: <Globe2 className="w-5 h-5" />, onClick: () => navigateTo('discover', 'map') },
  ];

  const handleAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    postAnnouncement(annTitle.trim(), annBody.trim(), annAudience, currentUser.department);
    setAnnTitle('');
    setAnnBody('');
    setAnnounceOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Hero Card */}
      <section className="bg-[#0B1F3A] text-white rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="min-w-0 flex items-start gap-3.5">
            <MsgiCrest size={48} className="mt-0.5 hidden sm:flex" />
            <div className="min-w-0">
              <p className="text-xs text-[#2DD4BF] font-medium">
                Meenakshi Sundararajan Group of Institutions · {currentUser.department}
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl mt-1 text-balance">
                Welcome back, {currentUser.fullName.split(' ')[0]}
              </h1>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                {currentUser.role === 'student' &&
                  'Explore AI-matched alumni mentors, live internship referrals, and collaborative projects tailored to your goals.'}
                {currentUser.role === 'alumni' &&
                  'Give back to MSGI by mentoring juniors, posting referrals, launching projects, and reconnecting with your batch.'}
                {currentUser.role === 'faculty' &&
                  'Guide student cohorts, publish academic & placement announcements, and connect industry alumni with campus labs.'}
                {currentUser.role === 'admin' &&
                  'Oversee alumni verification, moderate community uploads, and monitor institutional engagement across batches.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white/10 rounded-2xl p-3.5 shrink-0">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="4" />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="#2DD4BF"
                  strokeWidth="4"
                  strokeDasharray={125.6}
                  strokeDashoffset={125.6 - (125.6 * profileCompletion) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-xs font-bold tabular-nums">{profileCompletion}%</span>
            </div>
            <div>
              <p className="text-xs font-semibold">Profile Strength</p>
              <button
                type="button"
                onClick={() => navigateTo('profile', currentUser.role === 'admin' ? 'admin' : 'overview')}
                className="text-xs text-[#2DD4BF] hover:underline mt-0.5 font-medium"
              >
                {currentUser.role === 'admin' ? 'Open Admin Console' : 'Complete & Manage'}
              </button>
            </div>
          </div>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search alumni, skills, companies, opportunities..."
            className="w-full pl-11 pr-24 py-3 bg-white text-slate-900 placeholder:text-slate-400 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2DD4BF]"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 bg-[#0D9488] text-white text-xs font-semibold rounded-lg hover:bg-[#0f766e] transition-colors"
          >
            Search
          </button>
        </form>
      </section>

      {/* Role-Specific Action Banner (Alumni / Faculty / Admin shortcuts) */}
      {(currentUser.role === 'alumni' || currentUser.role === 'faculty' || currentUser.role === 'admin') && (
        <section className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-sm text-[#0B1F3A]">
              {currentUser.role === 'admin'
                ? 'Administrator Operations'
                : currentUser.role === 'faculty'
                ? 'Faculty & Guidance Actions'
                : 'Alumni Contributor Actions'}
            </h2>
            <p className="text-xs text-slate-500">
              {currentUser.role === 'admin'
                ? 'Review pending alumni verifications, reports, and institutional engagement metrics.'
                : currentUser.role === 'faculty'
                ? 'Broadcast academic announcements or mentor final-year students.'
                : 'Post referrals, launch student projects, host events, or manage mentorship slots.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigateTo('profile', 'admin')}
                className="px-3.5 py-2 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl hover:bg-[#132f57]"
              >
                Open Admin Dashboard
              </button>
            )}
            {(currentUser.role === 'faculty' || currentUser.role === 'admin') && (
              <button
                type="button"
                onClick={() => setAnnounceOpen(true)}
                className="px-3.5 py-2 bg-[#0D9488] text-white text-xs font-medium rounded-xl hover:bg-[#0f766e]"
              >
                Post Announcement
              </button>
            )}
            {currentUser.role === 'alumni' && (
              <>
                <button
                  type="button"
                  onClick={() => navigateTo('opportunities')}
                  className="px-3.5 py-2 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl"
                >
                  Share Job / Referral
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('community', 'projects')}
                  className="px-3.5 py-2 bg-slate-100 text-[#0B1F3A] text-xs font-medium rounded-xl hover:bg-slate-200"
                >
                  Launch Project
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('profile', 'mentors')}
                  className="px-3.5 py-2 bg-slate-100 text-[#0B1F3A] text-xs font-medium rounded-xl hover:bg-slate-200"
                >
                  Mentor Schedule
                </button>
              </>
            )}
          </div>
        </section>
      )}

      {/* Quick Action Cards (8 Core Features) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-base text-[#0B1F3A]">Explore MSGI One</h2>
          <span className="text-xs text-slate-500">8 interconnected modules</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((qa) => (
            <button
              key={qa.label}
              type="button"
              onClick={qa.onClick}
              className="bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:border-[#0D9488] transition-colors group"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#0B1F3A] group-hover:bg-[#0D9488] group-hover:text-white flex items-center justify-center transition-colors mb-2.5">
                {qa.icon}
              </div>
              <p className="font-display font-semibold text-sm text-[#0B1F3A] truncate">
                {qa.label}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{qa.sub}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Pending Connections & Mentorship Requests Shortcut */}
      {(pendingIncomingConnections.length > 0 || pendingMentorships.length > 0) && (
        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Pending Network Activity
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('profile', 'connections')}
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              Manage all
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {pendingIncomingConnections.slice(0, 2).map((conn) => {
              const sender = users.find((u) => u.id === conn.fromUserId);
              if (!sender) return null;
              return (
                <div key={conn.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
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
                      <p className="text-xs text-slate-500 truncate">{sender.headline}</p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => respondConnectionRequest(conn.id, false)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                    >
                      Ignore
                    </button>
                    <button
                      type="button"
                      onClick={() => respondConnectionRequest(conn.id, true)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-[#0B1F3A] hover:bg-[#132f57] rounded-lg flex items-center gap-1"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Accept</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* AI Alumni Matches Horizontal Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Smart AI Alumni Matches
            </h2>
            <p className="text-xs text-slate-500">
              Ranked by skills, domain goals, and MSGI department affinity
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('discover', 'match')}
            className="text-xs font-semibold text-[#0D9488] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Customize Goals</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
          {topMatches.map(({ alumni, score, explanation }) => (
            <div
              key={alumni.id}
              className="min-w-[275px] max-w-[290px] bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between shrink-0"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectedUserId(alumni.id)}
                    className="flex items-center gap-3 text-left min-w-0"
                  >
                    <Avatar user={alumni} size="md" showVerified />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-sm text-[#0B1F3A] truncate">
                        {alumni.fullName}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {alumni.department} · Batch {alumni.batchYear}
                      </p>
                    </div>
                  </button>
                  <span className="text-xs font-bold text-[#0D9488] tabular-nums shrink-0">
                    {score}% match
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-800 mt-3 truncate">
                  {alumni.jobRole} · {alumni.company}
                </p>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                  {explanation}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setInspectedUserId(alumni.id)}
                  className="flex-1 py-2 text-xs font-medium bg-[#0B1F3A] text-white rounded-xl hover:bg-[#132f57]"
                >
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('profile', 'mentors')}
                  className="px-3 py-2 text-xs font-medium bg-slate-100 text-[#0B1F3A] rounded-xl hover:bg-slate-200"
                >
                  Mentor
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Column Grid: Latest Opportunities & Upcoming Reunions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Latest Job & Internship Opportunities */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Latest Opportunities
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('opportunities')}
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              View all ({opportunities.length})
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {relevantOpps.map(({ opportunity, relevanceScore }) => (
              <button
                key={opportunity.id}
                type="button"
                onClick={() => navigateTo('opportunities')}
                className="w-full text-left py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3 hover:bg-slate-50/60 rounded-lg transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1F3A]/5 text-[#0B1F3A] font-display font-bold text-xs flex items-center justify-center shrink-0">
                    {opportunity.companyTag}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                      {opportunity.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {opportunity.company} · {opportunity.type} · {opportunity.workMode}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#0D9488] tabular-nums shrink-0">
                  {relevanceScore}% fit
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Upcoming Reunions & Events */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Upcoming Reunions &amp; Events
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('community', 'events')}
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              Event calendar
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingEvents.map((evt) => {
              const isReg = evt.registeredIds.includes(currentUser.id);
              return (
                <div
                  key={evt.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => navigateTo('community', 'events')}
                    className="text-left min-w-0"
                  >
                    <p className="text-sm font-semibold text-[#0B1F3A] truncate">{evt.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                      {evt.date} · {evt.category} · {evt.registeredIds.length} going
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEventRegister(evt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl shrink-0 transition-colors ${
                      isReg
                        ? 'bg-[#0D9488]/10 text-[#0D9488]'
                        : 'bg-[#0B1F3A] text-white hover:bg-[#132f57]'
                    }`}
                  >
                    {isReg ? 'Registered' : 'RSVP'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Trending Projects & Mentor Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Trending Projects Seeking Collaborators
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('community', 'projects')}
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              All projects
            </button>
          </div>
          <div className="space-y-3">
            {trendingProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => navigateTo('community', 'projects')}
                className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#0B1F3A] truncate">{proj.title}</p>
                  <span className="text-xs text-[#0D9488] font-medium shrink-0">
                    {proj.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 truncate">
                  {proj.category} · {proj.level} · Open: {proj.openPositions.join(', ') || 'Full'}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Mentor Recommendations
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('profile', 'mentors')}
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              Find mentors
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {recommendedMentors.map((mentor) => (
              <div
                key={mentor.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => setInspectedUserId(mentor.id)}
                  className="flex items-center gap-3 text-left min-w-0"
                >
                  <Avatar user={mentor} size="md" showVerified />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                      {mentor.fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {mentor.jobRole || mentor.designation} · {mentor.company || 'MSGI'}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('profile', 'mentors')}
                  className="px-3 py-1.5 text-xs font-medium bg-slate-100 text-[#0B1F3A] hover:bg-slate-200 rounded-xl shrink-0"
                >
                  Book Slot
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Memory Lane & Community Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Recent Memory Lane
            </h2>
            <button
              type="button"
              onClick={() => navigateTo('community', 'memories')}
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              Open gallery
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {recentMemories.map((mem) => (
              <button
                key={mem.id}
                type="button"
                onClick={() => navigateTo('community', 'memories')}
                className="text-left border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 transition-colors"
              >
                <div className="h-32 w-full overflow-hidden">
                  <ResilientImage
                    src={mem.imageUrl}
                    alt={mem.title}
                    fallbackTitle={mem.title}
                    palette={mem.imagePalette}
                    className="w-full h-full"
                  />
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-[#0B1F3A] truncate">{mem.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {mem.department} · Batch {mem.batchYear} · {mem.likedByIds.length} likes
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#0B1F3A]">
              Announcements
            </h2>
            {(currentUser.role === 'faculty' || currentUser.role === 'admin') && (
              <button
                type="button"
                onClick={() => setAnnounceOpen(true)}
                className="text-xs font-semibold text-[#0D9488] hover:underline flex items-center gap-1"
              >
                <Megaphone className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            )}
          </div>
          <div className="space-y-3.5">
            {announcements.slice(0, 4).map((ann) => {
              const author = users.find((u) => u.id === ann.authorId);
              return (
                <div key={ann.id} className="pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                  <p className="text-sm font-semibold text-[#0B1F3A]">{ann.title}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{ann.body}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    {author?.fullName || 'MSGI Office'} · {ann.audience} · {ann.createdAt}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Faculty / Admin Announcement Modal */}
      <ModalSheet
        open={announceOpen}
        onClose={() => setAnnounceOpen(false)}
        title="Publish Community Announcement"
        subtitle="Visible on MSGI One Home Dashboard and Notification Center"
      >
        <form onSubmit={handleAnnouncementSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="e.g., Campus AI Capstone Jury Dates Announced"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Target Audience</label>
            <select
              value={annAudience}
              onChange={(e) => setAnnAudience(e.target.value as typeof annAudience)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="All">All Community</option>
              <option value="Students">Students</option>
              <option value="Alumni">Alumni</option>
              <option value="Faculty">Faculty</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
            <textarea
              required
              rows={4}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Share event timelines, academic updates, or placement instructions..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAnnounceOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#0B1F3A] rounded-xl"
            >
              Broadcast
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
};
