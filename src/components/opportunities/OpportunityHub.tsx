import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Plus,
  Search,
} from 'lucide-react';
import { ALL_DOMAINS, ALL_SKILLS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import {
  ApplicationStatus,
  DomainTag,
  Opportunity,
  OpportunityType,
  WorkMode,
} from '../../types';
import { computeRelevantOpportunities } from '../../utils/matching';
import { EmptyState, ModalSheet } from '../ui/Shared';

const OPP_TYPES: OpportunityType[] = [
  'Internship',
  'Full-time',
  'Part-time',
  'Referral',
  'Research',
  'Freelance',
];

const APP_STATUSES: ApplicationStatus[] = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

export const OpportunityHub: React.FC = () => {
  const {
    opportunities,
    users,
    currentUser,
    savedOpportunityIds,
    opportunityApplications,
    toggleSaveOpportunity,
    applyToOpportunity,
    updateApplicationStatus,
    createOpportunity,
    setInspectedUserId,
  } = useApp();

  const [tab, setTab] = useState<'browse' | 'relevant' | 'saved' | 'tracker'>('browse');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [domainFilter, setDomainFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All');
  const [skillFilter, setSkillFilter] = useState('All');

  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [postOpen, setPostOpen] = useState(false);

  // Post form state
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState(currentUser.company || '');
  const [newType, setNewType] = useState<OpportunityType>('Internship');
  const [newDomain, setNewDomain] = useState<DomainTag>('Software Development');
  const [newLocation, setNewLocation] = useState('Bengaluru, India');
  const [newMode, setNewMode] = useState<WorkMode>('Hybrid');
  const [newComp, setNewComp] = useState('₹50,000 / month');
  const [newExp, setNewExp] = useState('0–1 years');
  const [newEligibility, setNewEligibility] = useState('Final & Pre-final year MSGI students');
  const [newDeadline, setNewDeadline] = useState('2027-01-31');
  const [newSkills, setNewSkills] = useState<string[]>(['Python', 'React']);
  const [newDesc, setNewDesc] = useState('');
  const [newUrl, setNewUrl] = useState('https://careers.example.com/msgi');

  const relevantList = useMemo(
    () => computeRelevantOpportunities(opportunities, currentUser),
    [opportunities, currentUser]
  );

  const filteredList = useMemo(() => {
    const base =
      tab === 'relevant'
        ? relevantList
        : opportunities.map((o) => ({ opportunity: o, relevanceScore: 80, matchedSkills: [] }));

    return base.filter(({ opportunity: o }) => {
      if (tab === 'saved' && !savedOpportunityIds.includes(o.id)) return false;
      if (typeFilter !== 'All' && o.type !== typeFilter) return false;
      if (domainFilter !== 'All' && o.domain !== domainFilter) return false;
      if (modeFilter !== 'All' && o.workMode !== modeFilter) return false;
      if (skillFilter !== 'All' && !o.requiredSkills.includes(skillFilter)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const text = `${o.title} ${o.company} ${o.location} ${o.requiredSkills.join(' ')} ${o.experience}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [
    tab,
    relevantList,
    opportunities,
    savedOpportunityIds,
    typeFilter,
    domainFilter,
    modeFilter,
    skillFilter,
    search,
  ]);

  const myApplications = useMemo(
    () => opportunityApplications.filter((a) => a.applicantId === currentUser.id),
    [opportunityApplications, currentUser.id]
  );

  const canPost =
    (currentUser.role === 'alumni' && currentUser.verificationStatus === 'verified') ||
    currentUser.role === 'faculty' ||
    currentUser.role === 'admin';

  const handleCreateOpp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCompany.trim()) return;
    createOpportunity({
      title: newTitle.trim(),
      company: newCompany.trim(),
      companyTag: newCompany.trim().slice(0, 2).toUpperCase(),
      type: newType,
      domain: newDomain,
      location: newLocation.trim(),
      workMode: newMode,
      requiredSkills: newSkills.length > 0 ? newSkills : ['Python'],
      eligibility: newEligibility,
      experience: newExp,
      compensation: newComp,
      deadline: newDeadline,
      description: newDesc.trim() || 'Shared via MSGI One Verified Alumni Referral Network.',
      applyUrl: newUrl.trim(),
    });
    setPostOpen(false);
    setNewTitle('');
    setNewDesc('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#0B1F3A]">
            Opportunity Hub
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Internships, full-time roles, alumni referrals, research fellowships, and application tracking
          </p>
        </div>

        {canPost && (
          <button
            type="button"
            onClick={() => setPostOpen(true)}
            className="px-4 py-2.5 bg-[#0D9488] text-white text-xs font-semibold rounded-xl hover:bg-[#0f766e] flex items-center gap-1.5 self-start shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Post Opportunity</span>
          </button>
        )}
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'browse' as const, label: `All Roles (${opportunities.length})` },
          { id: 'relevant' as const, label: 'Recommended For You' },
          { id: 'saved' as const, label: `Saved (${savedOpportunityIds.length})` },
          { id: 'tracker' as const, label: `Applications (${myApplications.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'tracker' ? (
        <section className="space-y-3">
          {myApplications.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="w-6 h-6" />}
              title="No active applications yet"
              description="Browse internships and referrals to submit your first application and track progress here."
              actionLabel="Browse Opportunities"
              onAction={() => setTab('browse')}
            />
          ) : (
            <div className="space-y-3">
              {myApplications.map((app) => {
                const opp = opportunities.find((o) => o.id === app.opportunityId);
                if (!opp) return null;
                return (
                  <div
                    key={app.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedOpp(opp)}
                        className="font-display font-bold text-base text-[#0B1F3A] hover:text-[#0D9488] text-left truncate block"
                      >
                        {opp.title}
                      </button>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {opp.company} · {opp.type} · Applied {app.appliedAt}
                      </p>
                      <p className="text-xs text-slate-600 mt-2">{app.coverNote}</p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <span className="text-xs font-semibold text-[#0D9488]">
                        Status: {app.status}
                      </span>
                      <select
                        aria-label="Update application tracking stage"
                        value={app.status}
                        onChange={(e) =>
                          updateApplicationStatus(app.id, e.target.value as ApplicationStatus)
                        }
                        className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
                      >
                        {APP_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            Stage: {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Filters */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="relative col-span-2 sm:col-span-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Role, company..."
                className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>

            <select
              aria-label="Filter by opportunity type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="All">All Types</option>
              {OPP_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by domain"
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="All">All Domains</option>
              {ALL_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by work mode"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="All">All Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>

            <select
              aria-label="Filter by skill"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="All">All Skills</option>
              {ALL_SKILLS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {filteredList.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="w-6 h-6" />}
              title="No matching opportunities"
              description="Try broadening your role type, work mode, or skill filters."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('');
                setTypeFilter('All');
                setDomainFilter('All');
                setModeFilter('All');
                setSkillFilter('All');
              }}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredList.map(({ opportunity: opp, relevanceScore }) => {
                const poster = users.find((u) => u.id === opp.postedById);
                const isSaved = savedOpportunityIds.includes(opp.id);
                const existingApp = myApplications.find((a) => a.opportunityId === opp.id);

                return (
                  <article
                    key={opp.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-[#0B1F3A] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                            {opp.companyTag}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelectedOpp(opp)}
                              className="font-display font-bold text-sm sm:text-base text-[#0B1F3A] hover:text-[#0D9488] text-left truncate block max-w-full"
                            >
                              {opp.title}
                            </button>
                            <p className="text-xs text-slate-600 mt-0.5 truncate">
                              {opp.company} · {opp.type} · {opp.workMode}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSaveOpportunity(opp.id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                          className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl transition-colors ${
                            isSaved
                              ? 'bg-[#0D9488]/10 text-[#0D9488]'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-3 tabular-nums">
                        <span>{opp.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-800">{opp.compensation}</span>
                        <span aria-hidden="true">·</span>
                        <span>Deadline {opp.deadline}</span>
                        {tab === 'relevant' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#0D9488]">{relevanceScore}% profile fit</span>
                          </>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                        {opp.description}
                      </p>

                      <p className="text-[11px] text-slate-500 mt-2 truncate">
                        Required: {opp.requiredSkills.join(' · ')}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => poster && setInspectedUserId(poster.id)}
                        className="text-xs text-slate-500 hover:text-[#0B1F3A] truncate text-left"
                      >
                        Posted by {poster?.fullName || 'MSGI Alumnus'} · {opp.postedAt}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedOpp(opp)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-xl shrink-0 ${
                          existingApp
                            ? 'bg-[#0D9488]/10 text-[#0D9488]'
                            : 'bg-[#0B1F3A] text-white hover:bg-[#132f57]'
                        }`}
                      >
                        {existingApp ? `${existingApp.status}` : 'View & Apply'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Opportunity Detail & Apply Modal */}
      <ModalSheet
        open={Boolean(selectedOpp)}
        onClose={() => {
          setSelectedOpp(null);
          setCoverNote('');
        }}
        title={selectedOpp?.title || ''}
        subtitle={
          selectedOpp
            ? `${selectedOpp.company} · ${selectedOpp.type} · ${selectedOpp.location}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedOpp && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-2xl p-3.5 text-xs">
              <div>
                <p className="text-slate-400">Compensation</p>
                <p className="font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                  {selectedOpp.compensation}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Work Mode</p>
                <p className="font-semibold text-[#0B1F3A] mt-0.5">{selectedOpp.workMode}</p>
              </div>
              <div>
                <p className="text-slate-400">Experience</p>
                <p className="font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                  {selectedOpp.experience}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Deadline</p>
                <p className="font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                  {selectedOpp.deadline}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-display font-semibold text-sm text-[#0B1F3A]">Role Description</h4>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                {selectedOpp.description}
              </p>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <p>
                <span className="font-semibold text-slate-800">Eligibility:</span>{' '}
                {selectedOpp.eligibility}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Skills Required:</span>{' '}
                {selectedOpp.requiredSkills.join(' · ')}
              </p>
              <p className="flex items-center gap-1.5 pt-1 text-[#0D9488]">
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="truncate">{selectedOpp.applyUrl}</span>
              </p>
            </div>

            {(() => {
              const app = myApplications.find((a) => a.opportunityId === selectedOpp.id);
              if (app) {
                return (
                  <div className="bg-[#0D9488]/10 text-[#0B1F3A] rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />
                      <span>Application tracked — Current Stage: {app.status}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOpp(null);
                        setTab('tracker');
                      }}
                      className="text-xs font-semibold text-[#0D9488] hover:underline"
                    >
                      Open Tracker
                    </button>
                  </div>
                );
              }
              return (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyToOpportunity(selectedOpp.id, coverNote);
                    setCoverNote('');
                  }}
                  className="pt-3 border-t border-slate-100 space-y-3"
                >
                  <label className="block text-xs font-medium text-slate-700">
                    Short Referral / Application Note
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Highlight your relevant projects, batch, and why you fit this role..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSaveOpportunity(selectedOpp.id)}
                      className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
                    >
                      {savedOpportunityIds.includes(selectedOpp.id) ? 'Saved' : 'Save Role'}
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-[#0B1F3A] text-white rounded-xl text-xs font-semibold hover:bg-[#132f57]"
                    >
                      Submit Application &amp; Track
                    </button>
                  </div>
                </form>
              );
            })()}
          </div>
        )}
      </ModalSheet>

      {/* Post Opportunity Modal (Verified Alumni / Faculty / Admin) */}
      <ModalSheet
        open={postOpen}
        onClose={() => setPostOpen(false)}
        title="Post Career Opportunity or Referral"
        subtitle="Visible across the MSGI Opportunity Hub with skill matching"
      >
        <form onSubmit={handleCreateOpp} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Job / Internship Title</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Backend SDE Intern"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Company</label>
              <input
                type="text"
                required
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                placeholder="Company name"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as OpportunityType)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                {OPP_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Domain</label>
              <select
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as DomainTag)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                {ALL_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Work Mode</label>
              <select
                value={newMode}
                onChange={(e) => setNewMode(e.target.value as WorkMode)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Stipend / Salary</label>
              <input
                type="text"
                value={newComp}
                onChange={(e) => setNewComp(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Experience</label>
              <input
                type="text"
                value={newExp}
                onChange={(e) => setNewExp(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Deadline</label>
              <input
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Eligibility</label>
            <input
              type="text"
              value={newEligibility}
              onChange={(e) => setNewEligibility(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Required Skills</label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {ALL_SKILLS.slice(0, 14).map((s) => {
                const active = newSkills.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() =>
                      setNewSkills((prev) =>
                        prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                      )
                    }
                    className={`px-2.5 py-1 text-xs rounded-lg border ${
                      active ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Outline team responsibilities, interview process, and referral instructions..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Application Link</label>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPostOpen(false)}
              className="px-4 py-2 text-xs bg-slate-100 text-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#0D9488] text-white rounded-xl"
            >
              Publish Role
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
};
