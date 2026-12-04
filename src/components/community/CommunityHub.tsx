import React from 'react';
import { Calendar, FolderGit2, Heart, HelpCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AskAlumView } from './AskAlumView';
import { EventsView } from './EventsView';
import { MemoryLaneView } from './MemoryLaneView';
import { ProjectsView } from './ProjectsView';

export const CommunityHub: React.FC = () => {
  const { communitySubTab, setCommunitySubTab } = useApp();

  const tabs = [
    { id: 'memories' as const, label: 'Memory Lane', icon: <Heart className="w-4 h-4" /> },
    { id: 'events' as const, label: 'Reunions & Events', icon: <Calendar className="w-4 h-4" /> },
    { id: 'projects' as const, label: 'Project Hub', icon: <FolderGit2 className="w-4 h-4" /> },
    { id: 'qa' as const, label: 'Ask an Alum', icon: <HelpCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#0B1F3A]">
            MSGI Community
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Campus memories, reunions &amp; events, collaborative projects, and alumni Q&amp;A
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto no-scrollbar max-w-full">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCommunitySubTab(t.id)}
              className={`px-3 py-2 text-xs font-medium rounded-lg flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                communitySubTab === t.id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {communitySubTab === 'memories' && <MemoryLaneView />}
      {communitySubTab === 'events' && <EventsView />}
      {communitySubTab === 'projects' && <ProjectsView />}
      {communitySubTab === 'qa' && <AskAlumView />}
    </div>
  );
};
