import React, { useMemo, useState } from 'react';
import {
  Check,
  GraduationCap,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { ALL_DOMAINS, ALL_SKILLS, MSGI_DEPARTMENTS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { DomainTag } from '../../types';
import { departmentsMatch } from '../../utils/alumniFilter';
import { computeAlumniMatches } from '../../utils/matching';
import { Avatar, EmptyState, ModalSheet } from '../ui/Shared';

export const SmartMatchView: React.FC = () => {
  const {
    users,
    currentUser,
    smartMatchPrefs,
    updateSmartMatchPrefs,
    connections,
    sendConnectionRequest,
    requestMentorship,
    setInspectedUserId,
  } = useApp();

  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [deptFilter, setDeptFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [domainFilter, setDomainFilter] = useState<string>('All');
  const [skillFilter, setSkillFilter] = useState('All');
  const [mentorTargetId, setMentorTargetId] = useState<string | null>(null);
  const [mentorReason, setMentorReason] = useState('');
  const [mentorTopic, setMentorTopic] = useState('');

  // Editable preferences state
  const [goalDraft, setGoalDraft] = useState(smartMatchPrefs.careerGoal);
  const [rolesDraft, setRolesDraft] = useState(smartMatchPrefs.desiredRoles.join(', '));
  const [industriesDraft, setIndustriesDraft] = useState(smartMatchPrefs.preferredIndustries.join(', '));
  const [locationsDraft, setLocationsDraft] = useState(smartMatchPrefs.preferredLocations.join(', '));
  const [skillsDraft, setSkillsDraft] = useState<string[]>(smartMatchPrefs.skillsToLearn);
  const [domainsDraft, setDomainsDraft] = useState<DomainTag[]>(smartMatchPrefs.interestedDomains);

  const allMatches = useMemo(
    () => computeAlumniMatches(users, smartMatchPrefs, currentUser.department),
    [users, smartMatchPrefs, currentUser.department]
  );

  const filteredMatches = useMemo(() => {
    return allMatches.filter(({ alumni }) => {
      if (deptFilter !== 'All' && !departmentsMatch(alumni.department, deptFilter)) return false;
      if (batchFilter !== 'All' && String(alumni.batchYear) !== batchFilter) return false;
      if (
        companyFilter.trim() &&
        !(alumni.company || '').toLowerCase().includes(companyFilter.toLowerCase())
      ) {
        return false;
      }
      if (
        locationFilter.trim() &&
        !`${alumni.city || ''} ${alumni.country || ''}`
          .toLowerCase()
          .includes(locationFilter.toLowerCase())
      ) {
        return false;
      }
      if (
        domainFilter !== 'All' &&
        !alumni.careerInterests.includes(domainFilter as DomainTag)
      ) {
        return false;
      }
      if (skillFilter !== 'All' && !alumni.skills.includes(skillFilter)) {
        return false;
      }
      return true;
    });
  }, [
    allMatches,
    deptFilter,
    batchFilter,
    companyFilter,
    locationFilter,
    domainFilter,
    skillFilter,
  ]);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    updateSmartMatchPrefs({
      careerGoal: goalDraft,
      desiredRoles: rolesDraft.split(',').map((s) => s.trim()).filter(Boolean),
      preferredIndustries: industriesDraft.split(',').map((s) => s.trim()).filter(Boolean),
      preferredLocations: locationsDraft.split(',').map((s) => s.trim()).filter(Boolean),
      skillsToLearn: skillsDraft,
      interestedDomains: domainsDraft,
    });
    setShowGoalEditor(false);
  };

  const toggleSkillDraft = (s: string) => {
    setSkillsDraft((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const toggleDomainDraft = (d: DomainTag) => {
    setDomainsDraft((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const mentorTarget = users.find((u) => u.id === mentorTargetId) || null;

  return (
    <div className="space-y-5">
      {/* Career Goal Summary & Preferences Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0D9488]">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Alumni Recommendation Engine</span>
            </div>
            <h2 className="font-display font-bold text-lg text-[#0B1F3A] mt-1">
              {smartMatchPrefs.careerGoal}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Domains: {smartMatchPrefs.interestedDomains.join(' · ')}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Target Skills: {smartMatchPrefs.skillsToLearn.join(' · ')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGoalEditor((v) => !v)}
            className="px-4 py-2.5 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl hover:bg-[#132f57] flex items-center gap-2 shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{showGoalEditor ? 'Close Goal Builder' : 'Edit Career Goals'}</span>
          </button>
        </div>

        {showGoalEditor && (
          <form onSubmit={handleSaveGoals} className="mt-5 pt-5 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Career Goal Statement
                </label>
                <input
                  type="text"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Desired Job Roles (comma separated)
                </label>
                <input
                  type="text"
                  value={rolesDraft}
                  onChange={(e) => setRolesDraft(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Preferred Industries
                </label>
                <input
                  type="text"
                  value={industriesDraft}
                  onChange={(e) => setIndustriesDraft(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Preferred Locations
                </label>
                <input
                  type="text"
                  value={locationsDraft}
                  onChange={(e) => setLocationsDraft(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Interested Domains
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_DOMAINS.map((d) => {
                  const active = domainsDraft.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDomainDraft(d)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
                        active
                          ? 'bg-[#0D9488] text-white border-[#0D9488]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Skills You Want to Learn
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                {ALL_SKILLS.map((s) => {
                  const active = skillsDraft.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSkillDraft(s)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg border flex items-center gap-1 ${
                        active
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      <span>{s}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowGoalEditor(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-[#0D9488] rounded-xl"
              >
                Recalculate AI Matches
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Filter Bar */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <select
          aria-label="Filter by department"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="All">All Departments</option>
          {MSGI_DEPARTMENTS.map((d) => (
            <option key={d.id} value={d.code}>
              {d.code}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by batch"
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white tabular-nums"
        >
          <option value="All">All Batches</option>
          {Array.from({ length: 16 }, (_, i) => 2025 - i).map((yr) => (
            <option key={yr} value={String(yr)}>
              Passing {yr}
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

        <input
          type="text"
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          placeholder="Company (e.g. Zoho)"
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
        />

        <input
          type="text"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          placeholder="City / Country"
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
        />
      </section>

      {/* Match Results */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="tabular-nums">Showing {filteredMatches.length} ranked alumni matches</span>
        {(deptFilter !== 'All' ||
          batchFilter !== 'All' ||
          companyFilter ||
          locationFilter ||
          domainFilter !== 'All' ||
          skillFilter !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setDeptFilter('All');
              setBatchFilter('All');
              setCompanyFilter('');
              setLocationFilter('');
              setDomainFilter('All');
              setSkillFilter('All');
            }}
            className="text-[#0D9488] font-medium hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {filteredMatches.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="w-6 h-6" />}
          title="No matches fit these narrow filters"
          description="Try clearing the company or batch filter to explore more MSGI alumni matches."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMatches.slice(0, 24).map(({ alumni, score, explanation, matchedSkills }) => {
            const conn = connections.find(
              (c) =>
                (c.fromUserId === currentUser.id && c.toUserId === alumni.id) ||
                (c.fromUserId === alumni.id && c.toUserId === currentUser.id)
            );
            return (
              <article
                key={alumni.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setInspectedUserId(alumni.id)}
                      className="flex items-center gap-3 text-left min-w-0"
                    >
                      <Avatar user={alumni} size="md" showVerified />
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-sm text-[#0B1F3A] truncate">
                          {alumni.fullName}
                        </h3>
                        <p className="text-xs text-slate-600 truncate">
                          {alumni.jobRole} · {alumni.company}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {alumni.department} · Batch {alumni.batchYear}
                          {alumni.privacy.showOnMap && alumni.city ? ` · ${alumni.city}` : ''}
                        </p>
                      </div>
                    </button>
                    <div className="text-right shrink-0">
                      <span className="text-base font-display font-bold text-[#0D9488] tabular-nums">
                        {score}%
                      </span>
                      <p className="text-[11px] text-slate-400">AI Match</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 leading-relaxed bg-slate-50 rounded-xl p-3">
                    {explanation}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-2.5 truncate">
                    Aligned skills: {matchedSkills.join(' · ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setInspectedUserId(alumni.id)}
                    className="px-3.5 py-2 text-xs font-medium bg-[#0B1F3A] text-white rounded-xl hover:bg-[#132f57]"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(conn)}
                    onClick={() => sendConnectionRequest(alumni.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-xl flex items-center gap-1.5 ${
                      conn
                        ? 'bg-slate-100 text-slate-500'
                        : 'bg-slate-100 text-[#0B1F3A] hover:bg-slate-200'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>
                      {conn?.status === 'accepted'
                        ? 'Connected'
                        : conn?.status === 'pending'
                        ? 'Pending'
                        : 'Connect'}
                    </span>
                  </button>
                  {alumni.isMentor && (
                    <button
                      type="button"
                      onClick={() => {
                        setMentorTargetId(alumni.id);
                        setMentorTopic(`${alumni.careerInterests[0] || 'Career'} Guidance`);
                      }}
                      className="px-3.5 py-2 text-xs font-medium bg-[#0D9488]/10 text-[#0D9488] rounded-xl hover:bg-[#0D9488]/20 flex items-center gap-1.5"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Request Mentorship</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Request Mentorship Modal */}
      <ModalSheet
        open={Boolean(mentorTarget)}
        onClose={() => setMentorTargetId(null)}
        title={`Request Mentorship — ${mentorTarget?.fullName || ''}`}
        subtitle={`${mentorTarget?.jobRole || ''} at ${mentorTarget?.company || ''}`}
      >
        {mentorTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              requestMentorship({
                mentorId: mentorTarget.id,
                topic: mentorTopic,
                reason: mentorReason,
                preferredDay: mentorTarget.availableDays?.[0] || 'Saturday',
                preferredTime: mentorTarget.availableSlots?.[0] || '06:30 PM IST',
                mode: 'Online',
              });
              setMentorTargetId(null);
              setMentorReason('');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Topic</label>
              <input
                type="text"
                required
                value={mentorTopic}
                onChange={(e) => setMentorTopic(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Why are you requesting mentorship?
              </label>
              <textarea
                required
                rows={3}
                value={mentorReason}
                onChange={(e) => setMentorReason(e.target.value)}
                placeholder="Share your background, target role, and specific questions..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMentorTargetId(null)}
                className="px-4 py-2 text-xs text-slate-600 bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-[#0D9488] rounded-xl"
              >
                Send Mentorship Request
              </button>
            </div>
          </form>
        )}
      </ModalSheet>
    </div>
  );
};
