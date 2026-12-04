import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Shared';

export const AdminDashboard: React.FC = () => {
  const {
    users,
    mentors,
    departments,
    batches,
    opportunities,
    projects,
    events,
    memories,
    reportedContent,
    verifyAlumni,
    moderateMemory,
    resolveReport,
    deleteOpportunity,
    deleteProject,
    addDepartment,
    addBatch,
    postAnnouncement,
    setInspectedUserId,
  } = useApp();

  const [tab, setTab] = useState<'analytics' | 'verify' | 'users' | 'moderation' | 'structure'>(
    'analytics'
  );
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  // Add Dept / Batch / Announcement states
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [deptHod, setDeptHod] = useState('');
  const [batchYear, setBatchYear] = useState(2029);
  const [batchCoord, setBatchCoord] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  const stats = useMemo(() => {
    const students = users.filter((u) => u.role === 'student');
    const alumni = users.filter((u) => u.role === 'alumni');
    const faculty = users.filter((u) => u.role === 'faculty');
    const verifiedAlumni = alumni.filter((u) => u.verificationStatus === 'verified');
    const pendingAlumni = alumni.filter((u) => u.verificationStatus === 'pending');
    const upcomingEvents = events.filter((e) => !e.isPast);

    return {
      students: students.length,
      alumni: alumni.length,
      faculty: faculty.length,
      verifiedAlumni: verifiedAlumni.length,
      pendingAlumni,
      mentors: mentors.length,
      opportunities: opportunities.length,
      projects: projects.length,
      upcomingEvents: upcomingEvents.length,
    };
  }, [users, mentors, opportunities, projects, events]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        if (!`${u.fullName} ${u.department} ${u.company || ''}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [users, roleFilter, userSearch]);

  const maxDeptAlumni = Math.max(...departments.map((d) => d.alumniCount), 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#0B1F3A] flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#0D9488]" />
            <span>Administrator Governance Console</span>
          </h2>
          <p className="text-xs text-slate-500">
            Verify alumni profiles, moderate community uploads, manage departments, and monitor engagement
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Alumni', value: stats.alumni, sub: `${stats.verifiedAlumni} verified` },
          { label: 'Pending Verify', value: stats.pendingAlumni.length, sub: 'Action queue' },
          { label: 'Students', value: stats.students, sub: `${stats.faculty} faculty` },
          { label: 'Active Mentors', value: stats.mentors, sub: `${stats.projects} projects` },
          { label: 'Opportunities', value: stats.opportunities, sub: `${stats.upcomingEvents} upcoming events` },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500">{kpi.label}</p>
            <p className="font-display font-bold text-2xl text-[#0B1F3A] mt-1 tabular-nums">
              {kpi.value}
            </p>
            <p className="text-[11px] text-[#0D9488] mt-0.5 tabular-nums">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Admin Sub-tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'analytics' as const, label: 'Analytics & Broadcast' },
          { id: 'verify' as const, label: `Verify Alumni (${stats.pendingAlumni.length})` },
          { id: 'users' as const, label: `Users (${users.length})` },
          {
            id: 'moderation' as const,
            label: `Moderation (${reportedContent.filter((r) => r.status === 'open').length})`,
          },
          { id: 'structure' as const, label: 'Departments & Batches' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'bg-[#0B1F3A] text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Department Alumni Distribution Bar Chart */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0D9488]" />
              <span>Department-Wise Alumni Reach</span>
            </h3>
            <div className="space-y-3">
              {departments.map((d) => {
                const widthPct = Math.round((d.alumniCount / maxDeptAlumni) * 100);
                return (
                  <div key={d.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {d.code} · {d.name}
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {d.alumniCount}
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0D9488] rounded-full"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Institutional Broadcast Announcement */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] mb-3">
              Broadcast Institutional Announcement
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!annTitle.trim() || !annBody.trim()) return;
                postAnnouncement(annTitle, annBody, 'All', 'All Departments');
                setAnnTitle('');
                setAnnBody('');
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Announcement headline"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <textarea
                required
                rows={4}
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Message to all students, alumni, and faculty..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-xl"
              >
                Send Broadcast
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'verify' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
            Pending Alumni Verification Queue ({stats.pendingAlumni.length})
          </h3>
          {stats.pendingAlumni.length === 0 ? (
            <p className="text-xs text-slate-500">All alumni profiles are currently verified.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.pendingAlumni.map((a) => (
                <div
                  key={a.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => setInspectedUserId(a.id)}
                    className="flex items-center gap-3 text-left"
                  >
                    <Avatar user={a} size="md" />
                    <div>
                      <p className="text-sm font-semibold text-[#0B1F3A]">{a.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {a.department} · Batch {a.batchYear} · {a.jobRole} at {a.company}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => verifyAlumni(a.id, 'rejected')}
                      className="px-3 py-1.5 text-xs bg-slate-100 text-slate-600 rounded-lg flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => verifyAlumni(a.id, 'verified')}
                      className="px-3 py-1.5 text-xs bg-[#0D9488] text-white rounded-lg font-medium flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Verify Alumnus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="search"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users by name, department, company..."
              className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="All">All Roles</option>
              <option value="student">Students</option>
              <option value="alumni">Alumni</option>
              <option value="faculty">Faculty</option>
            </select>
          </div>
          <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
            {filteredUsers.slice(0, 40).map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setInspectedUserId(u.id)}
                  className="flex items-center gap-2.5 text-left min-w-0"
                >
                  <Avatar user={u} size="sm" showVerified />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B1F3A] truncate">{u.fullName}</p>
                    <p className="text-slate-500 truncate capitalize">
                      {u.role} · {u.department} · Batch {u.batchYear}
                    </p>
                  </div>
                </button>
                <span className="text-slate-500 capitalize shrink-0">{u.verificationStatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'moderation' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              Reported Content Queue ({reportedContent.length})
            </h3>
            {reportedContent.map((rep) => (
              <div
                key={rep.id}
                className="border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#0B1F3A]">
                    [{rep.targetType.toUpperCase()}] {rep.targetTitle}
                  </p>
                  <p className="text-slate-600 mt-0.5">{rep.reason}</p>
                  <p className="text-slate-400 mt-0.5">
                    Status: {rep.status} · {rep.createdAt}
                  </p>
                </div>
                {rep.status === 'open' && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, 'dismissed')}
                      className="px-3 py-1.5 bg-slate-100 rounded-lg"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, 'resolved')}
                      className="px-3 py-1.5 bg-[#0B1F3A] text-white rounded-lg"
                    >
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
              <h4 className="font-display font-bold text-sm text-[#0B1F3A]">
                Memory Moderation ({memories.length})
              </h4>
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                {memories.slice(0, 8).map((m) => (
                  <div key={m.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-800">{m.title}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-slate-400">{m.moderationStatus}</span>
                      {m.moderationStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => moderateMemory(m.id, 'approved')}
                          className="text-[#0D9488] font-medium"
                        >
                          Approve
                        </button>
                      )}
                      {m.moderationStatus === 'approved' && (
                        <button
                          type="button"
                          onClick={() => moderateMemory(m.id, 'flagged')}
                          className="text-red-600 font-medium"
                        >
                          Flag
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
              <h4 className="font-display font-bold text-sm text-[#0B1F3A]">
                Opportunities &amp; Projects Monitor
              </h4>
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                {opportunities.slice(0, 5).map((o) => (
                  <div key={o.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-slate-800">
                      {o.title} · {o.company}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteOpportunity(o.id)}
                      className="text-slate-400 hover:text-red-600 shrink-0"
                      aria-label={`Remove ${o.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {projects.slice(0, 3).map((p) => (
                  <div key={p.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-slate-800">{p.title}</span>
                    <button
                      type="button"
                      onClick={() => deleteProject(p.id)}
                      className="text-slate-400 hover:text-red-600 shrink-0"
                      aria-label={`Remove ${p.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'structure' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              Manage Departments ({departments.length})
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!deptCode.trim() || !deptName.trim()) return;
                addDepartment(deptCode, deptName, deptHod || 'Faculty Coordinator');
                setDeptCode('');
                setDeptName('');
                setDeptHod('');
              }}
              className="grid grid-cols-3 gap-2"
            >
              <input
                type="text"
                placeholder="Code (CSBS)"
                value={deptCode}
                onChange={(e) => setDeptCode(e.target.value)}
                className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                placeholder="Department Name"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                className="col-span-2 px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <input
                type="text"
                placeholder="HOD Name"
                value={deptHod}
                onChange={(e) => setDeptHod(e.target.value)}
                className="col-span-2 px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl"
              >
                Add Dept
              </button>
            </form>
            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
              {departments.map((d) => (
                <div key={d.id} className="py-2 flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    {d.code} — {d.name}
                  </span>
                  <span className="text-slate-500">{d.hodName}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              Manage Graduation Batches ({batches.length})
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addBatch(Number(batchYear), batchCoord || 'Alumni Coordinator');
                setBatchCoord('');
              }}
              className="flex gap-2"
            >
              <input
                type="number"
                value={batchYear}
                onChange={(e) => setBatchYear(Number(e.target.value))}
                className="w-24 px-2.5 py-2 text-xs border border-slate-200 rounded-xl tabular-nums"
              />
              <input
                type="text"
                value={batchCoord}
                onChange={(e) => setBatchCoord(e.target.value)}
                placeholder="Batch Coordinator Name"
                className="flex-1 px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-[#0D9488] text-white text-xs font-medium rounded-xl"
              >
                Add Batch
              </button>
            </form>
            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
              {batches.map((b) => (
                <div key={b.year} className="py-2 flex items-center justify-between tabular-nums">
                  <span className="font-medium text-slate-800">{b.label}</span>
                  <span className="text-slate-500">
                    {b.coordinator} · {b.alumniCount} alumni
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
