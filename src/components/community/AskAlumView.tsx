import React, { useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  Plus,
  Search,
  ThumbsUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Question, QuestionCategory } from '../../types';
import { Avatar, EmptyState, ModalSheet } from '../ui/Shared';

const Q_CATEGORIES: QuestionCategory[] = [
  'Placement',
  'Career Guidance',
  'Programming',
  'Interview Preparation',
  'Higher Studies',
  'Abroad Opportunities',
  'Resume',
  'Internship',
  'Industry Experience',
  'Entrepreneurship',
];

export const AskAlumView: React.FC = () => {
  const {
    questions,
    users,
    currentUser,
    postQuestion,
    postAnswer,
    toggleUpvoteAnswer,
    toggleMarkHelpfulAnswer,
    toggleFollowQuestion,
    setInspectedUserId,
  } = useApp();

  const [tab, setTab] = useState<'trending' | 'unanswered' | 'following'>('trending');
  const [catFilter, setCatFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false);

  // Ask Form
  const [qTitle, setQTitle] = useState('');
  const [qDesc, setQDesc] = useState('');
  const [qCat, setQCat] = useState<QuestionCategory>('Career Guidance');
  const [qAnon, setQAnon] = useState(false);

  // Answer Form
  const [ansBody, setAnsBody] = useState('');

  const filteredQuestions = useMemo(() => {
    const base = questions.filter((q) => {
      if (tab === 'unanswered' && q.answers.length > 0) return false;
      if (tab === 'following' && !q.followerIds.includes(currentUser.id)) return false;
      if (catFilter !== 'All' && q.category !== catFilter) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        if (
          !`${q.title} ${q.description} ${q.category}`.toLowerCase().includes(s)
        ) {
          return false;
        }
      }
      return true;
    });

    if (tab === 'trending') {
      return [...base].sort((a, b) => {
        const votesA = a.answers.reduce((acc, x) => acc + x.helpfulVotes, 0);
        const votesB = b.answers.reduce((acc, x) => acc + x.helpfulVotes, 0);
        return votesB - votesA;
      });
    }
    return base;
  }, [questions, tab, catFilter, search, currentUser.id]);

  const selectedQuestion: Question | null = useMemo(
    () => (selectedQuestionId ? questions.find((q) => q.id === selectedQuestionId) || null : null),
    [questions, selectedQuestionId]
  );

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qTitle.trim()) return;
    postQuestion(qTitle, qDesc, qCat, qAnon);
    setQTitle('');
    setQDesc('');
    setQAnon(false);
    setAskOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#0B1F3A]">Ask an Alum</h2>
          <p className="text-xs text-slate-500">
            Candid career Q&amp;A across placements, higher studies, system design, and startups
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAskOpen(true)}
          className="px-4 py-2.5 bg-[#0D9488] text-white text-xs font-semibold rounded-xl hover:bg-[#0f766e] flex items-center gap-1.5 self-start shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ask a Question</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions and alumni answers..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <select
            aria-label="Filter by question category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
          >
            <option value="All">All 10 Categories</option>
            {Q_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'trending' as const, label: 'Trending Questions' },
            {
              id: 'unanswered' as const,
              label: `Unanswered (${questions.filter((q) => q.answers.length === 0).length})`,
            },
            { id: 'following' as const, label: 'Following' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                tab === t.id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question Feed */}
      {filteredQuestions.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="w-6 h-6" />}
          title="No questions match this filter"
          description="Try switching to Trending or ask a new question to MSGI alumni."
        />
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((q) => {
            const author = users.find((u) => u.id === q.authorId);
            const helpfulTotal = q.answers.reduce((acc, a) => acc + a.helpfulVotes, 0);
            const isFollowing = q.followerIds.includes(currentUser.id);

            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-[#0D9488]">{q.category}</span>
                  <span>{q.createdAt}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedQuestionId(q.id)}
                  className="font-display font-bold text-base text-[#0B1F3A] hover:text-[#0D9488] mt-1.5 text-left block"
                >
                  {q.title}
                </button>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                  {q.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-500">
                    Asked by{' '}
                    <span className="font-medium text-slate-800">
                      {q.isAnonymous
                        ? 'Anonymous MSGI Student'
                        : q.askedByRole || author?.fullName || 'Student'}
                    </span>
                  </span>

                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-slate-600 tabular-nums">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {q.answers.length} answers
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-600 tabular-nums">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {helpfulTotal} votes
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFollowQuestion(q.id)}
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        isFollowing
                          ? 'bg-[#0D9488]/10 text-[#0D9488]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedQuestionId(q.id)}
                      className="px-3 py-1 bg-[#0B1F3A] text-white rounded-lg font-medium"
                    >
                      {currentUser.role === 'alumni' || currentUser.role === 'faculty'
                        ? 'Answer'
                        : 'Read Thread'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detailed Question & Answers Modal */}
      <ModalSheet
        open={Boolean(selectedQuestion)}
        onClose={() => {
          setSelectedQuestionId(null);
          setAnsBody('');
        }}
        title={selectedQuestion?.title || ''}
        subtitle={
          selectedQuestion
            ? `${selectedQuestion.category} · ${selectedQuestion.answers.length} alumni responses`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedQuestion && (
          <div className="space-y-5">
            <p className="text-sm text-slate-700 leading-relaxed">{selectedQuestion.description}</p>

            <div className="flex items-center justify-between py-2 border-y border-slate-100 text-xs">
              <span className="text-slate-500">
                Posted {selectedQuestion.createdAt} ·{' '}
                {selectedQuestion.isAnonymous ? 'Anonymous' : 'Verified Member'}
              </span>
              <button
                type="button"
                onClick={() => toggleFollowQuestion(selectedQuestion.id)}
                className="inline-flex items-center gap-1 font-medium text-[#0D9488]"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>
                  {selectedQuestion.followerIds.includes(currentUser.id)
                    ? 'Following Updates'
                    : 'Follow Question'}
                </span>
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="font-display font-semibold text-sm text-[#0B1F3A]">
                Answers ({selectedQuestion.answers.length})
              </h4>

              {selectedQuestion.answers.length === 0 ? (
                <p className="text-xs text-slate-500 bg-slate-50 p-4 rounded-xl">
                  No answers yet. Alumni and faculty can share their insights below!
                </p>
              ) : (
                selectedQuestion.answers.map((ans) => {
                  const ansAuthor = users.find((u) => u.id === ans.authorId);
                  const upvoted = ans.upvotedByIds.includes(currentUser.id);
                  return (
                    <div
                      key={ans.id}
                      className={`border rounded-2xl p-4 ${
                        ans.isMarkedHelpful
                          ? 'border-[#0D9488] bg-[#0D9488]/[0.03]'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (ansAuthor) {
                              setSelectedQuestionId(null);
                              setInspectedUserId(ansAuthor.id);
                            }
                          }}
                          className="flex items-center gap-2.5 text-left"
                        >
                          {ansAuthor && <Avatar user={ansAuthor} size="sm" showVerified />}
                          <div>
                            <p className="text-xs font-semibold text-[#0B1F3A]">
                              {ansAuthor?.fullName || 'MSGI Alumnus'}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {ansAuthor?.headline || 'Alumni'} · {ans.createdAt}
                            </p>
                          </div>
                        </button>

                        {ans.isMarkedHelpful && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Marked Helpful
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-700 mt-3 leading-relaxed">{ans.body}</p>

                      <div className="flex items-center gap-3 mt-3 pt-2 border-t border-slate-100 text-xs">
                        <button
                          type="button"
                          onClick={() => toggleUpvoteAnswer(selectedQuestion.id, ans.id)}
                          className={`inline-flex items-center gap-1.5 font-medium tabular-nums ${
                            upvoted ? 'text-[#0D9488]' : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Helpful ({ans.helpfulVotes})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMarkHelpfulAnswer(selectedQuestion.id, ans.id)}
                          className="text-slate-500 hover:text-[#0B1F3A]"
                        >
                          {ans.isMarkedHelpful ? 'Unmark Top Answer' : 'Mark as Helpful'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Answer Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ansBody.trim()) return;
                postAnswer(selectedQuestion.id, ansBody);
                setAnsBody('');
              }}
              className="border-t border-slate-100 pt-4 space-y-2.5"
            >
              <label className="block text-xs font-semibold text-[#0B1F3A]">
                Share Your Answer
              </label>
              <textarea
                required
                rows={3}
                value={ansBody}
                onChange={(e) => setAnsBody(e.target.value)}
                placeholder="Write practical advice, frameworks, or step-by-step suggestions..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-xl"
                >
                  Post Answer
                </button>
              </div>
            </form>
          </div>
        )}
      </ModalSheet>

      {/* Ask Question Modal */}
      <ModalSheet
        open={askOpen}
        onClose={() => setAskOpen(false)}
        title="Ask MSGI Alumni"
        subtitle="Get career, technical, and higher-studies guidance from verified graduates"
      >
        <form onSubmit={handleAsk} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
            <select
              value={qCat}
              onChange={(e) => setQCat(e.target.value as QuestionCategory)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {Q_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Question Title</label>
            <input
              type="text"
              required
              value={qTitle}
              onChange={(e) => setQTitle(e.target.value)}
              placeholder="e.g., How to prepare for TCS or Google technical rounds?"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Context &amp; Details
            </label>
            <textarea
              required
              rows={3}
              value={qDesc}
              onChange={(e) => setQDesc(e.target.value)}
              placeholder="Include your current skills, year, or specific dilemma..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={qAnon}
              onChange={(e) => setQAnon(e.target.checked)}
              className="accent-[#0D9488]"
            />
            <span>Post question anonymously (hide my name publicly)</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAskOpen(false)}
              className="px-4 py-2 text-xs bg-slate-100 text-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#0D9488] text-white rounded-xl"
            >
              Publish Question
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
};
