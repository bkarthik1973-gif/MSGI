import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  FolderGit2,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { ALL_SKILLS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { Project, ProjectCategory } from '../../types';
import { Avatar, EmptyState, ModalSheet } from '../ui/Shared';

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Artificial Intelligence',
  'Machine Learning',
  'Web Development',
  'Mobile Application Development',
  'Cloud',
  'Cybersecurity',
  'IoT',
  'Research',
  'Startup Projects',
];

export const ProjectsView: React.FC = () => {
  const {
    projects,
    projectApplications,
    users,
    currentUser,
    createProject,
    applyToProject,
    respondProjectApplication,
    toggleProjectMilestone,
    setInspectedUserId,
  } = useApp();

  const [tab, setTab] = useState<'all' | 'mine' | 'completed'>('all');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'open'>('all');

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Join form
  const [joinRole, setJoinRole] = useState('');
  const [joinSkills, setJoinSkills] = useState(currentUser.skills.join(', '));
  const [joinMessage, setJoinMessage] = useState('');

  // Create form
  const [pTitle, setPTitle] = useState('');
  const [pCat, setPCat] = useState<ProjectCategory>('Artificial Intelligence');
  const [pLevel, setPLevel] = useState<Project['level']>('Intermediate');
  const [pProblem, setPProblem] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pRoles, setPRoles] = useState('ML Engineer, Frontend Developer');
  const [pSkills, setPSkills] = useState<string[]>(['Python', 'React']);
  const [pDuration, setPDuration] = useState('10 Weeks');
  const [pOutcome, setPOutcome] = useState('');

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (tab === 'mine') {
        const involved =
          p.ownerId === currentUser.id ||
          p.teamMemberIds.includes(currentUser.id) ||
          projectApplications.some(
            (pa) => pa.projectId === p.id && pa.applicantId === currentUser.id
          );
        if (!involved) return false;
      }
      if (tab === 'completed' && p.status !== 'Completed') return false;
      if (catFilter !== 'All' && p.category !== catFilter) return false;
      if (levelFilter !== 'All' && p.level !== levelFilter) return false;
      if (availabilityFilter === 'open' && p.openPositions.length === 0) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !`${p.title} ${p.category} ${p.requiredSkills.join(' ')} ${p.description}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    projects,
    tab,
    currentUser.id,
    projectApplications,
    catFilter,
    levelFilter,
    availabilityFilter,
    search,
  ]);

  const selectedProject = useMemo(
    () => (selectedProjectId ? projects.find((p) => p.id === selectedProjectId) || null : null),
    [projects, selectedProjectId]
  );

  const canCreate =
    currentUser.role === 'alumni' || currentUser.role === 'faculty' || currentUser.role === 'admin';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pProblem.trim()) return;
    createProject({
      title: pTitle.trim(),
      category: pCat,
      level: pLevel,
      problemStatement: pProblem.trim(),
      description: pDesc.trim() || pProblem.trim(),
      technicalRequirements: [
        'Clean modular Git repository with PR reviews',
        'Weekly mentor architecture review',
      ],
      requiredSkills: pSkills.length > 0 ? pSkills : ['Python'],
      teamSize: 4,
      duration: pDuration,
      expectedOutcome: pOutcome.trim() || 'Working MVP & live showcase at MSGI Innovation Day',
      openPositions: pRoles.split(',').map((r) => r.trim()).filter(Boolean),
      status: 'Recruiting',
    });
    setCreateOpen(false);
    setPTitle('');
    setPProblem('');
    setPDesc('');
    setPOutcome('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#0B1F3A]">
            Project Collaboration Hub
          </h2>
          <p className="text-xs text-slate-500">
            Real-world alumni-led problem statements, team applications, milestones, and showcases
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2.5 bg-[#0D9488] text-white text-xs font-semibold rounded-xl hover:bg-[#0f766e] flex items-center gap-1.5 self-start shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Post Project Idea</span>
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'all' as const, label: `All Projects (${projects.length})` },
          { id: 'mine' as const, label: 'My Projects & Applications' },
          {
            id: 'completed' as const,
            label: `Showcase (${projects.filter((p) => p.status === 'Completed').length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="relative col-span-2 sm:col-span-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, skills..."
            className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl"
          />
        </div>

        <select
          aria-label="Filter by project category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="All">All Categories</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by difficulty level"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="All">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          aria-label="Filter by availability"
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'open')}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open Positions Only</option>
        </select>
      </div>

      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="w-6 h-6" />}
          title="No projects found"
          description="Try clearing your category or level filters, or join a recruiting project."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProjects.map((proj) => {
            const owner = users.find((u) => u.id === proj.ownerId);
            const completedMilestones = proj.milestones.filter((m) => m.completed).length;
            const pendingCount = projectApplications.filter(
              (a) => a.projectId === proj.id && a.status === 'Pending'
            ).length;

            return (
              <article
                key={proj.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#0D9488]">{proj.category}</span>
                    <span className="text-slate-500">
                      {proj.level} · {proj.status}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(proj.id);
                      setJoinRole(proj.openPositions[0] || 'Contributor');
                    }}
                    className="font-display font-bold text-base text-[#0B1F3A] hover:text-[#0D9488] mt-1.5 text-left block"
                  >
                    {proj.title}
                  </button>
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                    {proj.problemStatement}
                  </p>

                  <div className="mt-3 text-xs text-slate-500 space-y-1">
                    <p className="truncate">Skills: {proj.requiredSkills.join(' · ')}</p>
                    <p className="tabular-nums">
                      Team: {proj.teamMemberIds.length}/{proj.teamSize} · Duration: {proj.duration} ·
                      Milestones {completedMilestones}/{proj.milestones.length}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => owner && setInspectedUserId(owner.id)}
                    className="flex items-center gap-2 text-xs text-slate-600 hover:text-[#0B1F3A] min-w-0"
                  >
                    {owner && <Avatar user={owner} size="sm" />}
                    <span className="truncate">{owner?.fullName || 'MSGI Lead'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(proj.id);
                      setJoinRole(proj.openPositions[0] || 'Contributor');
                    }}
                    className="px-3.5 py-2 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl hover:bg-[#132f57] shrink-0"
                  >
                    {proj.ownerId === currentUser.id && pendingCount > 0
                      ? `Manage (${pendingCount} req)`
                      : 'View Team & Join'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Project Detail, Team, Milestones & Application Management Modal */}
      <ModalSheet
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProjectId(null)}
        title={selectedProject?.title || ''}
        subtitle={
          selectedProject
            ? `${selectedProject.category} · ${selectedProject.level} · ${selectedProject.status}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedProject && (
          <div className="space-y-5">
            <div>
              <h4 className="font-display font-semibold text-sm text-[#0B1F3A]">
                Problem Statement
              </h4>
              <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                {selectedProject.problemStatement}
              </p>
              <p className="text-xs text-slate-600 mt-2">{selectedProject.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 rounded-2xl p-4 text-xs">
              <div>
                <p className="font-semibold text-[#0B1F3A] mb-1">Technical Requirements</p>
                <ul className="space-y-1 text-slate-600 list-disc list-inside">
                  {selectedProject.technicalRequirements.map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[#0B1F3A] mb-1">Expected Outcome</p>
                <p className="text-slate-600">{selectedProject.expectedOutcome}</p>
                <p className="text-slate-500 mt-2">
                  Open Roles: {selectedProject.openPositions.join(', ') || 'Team Complete'}
                </p>
              </div>
            </div>

            {/* Milestones */}
            <div>
              <h4 className="font-display font-semibold text-sm text-[#0B1F3A] mb-2">
                Project Milestones &amp; Progress
              </h4>
              <div className="space-y-2">
                {selectedProject.milestones.map((ms) => {
                  const canToggle =
                    selectedProject.ownerId === currentUser.id ||
                    selectedProject.teamMemberIds.includes(currentUser.id);
                  return (
                    <button
                      key={ms.id}
                      type="button"
                      disabled={!canToggle}
                      onClick={() => toggleProjectMilestone(selectedProject.id, ms.id)}
                      className="w-full text-left flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-80"
                    >
                      <div className="flex items-center gap-2.5">
                        {ms.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            ms.completed ? 'line-through text-slate-400' : 'text-slate-800'
                          }`}
                        >
                          {ms.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                        {ms.dueDate}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Team Members */}
            <div>
              <h4 className="font-display font-semibold text-sm text-[#0B1F3A] mb-2 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#0D9488]" />
                <span className="tabular-nums">
                  Team Members ({selectedProject.teamMemberIds.length}/{selectedProject.teamSize})
                </span>
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedProject.teamMemberIds.map((uid) => {
                  const member = users.find((u) => u.id === uid);
                  if (!member) return null;
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => {
                        setSelectedProjectId(null);
                        setInspectedUserId(uid);
                      }}
                      className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    >
                      <Avatar user={member} size="sm" />
                      <span>{member.fullName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Owner Application Management */}
            {(selectedProject.ownerId === currentUser.id || currentUser.role === 'admin') && (
              <div className="border-t border-slate-100 pt-4">
                <h4 className="font-display font-semibold text-sm text-[#0B1F3A] mb-2">
                  Collaboration Requests (Owner Controls)
                </h4>
                {(() => {
                  const apps = projectApplications.filter(
                    (a) => a.projectId === selectedProject.id
                  );
                  if (apps.length === 0) {
                    return (
                      <p className="text-xs text-slate-500">
                        No join applications received yet.
                      </p>
                    );
                  }
                  return (
                    <div className="space-y-2.5">
                      {apps.map((app) => {
                        const applicant = users.find((u) => u.id === app.applicantId);
                        return (
                          <div
                            key={app.id}
                            className="border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-xs font-semibold text-[#0B1F3A]">
                                {applicant?.fullName || 'Student'} · {app.roleApplied}
                              </p>
                              <p className="text-xs text-slate-600 mt-0.5">{app.message}</p>
                              <p className="text-[11px] text-slate-400 mt-1">
                                Skills: {app.skills.join(', ')} · Status: {app.status}
                              </p>
                            </div>
                            {app.status === 'Pending' && (
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => respondProjectApplication(app.id, false)}
                                  className="px-3 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg"
                                >
                                  Reject
                                </button>
                                <button
                                  type="button"
                                  onClick={() => respondProjectApplication(app.id, true)}
                                  className="px-3 py-1.5 text-xs bg-[#0D9488] text-white rounded-lg font-medium"
                                >
                                  Accept
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Join Form for Non-Members */}
            {!selectedProject.teamMemberIds.includes(currentUser.id) &&
              selectedProject.status !== 'Completed' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyToProject(
                      selectedProject.id,
                      joinRole || 'Contributor',
                      joinSkills.split(',').map((s) => s.trim()).filter(Boolean),
                      joinMessage
                    );
                    setJoinMessage('');
                  }}
                  className="border-t border-slate-100 pt-4 space-y-3"
                >
                  <h4 className="font-display font-semibold text-sm text-[#0B1F3A]">
                    Request to Join Project Team
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={joinRole}
                      onChange={(e) => setJoinRole(e.target.value)}
                      className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                    >
                      {(selectedProject.openPositions.length > 0
                        ? selectedProject.openPositions
                        : ['Contributor']
                      ).map((r) => (
                        <option key={r} value={r}>
                          Role: {r}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={joinSkills}
                      onChange={(e) => setJoinSkills(e.target.value)}
                      placeholder="Your relevant skills"
                      className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={joinMessage}
                    onChange={(e) => setJoinMessage(e.target.value)}
                    placeholder="Why would you like to join and what can you contribute?"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#0D9488] text-white text-xs font-semibold rounded-xl hover:bg-[#0f766e]"
                  >
                    Submit Join Request
                  </button>
                </form>
              )}
          </div>
        )}
      </ModalSheet>

      {/* Create Project Modal */}
      <ModalSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Launch Collaborative Project"
        subtitle="Recruit MSGI students to build real-world engineering solutions"
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Project Title</label>
            <input
              type="text"
              required
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="e.g., Campus Smart Waste Telemetry System"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value as ProjectCategory)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Level</label>
              <select
                value={pLevel}
                onChange={(e) => setPLevel(e.target.value as Project['level'])}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Problem Statement
            </label>
            <textarea
              required
              rows={2}
              value={pProblem}
              onChange={(e) => setPProblem(e.target.value)}
              placeholder="Define the core engineering problem..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Open Positions
              </label>
              <input
                type="text"
                value={pRoles}
                onChange={(e) => setPRoles(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Duration</label>
              <input
                type="text"
                value={pDuration}
                onChange={(e) => setPDuration(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Required Skills</label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {ALL_SKILLS.slice(0, 12).map((s) => {
                const active = pSkills.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() =>
                      setPSkills((prev) =>
                        prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                      )
                    }
                    className={`px-2.5 py-1 text-xs rounded-lg border ${
                      active
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Expected Outcome
            </label>
            <input
              type="text"
              value={pOutcome}
              onChange={(e) => setPOutcome(e.target.value)}
              placeholder="e.g., Deployed open-source dashboard + IEEE paper draft"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-xs bg-slate-100 text-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#0D9488] text-white rounded-xl"
            >
              Publish Project
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
};
