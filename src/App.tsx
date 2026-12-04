/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { AuthFlow } from './components/auth/AuthFlow';
import { HomeDashboard } from './components/home/HomeDashboard';
import { DiscoverHub } from './components/discover/DiscoverHub';
import { OpportunityHub } from './components/opportunities/OpportunityHub';
import { CommunityHub } from './components/community/CommunityHub';
import { ProfileView } from './components/profile/ProfileView';
import { MessagesView } from './components/chat/MessagesView';
import { AlumniProfileModal } from './components/profile/AlumniProfileModal';
import { NotificationsDrawer } from './components/notifications/NotificationsDrawer';
import { ToastBanner } from './components/ui/Shared';

const AppContent: React.FC = () => {
  const { isAuthenticated, isRestoringSession, showAuthOnboarding, activeTab, toast } = useApp();

  if (isRestoringSession) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-[#0B1F3A] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-500">Loading MSGI One...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || showAuthOnboarding) {
    return (
      <>
        <AuthFlow />
        <ToastBanner toast={toast} />
      </>
    );
  }

  return (
    <>
      <Layout>
        {activeTab === 'home' && <HomeDashboard />}
        {activeTab === 'discover' && <DiscoverHub />}
        {activeTab === 'opportunities' && <OpportunityHub />}
        {activeTab === 'community' && <CommunityHub />}
        {activeTab === 'messages' && <MessagesView />}
        {activeTab === 'profile' && <ProfileView />}
      </Layout>

      <AlumniProfileModal />
      <NotificationsDrawer />
      <ToastBanner toast={toast} />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
