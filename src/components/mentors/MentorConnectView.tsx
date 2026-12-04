import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Search,
  Star,
} from 'lucide-react';
import { ALL_DOMAINS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { DomainTag, UserProfile } from '../../types';
import { Avatar, EmptyState, ModalSheet } from '../ui/Shared';

export const MentorConnectView: React.FC = () => {
  const {
    users,
    mentors,
    currentUser,
    mentorshipRequests,
    requestMentorship,
    respondMentorshipRequest,
    submitMentorshipFeedback,
    updateCurrentUser,
    setInspectedUserId,
  } = useApp();

  const [tab, setTab] = useState<'discover' | 'requests' | 'schedule'>('discover');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [domainFilter, setDomainFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');

  const [selectedMentor, setSelectedMentor] = useState<UserProfile | null>(null);
  const [topic, setTopic] = useState('');
  const [reason, setReason] = useState('');
  const [prefDay, setPrefDay] = useState('Saturday');
  const [prefSlot, setPrefSlot] = useState('06:30 PM IST');
  const [mode, setMode] = useState<'Online' | 'In-person'>('Online');

  // Feedback modal
  const [feedbackReqId, setFeedbackReqId] = useState<string | null>(null);
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');

  // Mentor schedule editing
  const [daysDraft, setDaysDraft] = useState<string[]>(currentUser.availableDays || ['Wed', 'Sat']);
  const [slotsDraft, setSlotsDraft] = useState<string>(
    (currentUser.availableSlots || ['06:30 PM IST', '08:00 PM IST']).join(', ')
  );

  const filteredMentors = useMemo(() => {
    return mentors.filter((u) => {
      if (u.id === currentUser.id) return false;
      if (typeFilter !== 'All' && u.mentorType !== typeFilter) return false;
      if (
        domainFilter !== 'All' &&
        !(u.mentorshipDomains || u.careerInterests).includes(domainFilter as DomainTag)
      ) {
        return false;
      }
      if (
        locationFilter.trim() &&
        !`${u.department} ${u.mentorAvailabilityLabel || ''} ${u.mentorshipMode || ''} ${u.company || ''}`
          .toLowerCase()
          .includes(locationFilter.toLowerCase())
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !`${u.fullName} ${u.company || ''} ${u.jobRole || ''} ${u.department} ${u.skills.join(' ')} ${(u.expertiseAreas || []).join(' ')}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [mentors, currentUser.id, typeFilter, domainFilter, locationFilter, search]);

  const mySentRequests = useMemo(
    () => mentorshipRequests.filter((r) => r.menteeId === currentUser.id),
    [mentorshipRequests, currentUser.id]
  );

  const incomingMentorRequests = useMemo(
    () => mentorshipRequests.filter((r) => r.mentorId === currentUser.id),
    [mentorshipRequests, currentUser.id]
  );

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor || !topic.trim() || !reason.trim()) return;
    requestMentorship({
      mentorId: selectedMentor.id,
      topic: topic.trim(),
      reason: reason.trim(),
      preferredDay: prefDay,
      preferredTime: prefSlot,
      mode,
    });
    setSelectedMentor(null);
    setTopic('');
    setReason('');
    setTab('requests');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#0B1F3A]">Mentor Connect</h2>
          <p className="text-xs text-slate-500">
            Structured 1-on-1 alumni and faculty mentorship with protected contact scheduling
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl self-start">
          {[
            { id: 'discover' as const, label: `Mentors (${filteredMentors.length})` },
            { id: 'requests' as const, label: `My Requests (${mySentRequests.length})` },
            ...((currentUser.role === 'alumni' || currentUser.role === 'faculty')
              ? [{ id: 'schedule' as const, label: `Mentor Desk (${incomingMentorRequests.length})` }]
              : []),
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap ${
                tab === t.id ? 'bg-[#0B1F3A] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'discover' && (
        <>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, role, skill..."
                className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>

            <select
              aria-label="Filter by mentor type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="All">All Mentor Types</option>
              <option value="Alumni Mentor">Alumni Mentor</option>
              <option value="Faculty Mentor">Faculty Mentor</option>
            </select>

            <select
              aria-label="Filter by mentorship domain"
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

            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Availability, mode, or dept..."
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>

          {filteredMentors.length === 0 ? (
            <EmptyState
              icon={<GraduationCap className="w-6 h-6" />}
              title="No mentors match these filters"
              description="Clear mentor type or domain filters to view all 30 verified MSGI mentors."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMentors.map((m) => (
                <article
                  key={m.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setInspectedUserId(m.id)}
                        className="flex items-center gap-3 text-left min-w-0"
                      >
                        <Avatar user={m} size="md" showVerified />
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-sm text-[#0B1F3A] truncate">
                            {m.fullName}
                          </h3>
                          <p className="text-xs text-slate-600 truncate">
                            {m.jobRole || m.designation} · {m.company || 'MSGI'}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                            {m.mentorType || 'Mentor'} · {m.department} · {m.experienceYears || 8} yrs exp
                          </p>
                        </div>
                      </button>

                      {m.mentorRating && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 tabular-nums shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {m.mentorRating}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                      {m.bio}
                    </p>

                    <div className="mt-3 text-xs text-slate-500 space-y-1">
                      <p className="truncate">
                        Expertise: {(m.expertiseAreas || m.skills.slice(0, 3)).join(' · ')}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#0D9488]" />
                        <span>
                          {(m.mentorAvailabilityLabel || (m.availableDays || ['Sat']).join(', '))} · {m.mentorshipMode || 'Online'}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setInspectedUserId(m.id)}
                      className="px-3.5 py-2 text-xs font-medium bg-slate-100 text-[#0B1F3A] rounded-xl hover:bg-slate-200"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMentor(m);
                        setPrefDay(m.availableDays?.[0] || 'Saturday');
                        setPrefSlot(m.availableSlots?.[0] || '06:30 PM IST');
                      }}
                      className="flex-1 py-2 text-xs font-semibold bg-[#0B1F3A] text-white rounded-xl hover:bg-[#132f57]"
                    >
                      Request Mentorship
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'requests' && (
        <div className="space-y-3">
          {mySentRequests.length === 0 ? (
            <EmptyState
              icon={<Calendar className="w-6 h-6" />}
              title="No mentorship requests yet"
              description="Discover verified alumni and faculty mentors and book a 1-on-1 guidance slot."
              actionLabel="Find a Mentor"
              onAction={() => setTab('discover')}
            />
          ) : (
            mySentRequests.map((req) => {
              const mentor =
                mentors.find((m) => m.id === req.mentorId) ||
                users.find((u) => u.id === req.mentorId);
              return (
                <div
                  key={req.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {mentor && <Avatar user={mentor} size="md" showVerified />}
                      <div>
                        <p className="font-display font-bold text-sm text-[#0B1F3A]">
                          {req.topic}
                        </p>
                        <p className="text-xs text-slate-500">
                          With {mentor?.fullName} · {req.preferredDay} at {req.preferredTime} ({req.mode})
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#0D9488] shrink-0">
                      Status: {req.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">{req.reason}</p>

                  {req.status === 'Approved' && req.meetingLink && (
                    <div className="bg-[#0D9488]/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-[#0B1F3A]">
                        <ExternalLink className="w-3.5 h-3.5 text-[#0D9488]" />
                        Meeting Link: {req.meetingLink}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFeedbackReqId(req.id)}
                        className="px-3 py-1.5 bg-[#0B1F3A] text-white rounded-lg font-medium"
                      >
                        Leave Session Feedback
                      </button>
                    </div>
                  )}

                  {req.rescheduleNote && (
                    <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-xl">
                      Reschedule Note: {req.rescheduleNote}
                    </p>
                  )}

                  {req.feedback && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                      Your Feedback ({req.feedback.rating}/5 ★): {req.feedback.comment}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'schedule' && (
        <div className="space-y-5">
          {/* Opt-In & Availability Settings */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
                  Mentor Availability &amp; Opt-In
                </h3>
                <p className="text-xs text-slate-500">
                  Private contact details stay hidden until you approve a student request
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B1F3A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(currentUser.isMentor)}
                  onChange={(e) => updateCurrentUser({ isMentor: e.target.checked })}
                  className="accent-[#0D9488]"
                />
                <span>Active Mentor</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Available Days
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => {
                    const active = daysDraft.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setDaysDraft((prev) =>
                            prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
                          )
                        }
                        className={`px-2.5 py-1 text-xs rounded-lg border ${
                          active
                            ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                            : 'bg-slate-50 border-slate-200'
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
                  Time Slots (comma separated)
                </label>
                <input
                  type="text"
                  value={slotsDraft}
                  onChange={(e) => setSlotsDraft(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                updateCurrentUser({
                  availableDays: daysDraft,
                  availableSlots: slotsDraft.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              className="px-4 py-2 bg-[#0D9488] text-white text-xs font-semibold rounded-xl"
            >
              Save Mentor Schedule
            </button>
          </div>

          {/* Incoming Requests */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              Incoming Mentee Requests ({incomingMentorRequests.length})
            </h3>
            {incomingMentorRequests.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="w-6 h-6" />}
                title="No incoming mentorship requests"
                description="Students matched with your expertise will appear here when they request a session."
              />
            ) : (
              incomingMentorRequests.map((req) => {
                const mentee = users.find((u) => u.id === req.menteeId);
                return (
                  <div
                    key={req.id}
                    className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-sm text-[#0B1F3A]">
                          {mentee?.fullName || 'Student'} · {req.topic}
                        </p>
                        <p className="text-xs text-slate-500">
                          Requested: {req.preferredDay} · {req.preferredTime} · {req.mode}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#0D9488]">{req.status}</span>
                    </div>
                    <p className="text-xs text-slate-600">{req.reason}</p>
                    {req.status === 'Pending' && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            respondMentorshipRequest(
                              req.id,
                              'Approved',
                              `https://meet.msgione.edu/${req.id}`
                            )
                          }
                          className="px-3.5 py-1.5 bg-[#0D9488] text-white text-xs font-medium rounded-lg"
                        >
                          Approve &amp; Share Link
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            respondMentorshipRequest(
                              req.id,
                              'Rescheduled',
                              'Moved to Sunday 11:00 AM IST due to sprint review.'
                            )
                          }
                          className="px-3.5 py-1.5 bg-slate-100 text-[#0B1F3A] text-xs font-medium rounded-lg"
                        >
                          Propose New Time
                        </button>
                        <button
                          type="button"
                          onClick={() => respondMentorshipRequest(req.id, 'Rejected')}
                          className="px-3.5 py-1.5 bg-slate-100 text-slate-600 text-xs font-medium rounded-lg"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Book Mentorship Modal */}
      <ModalSheet
        open={Boolean(selectedMentor)}
        onClose={() => setSelectedMentor(null)}
        title={`Book Mentorship — ${selectedMentor?.fullName || ''}`}
        subtitle={
          selectedMentor
            ? `${selectedMentor.jobRole || selectedMentor.designation} · ${selectedMentor.company || 'MSGI'}`
            : ''
        }
      >
        {selectedMentor && (
          <form onSubmit={handleBook} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Session Topic
              </label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Career Roadmap & Resume Review"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reason &amp; Questions
              </label>
              <textarea
                required
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Share your goals so the mentor can prepare effectively..."
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Day</label>
                <select
                  value={prefDay}
                  onChange={(e) => setPrefDay(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {(selectedMentor.availableDays && selectedMentor.availableDays.length > 0
                    ? selectedMentor.availableDays
                    : ['Saturday', 'Sunday']
                  ).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot</label>
                <select
                  value={prefSlot}
                  onChange={(e) => setPrefSlot(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {(selectedMentor.availableSlots && selectedMentor.availableSlots.length > 0
                    ? selectedMentor.availableSlots
                    : ['06:30 PM IST', '08:00 PM IST']
                  ).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as 'Online' | 'In-person')}
                  className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Online">Online</option>
                  <option value="In-person">In-person</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                className="px-4 py-2 text-xs bg-slate-100 text-slate-700 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#0D9488] text-white rounded-xl"
              >
                Confirm Request
              </button>
            </div>
          </form>
        )}
      </ModalSheet>

      {/* Post-Session Feedback Modal */}
      <ModalSheet
        open={Boolean(feedbackReqId)}
        onClose={() => setFeedbackReqId(null)}
        title="Mentorship Session Feedback"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!feedbackReqId) return;
            submitMentorshipFeedback(feedbackReqId, fbRating, fbComment);
            setFeedbackReqId(null);
            setFbComment('');
          }}
          className="space-y-3.5"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Rating</label>
            <select
              value={fbRating}
              onChange={(e) => setFbRating(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars — Helpful Session
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Takeaways</label>
            <textarea
              required
              rows={3}
              value={fbComment}
              onChange={(e) => setFbComment(e.target.value)}
              placeholder="How did this mentorship session help your career or project goals?"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-xl"
          >
            Submit Feedback
          </button>
        </form>
      </ModalSheet>
    </div>
  );
};
