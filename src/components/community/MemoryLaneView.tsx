import React, { useMemo, useState } from 'react';
import {
  Camera,
  Flag,
  Heart,
  MessageCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { MEMORY_LANE_UPLOADED_IMAGES, MSGI_DEPARTMENTS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { Memory, MemoryCategory } from '../../types';
import { departmentsMatch } from '../../utils/alumniFilter';
import { Avatar, EmptyState, ModalSheet, ResilientImage } from '../ui/Shared';

type MemoryFilter =
  | 'All Batches'
  | 'My Batch'
  | 'My Department'
  | 'Cultural Events'
  | 'Technical Events'
  | 'Graduation'
  | 'Reunions';

const MEMORY_CATEGORIES: MemoryCategory[] = [
  'Cultural Events',
  'Technical Events',
  'Graduation',
  'Reunions',
  'Sports Day',
  'Hostel & Campus',
];

export const MemoryLaneView: React.FC = () => {
  const {
    memories,
    users,
    currentUser,
    toggleMemoryLike,
    addMemoryComment,
    createMemory,
    reportContent,
    setInspectedUserId,
  } = useApp();

  const [filter, setFilter] = useState<MemoryFilter>('All Batches');
  const [search, setSearch] = useState('');
  const [activeMemory, setActiveMemory] = useState<Memory | null>(null);
  const [commentText, setCommentText] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);

  // Upload state
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newCat, setNewCat] = useState<MemoryCategory>('Reunions');
  const [newDept, setNewDept] = useState(currentUser.department || 'CSE');
  const [newBatch, setNewBatch] = useState(currentUser.batchYear || 2022);
  const [newImagePreset, setNewImagePreset] = useState<string>(MEMORY_LANE_UPLOADED_IMAGES[0].url);

  const visibleMemories = useMemo(() => {
    return memories.filter((m) => {
      if (m.moderationStatus !== 'approved') return false;
      if (filter === 'My Batch' && m.batchYear !== currentUser.batchYear) return false;
      if (filter === 'My Department' && !departmentsMatch(m.department, currentUser.department)) return false;
      if (
        (filter === 'Cultural Events' ||
          filter === 'Technical Events' ||
          filter === 'Graduation' ||
          filter === 'Reunions') &&
        m.category !== filter
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!`${m.title} ${m.caption} ${m.department} ${m.category}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [memories, filter, search, currentUser.batchYear, currentUser.department]);

  const currentModalMemory = useMemo(
    () => (activeMemory ? memories.find((m) => m.id === activeMemory.id) || null : null),
    [activeMemory, memories]
  );

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCaption.trim()) return;
    createMemory({
      title: newTitle.trim(),
      caption: newCaption.trim(),
      imageUrl: newImagePreset || undefined,
      imagePalette: 'from-[#0B1F3A] to-[#0D9488]',
      department: newDept,
      batchYear: Number(newBatch),
      category: newCat,
      dateLabel: `Batch ${newBatch} · Shared today`,
      isHighlight: false,
    });
    setNewTitle('');
    setNewCaption('');
    setUploadOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#0B1F3A]">Memory Lane</h2>
          <p className="text-xs text-slate-500">
            Campus photographs, batch stories, cultural fests, and institutional milestones
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="px-4 py-2.5 bg-[#0D9488] text-white text-xs font-semibold rounded-xl hover:bg-[#0f766e] flex items-center gap-1.5 self-start shrink-0"
        >
          <Camera className="w-4 h-4" />
          <span>Share Memory</span>
        </button>
      </div>

      {/* Search & Filter Pills */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search memories by event, batch, department, or story..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              'All Batches',
              'My Batch',
              'My Department',
              'Cultural Events',
              'Technical Events',
              'Graduation',
              'Reunions',
            ] as MemoryFilter[]
          ).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                filter === f
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Memory Feed Grid */}
      {visibleMemories.length === 0 ? (
        <EmptyState
          icon={<Camera className="w-6 h-6" />}
          title="No memories in this filter yet"
          description="Be the first to share a story or photo for this batch or category."
          actionLabel="Show All Batches"
          onAction={() => {
            setFilter('All Batches');
            setSearch('');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleMemories.map((mem) => {
            const author = users.find((u) => u.id === mem.authorId);
            const liked = mem.likedByIds.includes(currentUser.id);
            return (
              <article
                key={mem.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveMemory(mem)}
                    className="w-full h-52 overflow-hidden block relative text-left"
                  >
                    <ResilientImage
                      src={mem.imageUrl}
                      alt={mem.title}
                      fallbackTitle={mem.title}
                      palette={mem.imagePalette}
                      fit="contain"
                      className="w-full h-full bg-slate-100"
                    />
                    {mem.isHighlight && (
                      <span className="absolute top-3 left-3 bg-[#0B1F3A]/90 text-[#2DD4BF] px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Institutional Highlight
                      </span>
                    )}
                  </button>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {mem.category} · {mem.department} · Batch {mem.batchYear}
                      </span>
                      <span>{mem.dateLabel.split('·')[0]}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveMemory(mem)}
                      className="font-display font-bold text-base text-[#0B1F3A] hover:text-[#0D9488] mt-1.5 text-left block"
                    >
                      {mem.title}
                    </button>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {mem.caption}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => author && setInspectedUserId(author.id)}
                    className="flex items-center gap-2 min-w-0 text-left"
                  >
                    {author && <Avatar user={author} size="sm" />}
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {author?.fullName || 'MSGI Alumnus'}
                    </span>
                  </button>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleMemoryLike(mem.id)}
                      className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
                        liked ? 'text-rose-600' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} />
                      <span>{mem.likedByIds.length}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveMemory(mem)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 tabular-nums"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{mem.comments.length}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Memory Detail & Comments Modal */}
      <ModalSheet
        open={Boolean(currentModalMemory)}
        onClose={() => {
          setActiveMemory(null);
          setCommentText('');
        }}
        title={currentModalMemory?.title || ''}
        subtitle={
          currentModalMemory
            ? `${currentModalMemory.category} · ${currentModalMemory.department} · Batch ${currentModalMemory.batchYear}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {currentModalMemory && (
          <div className="space-y-4">
            <div className="rounded-2xl overflow-hidden bg-slate-100 h-72 sm:h-80">
              <ResilientImage
                src={currentModalMemory.imageUrl}
                alt={currentModalMemory.title}
                fallbackTitle={currentModalMemory.title}
                palette={currentModalMemory.imagePalette}
                fit="contain"
                className="w-full h-full"
              />
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{currentModalMemory.caption}</p>

            <div className="flex items-center justify-between py-2 border-y border-slate-100">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => toggleMemoryLike(currentModalMemory.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    currentModalMemory.likedByIds.includes(currentUser.id)
                      ? 'text-rose-600'
                      : 'text-slate-600'
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={
                      currentModalMemory.likedByIds.includes(currentUser.id)
                        ? 'currentColor'
                        : 'none'
                    }
                  />
                  <span className="tabular-nums">{currentModalMemory.likedByIds.length} Likes</span>
                </button>
                <span className="text-xs text-slate-500 tabular-nums">
                  {currentModalMemory.comments.length} Comments
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  reportContent(
                    'memory',
                    currentModalMemory.id,
                    currentModalMemory.title,
                    'Flagged for admin verification'
                  )
                }
                className="text-xs text-slate-400 hover:text-red-600 inline-flex items-center gap-1"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Report</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-48 overflow-y-auto">
              {currentModalMemory.comments.length === 0 ? (
                <p className="text-xs text-slate-400">No comments yet. Start the conversation!</p>
              ) : (
                currentModalMemory.comments.map((c) => {
                  const commenter = users.find((u) => u.id === c.authorId);
                  return (
                    <div key={c.id} className="bg-slate-50 rounded-xl p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#0B1F3A]">
                          {commenter?.fullName || 'MSGI Member'}
                        </span>
                        <span className="text-slate-400">{c.createdAt}</span>
                      </div>
                      <p className="text-slate-700 mt-1">{c.text}</p>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentText.trim()) return;
                addMemoryComment(currentModalMemory.id, commentText);
                setCommentText('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment or batch memory..."
                className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-medium rounded-xl"
              >
                Post
              </button>
            </form>
          </div>
        )}
      </ModalSheet>

      {/* Share Memory Modal */}
      <ModalSheet
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Campus Memory"
        subtitle="Share photographs and stories with your department and batch"
      >
        <form onSubmit={handleUpload} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Memory Title</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Final Year Project Expo Celebration"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as MemoryCategory)}
                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                {MEMORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <select
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                {MSGI_DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Batch Year</label>
              <input
                type="number"
                min={2001}
                max={2028}
                value={newBatch}
                onChange={(e) => setNewBatch(Number(e.target.value))}
                className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Select Campus Photo Asset (or Editorial Card)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MEMORY_LANE_UPLOADED_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setNewImagePreset(preset.url)}
                  className={`py-2 px-2.5 text-xs rounded-xl border font-medium truncate ${
                    newImagePreset === preset.url
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Story / Caption</label>
            <textarea
              required
              rows={3}
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="Write the story behind this moment..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="px-4 py-2 text-xs bg-slate-100 text-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#0D9488] text-white rounded-xl"
            >
              Publish Memory
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
};
