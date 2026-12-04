import React from 'react';
import { Globe2, Search, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GlobalMapView } from './GlobalMapView';
import { SmartMatchView } from './SmartMatchView';
import { UnifiedDirectoryView } from './UnifiedDirectoryView';

export const DiscoverHub: React.FC = () => {
  const { discoverSubTab, setDiscoverSubTab } = useApp();

  const tabs = [
    { id: 'match' as const, label: 'Smart AI Match', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'directory' as const, label: 'Search & Directory', icon: <Search className="w-4 h-4" /> },
    { id: 'map' as const, label: 'Global Alumni Map', icon: <Globe2 className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#0B1F3A]">
            Discover MSGI Network
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            AI-powered alumni matching, unified community search, and global geographic chapters
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl self-start">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDiscoverSubTab(t.id)}
              className={`px-3 py-2 text-xs font-medium rounded-lg flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                discoverSubTab === t.id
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

      {discoverSubTab === 'match' && <SmartMatchView />}
      {discoverSubTab === 'directory' && <UnifiedDirectoryView />}
      {discoverSubTab === 'map' && <GlobalMapView />}
    </div>
  );
};
