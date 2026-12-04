import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Plus,
  QrCode,
  Share2,
  Star,
  Users,
} from 'lucide-react';
import { CAMPUS_IMAGES, MSGI_DEPARTMENTS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { EventCategory, EventItem } from '../../types';
import { Avatar, EmptyState, ModalSheet, ResilientImage } from '../ui/Shared';

const EVENT_CATEGORIES: EventCategory[] = [
  'Alumni Reunions',
  'Department Reunions',
  'Batch Meetups',
  'Guest Lectures',
  'Webinars',
  'Networking Events',
  'Workshops',
  'College Celebrations',
];

export const EventsView: React.FC = () => {
  const {
    events,
    users,
    currentUser,
    toggleEventRegister,
    toggleEventInterested,
    checkInEventQR,
    submitEventFeedback,
    addEventPhoto,
    createEvent,
    showToast,
    setInspectedUserId,
  } = useApp();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [timeFilter, setTimeFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [catFilter, setCatFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');

  // New Event Form
  const [eTitle, setETitle] = useState('');
  const [eCat, setECat] = useState<EventCategory>('Alumni Reunions');
  const [eDate, setEDate] = useState('2027-02-14');
  const [eTime, setETime] = useState('10:00 AM – 01:00 PM IST');
  const [eVenue, setEVenue] = useState('MSGI Main Auditorium, Chennai');
  const [eOnline, setEOnline] = useState(false);
  const [eLink, setELink] = useState('');
  const [eDept, setEDept] = useState('All Departments');
  const [eBatch, setEBatch] = useState('All Batches');
  const [eDesc, setEDesc] = useState('');

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (timeFilter === 'upcoming' && e.isPast) return false;
      if (timeFilter === 'past' && !e.isPast) return false;
      if (catFilter !== 'All' && e.category !== catFilter) return false;
      if (deptFilter !== 'All' && e.departmentFilter !== deptFilter && e.departmentFilter !== 'All Departments') {
        return false;
      }
      return true;
    });
  }, [events, timeFilter, catFilter, deptFilter]);

  const selectedEvent: EventItem | null = useMemo(
    () => (selectedEventId ? events.find((e) => e.id === selectedEventId) || null : null),
    [events, selectedEventId]
  );

  const canCreate =
    currentUser.role === 'alumni' || currentUser.role === 'faculty' || currentUser.role === 'admin';

  const handleDownloadICS = (evt: EventItem) => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:${evt.title}`,
      `DESCRIPTION:${evt.description}`,
      `LOCATION:${evt.venue}`,
      `DTSTART:${evt.date.replace(/-/g, '')}T093000Z`,
      `DTEND:${evt.date.replace(/-/g, '')}T123000Z`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${evt.id}-msgi-event.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Calendar invite (.ics) downloaded');
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eTitle.trim()) return;
    createEvent({
      title: eTitle.trim(),
      category: eCat,
      departmentFilter: eDept,
      batchFilter: eBatch,
      date: eDate,
      time: eTime,
      venue: eVenue.trim(),
      isOnline: eOnline,
      meetingLink: eOnline ? eLink || 'https://meet.msgione.edu/live' : undefined,
      description: eDesc.trim() || 'Official MSGI alumni & student community event.',
    });
    setCreateOpen(false);
    setETitle('');
    setEDesc('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#0B1F3A]">
            Smart Reunion &amp; Events
          </h2>
          <p className="text-xs text-slate-500">
            Reunions, guest lectures, webinars, QR attendance check-in, and event calendars
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <div className="flex items-center p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
                viewMode === 'list' ? 'bg-[#0B1F3A] text-white' : 'text-slate-600'
              }`}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
                viewMode === 'calendar' ? 'bg-[#0B1F3A] text-white' : 'text-slate-600'
              }`}
            >
              Calendar
            </button>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-3.5 py-2.5 bg-[#0D9488] text-white text-xs font-semibold rounded-xl hover:bg-[#0f766e] flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Event</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(['upcoming', 'past', 'all'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTimeFilter(t)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg capitalize ${
                timeFilter === t ? 'bg-white text-[#0B1F3A] shadow-sm' : 'text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by event category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="All">All Event Types</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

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
      </div>

      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-6 h-6" />}
          title="No events match your selection"
          description="Switch to All or clear category filters to inspect upcoming MSGI events."
        />
      ) : viewMode === 'calendar' ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
            Chronological Event Schedule
          </h3>
          <div className="divide-y divide-slate-100">
            {[...filteredEvents]
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((evt) => (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => setSelectedEventId(evt.id)}
                  className="w-full text-left py-3.5 flex items-center gap-4 hover:bg-slate-50 rounded-xl px-2 transition-colors"
                >
                  <div className="w-16 py-2 rounded-xl bg-[#0B1F3A] text-white text-center shrink-0 tabular-nums">
                    <p className="text-[10px] uppercase text-[#2DD4BF]">
                      {evt.date.slice(0, 7)}
                    </p>
                    <p className="font-display font-bold text-lg leading-tight">
                      {evt.date.slice(8, 10)}
                    </p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-sm text-[#0B1F3A] truncate">
                      {evt.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {evt.time} · {evt.venue}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#0D9488] shrink-0">
                    {evt.registeredIds.includes(currentUser.id) ? 'Registered' : 'Details'}
                  </span>
                </button>
              ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEvents.map((evt) => {
            const isReg = evt.registeredIds.includes(currentUser.id);
            const isInt = evt.interestedIds.includes(currentUser.id);
            const organizer = users.find((u) => u.id === evt.organizerId);

            return (
              <article
                key={evt.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#0D9488]">{evt.category}</span>
                    <span className="tabular-nums">{evt.date}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedEventId(evt.id)}
                    className="font-display font-bold text-base text-[#0B1F3A] hover:text-[#0D9488] mt-1.5 text-left block"
                  >
                    {evt.title}
                  </button>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {evt.description}
                  </p>

                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{evt.time}</span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{evt.venue}</span>
                    </p>
                    <p className="flex items-center gap-1.5 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {evt.registeredIds.length} registered · {evt.departmentFilter}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => !evt.organizerName && organizer && setInspectedUserId(organizer.id)}
                    className="text-xs text-slate-500 hover:text-[#0B1F3A] truncate"
                  >
                    Host: {evt.organizerName || organizer?.fullName || 'Alumni Association'}
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleEventInterested(evt.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-xl border ${
                        isInt
                          ? 'border-[#0D9488] text-[#0D9488] bg-[#0D9488]/5'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {isInt ? 'Interested' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedEventId(evt.id)}
                      className="px-3.5 py-1.5 text-xs font-medium bg-[#0B1F3A] text-white rounded-xl hover:bg-[#132f57]"
                    >
                      {isReg ? 'Pass & Details' : 'Register'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Event Details Modal (Register, Interested, Share, Add to Calendar, QR Check-in, Participants, Post-Event Photos & Feedback) */}
      <ModalSheet
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEventId(null)}
        title={selectedEvent?.title || ''}
        subtitle={
          selectedEvent
            ? `${selectedEvent.category} · ${selectedEvent.date} · ${selectedEvent.time}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedEvent && (
          <div className="space-y-5">
            <p className="text-sm text-slate-700 leading-relaxed">{selectedEvent.description}</p>

            <div className="bg-slate-50 rounded-2xl p-4 text-xs space-y-1.5">
              <p>
                <span className="font-semibold text-[#0B1F3A]">Venue:</span> {selectedEvent.venue}
              </p>
              <p>
                <span className="font-semibold text-[#0B1F3A]">Audience:</span>{' '}
                {selectedEvent.departmentFilter} · {selectedEvent.batchFilter}
              </p>
              {selectedEvent.meetingLink && (
                <p className="flex items-center gap-1.5 text-[#0D9488]">
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Online Link: {selectedEvent.meetingLink}</span>
                </p>
              )}
            </div>

            {/* Action Buttons: Register, Interested, Share, Add to Calendar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => toggleEventRegister(selectedEvent.id)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold ${
                  selectedEvent.registeredIds.includes(currentUser.id)
                    ? 'bg-[#0D9488] text-white'
                    : 'bg-[#0B1F3A] text-white'
                }`}
              >
                {selectedEvent.registeredIds.includes(currentUser.id)
                  ? 'Registered (Cancel)'
                  : 'Register Now'}
              </button>

              <button
                type="button"
                onClick={() => toggleEventInterested(selectedEvent.id)}
                className="py-2.5 px-3 rounded-xl text-xs font-medium border border-slate-200 hover:bg-slate-50"
              >
                {selectedEvent.interestedIds.includes(currentUser.id)
                  ? 'Marked Interested'
                  : 'Interested'}
              </button>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href).catch(() => {});
                  showToast('Event invite link copied to clipboard');
                }}
                className="py-2.5 px-3 rounded-xl text-xs font-medium border border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownloadICS(selectedEvent)}
                className="py-2.5 px-3 rounded-xl text-xs font-medium border border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Add to Calendar</span>
              </button>
            </div>

            {/* QR-Based Attendance Check-In */}
            {!selectedEvent.isOnline && selectedEvent.registeredIds.includes(currentUser.id) && (
              <div className="border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
                    <QrCode className="w-8 h-8 text-[#2DD4BF]" />
                  </div>
                  <div>
                    <p className="font-display font-bold text-sm text-[#0B1F3A]">
                      Digital QR Entry Pass
                    </p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">
                      {selectedEvent.qrCodeToken}
                    </p>
                  </div>
                </div>
                {selectedEvent.checkedInIds.includes(currentUser.id) ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
                    <CheckCircle2 className="w-4 h-4" />
                    Checked In at Venue
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => checkInEventQR(selectedEvent.id)}
                    className="px-4 py-2 bg-[#0D9488] text-white text-xs font-semibold rounded-xl"
                  >
                    Simulate QR Check-In
                  </button>
                )}
              </div>
            )}

            {/* Registered Participants */}
            <div>
              <h4 className="font-display font-semibold text-sm text-[#0B1F3A] mb-2 tabular-nums">
                Registered Participants ({selectedEvent.registeredIds.length})
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedEvent.registeredIds.map((uid) => {
                  const p = users.find((u) => u.id === uid);
                  if (!p) return null;
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => {
                        setSelectedEventId(null);
                        setInspectedUserId(uid);
                      }}
                      className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs hover:bg-slate-100"
                    >
                      <Avatar user={p} size="sm" />
                      <span className="font-medium text-slate-800">{p.fullName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Event Photographs & Feedback */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-semibold text-sm text-[#0B1F3A]">
                  Event Gallery &amp; Feedback
                </h4>
                <button
                  type="button"
                  onClick={() => addEventPhoto(selectedEvent.id, CAMPUS_IMAGES.reunion)}
                  className="text-xs font-medium text-[#0D9488] hover:underline flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Upload Event Photo</span>
                </button>
              </div>

              {selectedEvent.galleryImages.length > 0 && (
                <div className="grid grid-cols-2 gap-2.5">
                  {selectedEvent.galleryImages.map((img, i) => (
                    <div key={i} className="h-28 rounded-xl overflow-hidden">
                      <ResilientImage
                        src={img}
                        alt={`${selectedEvent.title} photo ${i + 1}`}
                        fallbackTitle={selectedEvent.title}
                        className="w-full h-full"
                      />
                    </div>
                  ))}
                </div>
              )}

              {selectedEvent.feedback.map((fb) => {
                const fUser = users.find((u) => u.id === fb.userId);
                return (
                  <div key={fb.id} className="bg-slate-50 rounded-xl p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#0B1F3A]">
                        {fUser?.fullName || 'Attendee'}
                      </span>
                      <span className="text-amber-600 font-semibold tabular-nums">
                        {fb.rating} / 5 ★
                      </span>
                    </div>
                    <p className="text-slate-600 mt-1">{fb.comment}</p>
                  </div>
                );
              })}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!fbComment.trim()) return;
                  submitEventFeedback(selectedEvent.id, fbRating, fbComment);
                  setFbComment('');
                }}
                className="flex flex-col sm:flex-row gap-2 pt-1"
              >
                <select
                  aria-label="Event rating"
                  value={fbRating}
                  onChange={(e) => setFbRating(Number(e.target.value))}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={fbComment}
                  onChange={(e) => setFbComment(e.target.value)}
                  placeholder="Share post-event feedback..."
                  className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl"
                >
                  Submit
                </button>
              </form>
            </div>
          </div>
        )}
      </ModalSheet>

      {/* Create Event Modal */}
      <ModalSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Reunion or Community Event"
        subtitle="Authorized alumni, faculty, and administrators"
      >
        <form onSubmit={handleCreateEvent} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Event Title</label>
            <input
              type="text"
              required
              value={eTitle}
              onChange={(e) => setETitle(e.target.value)}
              placeholder="e.g., Batch of 2018 Bengaluru Reunion"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={eCat}
                onChange={(e) => setECat(e.target.value as EventCategory)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <select
                value={eDept}
                onChange={(e) => setEDept(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                <option value="All Departments">All Departments</option>
                {MSGI_DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={eDate}
                onChange={(e) => setEDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Time</label>
              <input
                type="text"
                value={eTime}
                onChange={(e) => setETime(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Venue / Location</label>
            <input
              type="text"
              value={eVenue}
              onChange={(e) => setEVenue(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={eOnline}
              onChange={(e) => setEOnline(e.target.checked)}
              className="accent-[#0D9488]"
            />
            <span>Include online meeting stream link</span>
          </label>
          {eOnline && (
            <input
              type="url"
              value={eLink}
              onChange={(e) => setELink(e.target.value)}
              placeholder="https://meet.msgione.edu/..."
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          )}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={eDesc}
              onChange={(e) => setEDesc(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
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
              Publish Event
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
};
