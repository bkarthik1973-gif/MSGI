import React from 'react';
import {
  Bell,
  Briefcase,
  Compass,
  Globe2,
  Home,
  LogOut,
  MessageSquare,
  Search,
  Shield,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MainTab } from '../types';
import { Avatar, MsgiCrest } from './ui/Shared';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    activeTab,
    navigateTo,
    notifications,
    setNotificationsOpen,
    logoutToAuth,
    discoverSubTab,
    communitySubTab,
    profileSubTab,
    unreadMessageCount,
  } = useApp();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: Array<{ id: MainTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'discover', label: 'Discover', icon: <Compass className="w-5 h-5" /> },
    { id: 'opportunities', label: 'Opportunities', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'community', label: 'Community', icon: <Users className="w-5 h-5" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-5 h-5" />, badge: unreadMessageCount },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <MsgiCrest size={34} />
          <div className="min-w-0">
            <p className="font-display font-bold text-base text-[#0B1F3A] leading-tight truncate">
              MSGI One
            </p>
            <p className="text-[11px] text-slate-500 truncate">Alumni &amp; Campus Hub</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#0B1F3A] text-white'
                    : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`min-w-[20px] h-[20px] px-1.5 text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums ${
                      active ? 'bg-[#0D9488] text-white' : 'bg-[#0D9488]/15 text-[#0D9488]'
                    }`}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-5 pb-2 px-3">
            <p className="text-[11px] font-semibold text-slate-400">All 8 Features</p>
          </div>
          <div className="space-y-0.5 text-xs">
            {[
              { label: 'Smart Match', tab: 'discover' as MainTab, sub: 'match', active: activeTab === 'discover' && discoverSubTab === 'match' },
              { label: 'Opportunity Hub', tab: 'opportunities' as MainTab, sub: undefined, active: activeTab === 'opportunities' },
              { label: 'Memory Lane', tab: 'community' as MainTab, sub: 'memories', active: activeTab === 'community' && communitySubTab === 'memories' },
              { label: 'Reunions & Events', tab: 'community' as MainTab, sub: 'events', active: activeTab === 'community' && communitySubTab === 'events' },
              { label: 'Project Hub', tab: 'community' as MainTab, sub: 'projects', active: activeTab === 'community' && communitySubTab === 'projects' },
              { label: 'Ask an Alum Q&A', tab: 'community' as MainTab, sub: 'qa', active: activeTab === 'community' && communitySubTab === 'qa' },
              { label: 'Mentor Connect', tab: 'profile' as MainTab, sub: 'mentors', active: activeTab === 'profile' && profileSubTab === 'mentors' },
              { label: 'Global Alumni Map', tab: 'discover' as MainTab, sub: 'map', active: activeTab === 'discover' && discoverSubTab === 'map' },
            ].map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => navigateTo(link.tab, link.sub)}
                className={`w-full text-left px-3.5 py-2 rounded-lg transition-colors truncate ${
                  link.active
                    ? 'text-[#0D9488] font-semibold bg-[#0D9488]/10'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {link.label}
              </button>
            ))}

            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigateTo('profile', 'admin')}
                className={`w-full text-left px-3.5 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors ${
                  activeTab === 'profile' && profileSubTab === 'admin'
                    ? 'text-[#0B1F3A] bg-slate-100'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Shield className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Admin Console</span>
              </button>
            )}
          </div>
        </nav>

        {/* Signed-in Session & Logout in Sidebar */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70 space-y-2.5">
          <div className="px-1">
            <p className="text-[11px] font-medium text-slate-500">Signed in as</p>
            <p className="text-xs font-semibold text-[#0B1F3A] truncate">{currentUser.fullName}</p>
            <p className="text-[11px] text-slate-500 capitalize">{currentUser.role} Account</p>
          </div>
          <button
            type="button"
            onClick={logoutToAuth}
            className="w-full py-2 px-3 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-[#0B1F3A] text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Compact Sticky Top App Bar (<=54px height on mobile) */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0 lg:hidden">
            <MsgiCrest size={30} />
            <span className="font-display font-bold text-base text-[#0B1F3A] whitespace-nowrap">
              MSGI One
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-sm text-slate-600 min-w-0">
            <span className="font-display font-semibold text-[#0B1F3A] capitalize truncate">
              {activeTab === 'home'
                ? 'Dashboard'
                : activeTab === 'discover'
                ? 'Discover & Alumni Map'
                : activeTab === 'opportunities'
                ? 'Opportunity Hub'
                : activeTab === 'community'
                ? 'MSGI Community'
                : activeTab === 'messages'
                ? 'Direct Messages'
                : 'Profile & Network'}
            </span>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <span className="text-xs text-slate-500 capitalize whitespace-nowrap">
              {currentUser.role} Workspace
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={logoutToAuth}
              className="lg:hidden min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 hover:bg-red-50 hover:text-red-700 text-[#0B1F3A] rounded-lg px-2.5 py-1.5 border border-slate-200 transition-colors"
              aria-label="Log out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('discover', 'directory')}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 transition-colors"
              aria-label="Search network"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-100 transition-colors"
              aria-label={`Notifications (${unreadCount} unread)`}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 bg-[#0D9488] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigateTo('profile', currentUser.role === 'admin' ? 'admin' : 'overview')}
              className="hidden sm:flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <Avatar user={currentUser} size="sm" showVerified />
              <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                {currentUser.fullName.split(' ')[0]}
              </span>
            </button>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-6 items-center px-0.5"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 transition-colors ${
                active ? 'text-[#0B1F3A]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className={`relative ${active ? 'text-[#0D9488]' : ''}`}>
                {item.icon}
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 bg-[#0D9488] text-white text-[9px] font-bold rounded-full flex items-center justify-center tabular-nums">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </span>
              <span className={`text-[10px] tracking-tight truncate max-w-full ${active ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
