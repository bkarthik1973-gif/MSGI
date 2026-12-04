import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  Heart,
  HelpCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AlumniFilterCriteria, AlumniSortOption, FilterCombineMode } from '../../types';
import {
  canViewerSeeDirectoryProfile,
  countActiveAlumniFilters,
  deduplicateUsersByAlumniId,
  DEFAULT_ALUMNI_FILTER_CRITERIA,
  extractAlumniFilterOptions,
  filterAndSortDirectoryPeople,
  getNormalizedEntrepreneurStatus,
  getNormalizedHigherStudiesStatus,
  getUserBatchLabel,
  getVisibleFieldsForViewer,
  hasActiveAlumniFilters,
} from '../../utils/alumniFilter';
import { Avatar, EmptyState } from '../ui/Shared';

type SearchCategory =
  | 'all'
  | 'alumni'
  | 'students'
  | 'faculty'
  | 'opportunities'
  | 'projects'
  | 'events'
  | 'memories'
  | 'questions';

const SUGGESTIONS = ['TCS', 'Zoho', 'Google', 'Java', 'Python', 'Bengaluru'];
const PAGE_SIZE = 18;

interface MultiSelectOption {
  value: string;
  label: string;
}

const MultiFilterSelect: React.FC<{
  label: string;
  placeholder: string;
  options: MultiSelectOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  searchable?: boolean;
}> = ({ label, placeholder, options, selected, onChange, searchable = false }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
  }, [options, query]);

  const toggleValue = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((item) => item !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const buttonSummary =
    selected.length === 0
      ? placeholder
      : selected.length === 1
      ? selected[0]
      : `${selected[0]} +${selected.length - 1}`;

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-[11px] font-medium text-slate-500 mb-1 truncate">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={label}
        className={`w-full min-h-[36px] px-2.5 py-1.5 text-xs border rounded-xl bg-white flex items-center justify-between gap-1.5 text-left transition-colors ${
          selected.length > 0
            ? 'border-[#0D9488] text-[#0B1F3A] font-medium'
            : 'border-slate-200 text-slate-700 hover:border-slate-300'
        }`}
      >
        <span className="truncate">{buttonSummary}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 sm:min-w-[220px] mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-2 space-y-1.5">
          {searchable && (
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${label.toLowerCase()}...`}
              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          )}

          <div className="max-h-48 overflow-y-auto space-y-0.5">
            {filteredOptions.length === 0 ? (
              <p className="text-[11px] text-slate-400 px-2 py-2 text-center">No options</p>
            ) : (
              filteredOptions.map((opt) => {
                const checked = selected.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleValue(opt.value)}
                    className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors ${
                      checked
                        ? 'bg-[#0D9488]/10 text-[#0B1F3A] font-medium'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {checked && <Check className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />}
                  </button>
                );
              })
            )}
          </div>

          {selected.length > 0 && (
            <div className="pt-1 border-t border-slate-100 flex justify-between items-center">
              <span className="text-[11px] text-slate-400">{selected.length} selected</span>
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-[11px] font-medium text-[#0D9488] hover:underline"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const UnifiedDirectoryView: React.FC = () => {
  const {
    users,
    departments,
    opportunities,
    projects,
    events,
    memories,
    questions,
    connections,
    currentUser,
    globalSearchQuery,
    setGlobalSearchQuery,
    recentSearches,
    addRecentSearch,
    setInspectedUserId,
    sendConnectionRequest,
    navigateTo,
  } = useApp();

  const [category, setCategory] = useState<SearchCategory>('all');
  const [showFilters, setShowFilters] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [filterState, setFilterState] = useState<Omit<AlumniFilterCriteria, 'keyword'>>({
    mode: DEFAULT_ALUMNI_FILTER_CRITERIA.mode,
    sortBy: DEFAULT_ALUMNI_FILTER_CRITERIA.sortBy,
    batches: [],
    passingYears: [],
    departments: [],
    companies: [],
    designations: [],
    industries: [],
    cities: [],
    countries: [],
    skills: [],
    higherStudies: 'All',
    entrepreneur: 'All',
    mentorship: 'All',
  });

  const deferredKeyword = useDeferredValue(globalSearchQuery);

  const criteria: AlumniFilterCriteria = useMemo(
    () => ({
      ...filterState,
      keyword: deferredKeyword,
    }),
    [filterState, deferredKeyword]
  );

  const filterOptions = useMemo(
    () => extractAlumniFilterOptions(users, departments, currentUser.role, currentUser.id),
    [users, departments, currentUser.role, currentUser.id]
  );

  const activeFilterCount = useMemo(() => countActiveAlumniFilters(criteria), [criteria]);
  const filtersAreActive = useMemo(() => hasActiveAlumniFilters(criteria), [criteria]);
  const hasAnyResettableState =
    filtersAreActive ||
    globalSearchQuery.trim().length > 0 ||
    filterState.mode !== 'AND' ||
    filterState.sortBy !== 'featured';

  const peopleCategory: 'all' | 'alumni' | 'students' | 'faculty' =
    category === 'alumni' || category === 'students' || category === 'faculty' ? category : 'all';

  const filteredUsers = useMemo(
    () =>
      filterAndSortDirectoryPeople(
        users,
        criteria,
        peopleCategory,
        departments,
        currentUser.role,
        currentUser.id
      ),
    [users, criteria, peopleCategory, departments, currentUser.role, currentUser.id]
  );

  // Reset pagination whenever filters, search, category, or sort change
  useEffect(() => {
    setPage(1);
  }, [deferredKeyword, filterState, category]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = useMemo(
    () => filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredUsers, safePage]
  );

  const uniqueDirectoryCounts = useMemo(() => {
    const deduped = deduplicateUsersByAlumniId(users).filter((u) =>
      canViewerSeeDirectoryProfile(u, currentUser.role, currentUser.id)
    );
    return {
      alumni: deduped.filter((u) => u.role === 'alumni').length,
      students: deduped.filter((u) => u.role === 'student').length,
      faculty: deduped.filter((u) => u.role === 'faculty').length,
    };
  }, [users, currentUser.role, currentUser.id]);

  const q = deferredKeyword.trim().toLowerCase();

  const matchedOpps = useMemo(
    () =>
      opportunities.filter(
        (o) =>
          !q ||
          `${o.title} ${o.company} ${o.requiredSkills.join(' ')} ${o.location}`
            .toLowerCase()
            .includes(q)
      ),
    [opportunities, q]
  );

  const matchedProjects = useMemo(
    () =>
      projects.filter(
        (p) =>
          !q ||
          `${p.title} ${p.category} ${p.requiredSkills.join(' ')}`.toLowerCase().includes(q)
      ),
    [projects, q]
  );

  const matchedEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          !q ||
          `${e.title} ${e.category} ${e.venue}`.toLowerCase().includes(q)
      ),
    [events, q]
  );

  const matchedMemories = useMemo(
    () =>
      memories.filter(
        (m) =>
          m.moderationStatus === 'approved' &&
          (!q || `${m.title} ${m.caption} ${m.department}`.toLowerCase().includes(q))
      ),
    [memories, q]
  );

  const matchedQuestions = useMemo(
    () =>
      questions.filter(
        (ques) =>
          !q ||
          `${ques.title} ${ques.description} ${ques.category}`.toLowerCase().includes(q)
      ),
    [questions, q]
  );

  const handleResetFilters = () => {
    setGlobalSearchQuery('');
    setFilterState({
      mode: 'AND',
      sortBy: 'featured',
      batches: [],
      passingYears: [],
      departments: [],
      companies: [],
      designations: [],
      industries: [],
      cities: [],
      countries: [],
      skills: [],
      higherStudies: 'All',
      entrepreneur: 'All',
      mentorship: 'All',
    });
    setPage(1);
  };

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];
    filterState.departments.forEach((v) =>
      chips.push({
        key: `dept-${v}`,
        label: `Dept: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            departments: prev.departments.filter((x) => x !== v),
          })),
      })
    );
    filterState.batches.forEach((v) =>
      chips.push({
        key: `batch-${v}`,
        label: `Batch: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            batches: prev.batches.filter((x) => x !== v),
          })),
      })
    );
    filterState.passingYears.forEach((v) =>
      chips.push({
        key: `passing-${v}`,
        label: `Passing Year: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            passingYears: prev.passingYears.filter((x) => x !== v),
          })),
      })
    );
    filterState.companies.forEach((v) =>
      chips.push({
        key: `comp-${v}`,
        label: `Company: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            companies: prev.companies.filter((x) => x !== v),
          })),
      })
    );
    filterState.designations.forEach((v) =>
      chips.push({
        key: `desig-${v}`,
        label: `Role: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            designations: prev.designations.filter((x) => x !== v),
          })),
      })
    );
    filterState.industries.forEach((v) =>
      chips.push({
        key: `ind-${v}`,
        label: `Industry: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            industries: prev.industries.filter((x) => x !== v),
          })),
      })
    );
    filterState.cities.forEach((v) =>
      chips.push({
        key: `city-${v}`,
        label: `City: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            cities: prev.cities.filter((x) => x !== v),
          })),
      })
    );
    filterState.countries.forEach((v) =>
      chips.push({
        key: `country-${v}`,
        label: `Country: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            countries: prev.countries.filter((x) => x !== v),
          })),
      })
    );
    filterState.skills.forEach((v) =>
      chips.push({
        key: `skill-${v}`,
        label: `Skill: ${v}`,
        onRemove: () =>
          setFilterState((prev) => ({
            ...prev,
            skills: prev.skills.filter((x) => x !== v),
          })),
      })
    );
    if (filterState.higherStudies !== 'All') {
      chips.push({
        key: 'higher-studies',
        label: `Higher Studies: ${filterState.higherStudies}`,
        onRemove: () => setFilterState((prev) => ({ ...prev, higherStudies: 'All' })),
      });
    }
    if (filterState.entrepreneur !== 'All') {
      chips.push({
        key: 'entrepreneur',
        label: `Entrepreneur: ${filterState.entrepreneur}`,
        onRemove: () => setFilterState((prev) => ({ ...prev, entrepreneur: 'All' })),
      });
    }
    if (filterState.mentorship !== 'All') {
      chips.push({
        key: 'mentorship',
        label: `Mentorship: ${filterState.mentorship}`,
        onRemove: () => setFilterState((prev) => ({ ...prev, mentorship: 'All' })),
      });
    }
    return chips;
  }, [filterState]);

  const showPeople =
    category === 'all' || category === 'alumni' || category === 'students' || category === 'faculty';

  return (
    <div className="space-y-5">
      {/* Unified Search & SOP Alumni Filtering Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Search alumni and directory"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addRecentSearch(globalSearchQuery);
              }}
              placeholder="Search by alumni name, ID, company, designation, department, skills, or location..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <select
            aria-label="Sort results"
            value={filterState.sortBy}
            onChange={(e) =>
              setFilterState((prev) => ({
                ...prev,
                sortBy: e.target.value as AlumniSortOption,
              }))
            }
            className="px-3 py-2.5 text-xs border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="featured">Sort: Featured</option>
            <option value="nameAsc">Name – A to Z</option>
            <option value="nameDesc">Name – Z to A</option>
            <option value="yearDesc">Passing Year – Newest to Oldest</option>
            <option value="yearAsc">Passing Year – Oldest to Newest</option>
            <option value="companyAsc">Company – A to Z</option>
            <option value="designationAsc">Designation – A to Z</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`px-3 py-2.5 text-xs font-medium rounded-xl border flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
              showFilters || activeFilterCount > 0
                ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>

          {hasAnyResettableState && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-2.5 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0B1F3A] flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Advanced SOP Alumni Filter Panel */}
        {showFilters && (
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#0B1F3A]">
                  Alumni Filter Controls
                </span>
                <span className="text-[11px] text-slate-500">
                  Combine filters with {filterState.mode} logic
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div
                  role="group"
                  aria-label="Filter combination mode"
                  className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-0.5"
                >
                  {(['AND', 'OR'] as FilterCombineMode[]).map((modeOption) => (
                    <button
                      key={modeOption}
                      type="button"
                      onClick={() => setFilterState((prev) => ({ ...prev, mode: modeOption }))}
                      aria-pressed={filterState.mode === modeOption}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                        filterState.mode === modeOption
                          ? 'bg-[#0B1F3A] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {modeOption === 'AND' ? 'AND (Match All)' : 'OR (Match Any)'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-[#0B1F3A] bg-white border border-slate-200 rounded-lg transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
              <MultiFilterSelect
                label="Department"
                placeholder="All Departments"
                options={filterOptions.departments.map((d) => ({
                  value: d.name,
                  label: d.code && d.code !== d.name ? `${d.name} (${d.code})` : d.name,
                }))}
                selected={filterState.departments}
                onChange={(departmentsNext) =>
                  setFilterState((prev) => ({ ...prev, departments: departmentsNext }))
                }
                searchable
              />

              <MultiFilterSelect
                label="Batch"
                placeholder="All Batches"
                options={filterOptions.batches.map((b) => ({
                  value: b,
                  label: b,
                }))}
                selected={filterState.batches}
                onChange={(batchesNext) =>
                  setFilterState((prev) => ({ ...prev, batches: batchesNext }))
                }
              />

              <MultiFilterSelect
                label="Passing Year"
                placeholder="All Years"
                options={filterOptions.passingYears.map((y) => ({
                  value: y,
                  label: y,
                }))}
                selected={filterState.passingYears}
                onChange={(passingYearsNext) =>
                  setFilterState((prev) => ({ ...prev, passingYears: passingYearsNext }))
                }
              />

              <MultiFilterSelect
                label="Company"
                placeholder="All Companies"
                options={filterOptions.companies.map((c) => ({ value: c, label: c }))}
                selected={filterState.companies}
                onChange={(companiesNext) =>
                  setFilterState((prev) => ({ ...prev, companies: companiesNext }))
                }
                searchable
              />

              <MultiFilterSelect
                label="Current Designation"
                placeholder="All Designations"
                options={filterOptions.designations.map((d) => ({ value: d, label: d }))}
                selected={filterState.designations}
                onChange={(designationsNext) =>
                  setFilterState((prev) => ({ ...prev, designations: designationsNext }))
                }
                searchable
              />

              <MultiFilterSelect
                label="Industry Domain"
                placeholder="All Industries"
                options={filterOptions.industries.map((i) => ({ value: i, label: i }))}
                selected={filterState.industries}
                onChange={(industriesNext) =>
                  setFilterState((prev) => ({ ...prev, industries: industriesNext }))
                }
                searchable
              />

              <MultiFilterSelect
                label="Work City"
                placeholder="All Cities"
                options={filterOptions.cities.map((c) => ({ value: c, label: c }))}
                selected={filterState.cities}
                onChange={(citiesNext) =>
                  setFilterState((prev) => ({ ...prev, cities: citiesNext }))
                }
                searchable
              />

              <MultiFilterSelect
                label="Work Country"
                placeholder="All Countries"
                options={filterOptions.countries.map((c) => ({ value: c, label: c }))}
                selected={filterState.countries}
                onChange={(countriesNext) =>
                  setFilterState((prev) => ({ ...prev, countries: countriesNext }))
                }
                searchable
              />

              <MultiFilterSelect
                label="Skills"
                placeholder="All Skills"
                options={filterOptions.skills.map((s) => ({ value: s, label: s }))}
                selected={filterState.skills}
                onChange={(skillsNext) =>
                  setFilterState((prev) => ({ ...prev, skills: skillsNext }))
                }
                searchable
              />

              <div>
                <label
                  htmlFor="filter-higher-studies"
                  className="block text-[11px] font-medium text-slate-500 mb-1 truncate"
                >
                  Higher Studies Status
                </label>
                <select
                  id="filter-higher-studies"
                  value={filterState.higherStudies}
                  onChange={(e) =>
                    setFilterState((prev) => ({
                      ...prev,
                      higherStudies: e.target.value as AlumniFilterCriteria['higherStudies'],
                    }))
                  }
                  className="w-full min-h-[36px] px-2.5 py-1.5 text-xs border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                  <option value="All">All Statuses</option>
                  <option value="Completed">Completed</option>
                  <option value="Pursuing">Pursuing</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-entrepreneur"
                  className="block text-[11px] font-medium text-slate-500 mb-1 truncate"
                >
                  Entrepreneur Status
                </label>
                <select
                  id="filter-entrepreneur"
                  value={filterState.entrepreneur}
                  onChange={(e) =>
                    setFilterState((prev) => ({
                      ...prev,
                      entrepreneur: e.target.value as AlumniFilterCriteria['entrepreneur'],
                    }))
                  }
                  className="w-full min-h-[36px] px-2.5 py-1.5 text-xs border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                  <option value="All">All Statuses</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-mentorship"
                  className="block text-[11px] font-medium text-slate-500 mb-1 truncate"
                >
                  Mentorship Availability
                </label>
                <select
                  id="filter-mentorship"
                  value={filterState.mentorship}
                  onChange={(e) =>
                    setFilterState((prev) => ({
                      ...prev,
                      mentorship: e.target.value as AlumniFilterCriteria['mentorship'],
                    }))
                  }
                  className="w-full min-h-[36px] px-2.5 py-1.5 text-xs border border-slate-200 rounded-xl bg-white text-slate-700"
                >
                  <option value="All">All Availability</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>

            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] text-slate-500 mr-1">Active:</span>
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] text-[#0B1F3A] hover:border-red-300 hover:text-red-700 transition-colors"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search Suggestions & Recent Searches */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 mr-1">Suggestions:</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setGlobalSearchQuery(s);
                addRecentSearch(s);
              }}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
            >
              {s}
            </button>
          ))}
          {recentSearches.length > 0 && (
            <>
              <span className="text-slate-300 mx-1">|</span>
              <span className="text-slate-400 mr-1">Recent:</span>
              {recentSearches.slice(0, 3).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setGlobalSearchQuery(r)}
                  className="px-2.5 py-1 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg"
                >
                  {r}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {(
            [
              { id: 'all', label: 'All Results' },
              { id: 'alumni', label: `Alumni (${uniqueDirectoryCounts.alumni})` },
              { id: 'students', label: `Students (${uniqueDirectoryCounts.students})` },
              { id: 'faculty', label: `Faculty (${uniqueDirectoryCounts.faculty})` },
              { id: 'opportunities', label: `Opportunities (${matchedOpps.length})` },
              { id: 'projects', label: `Projects (${matchedProjects.length})` },
              { id: 'events', label: `Events (${matchedEvents.length})` },
              { id: 'memories', label: `Memories (${matchedMemories.length})` },
              { id: 'questions', label: `Q&A (${matchedQuestions.length})` },
            ] as Array<{ id: SearchCategory; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                category === tab.id
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* People / Alumni Results */}
      {showPeople && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0D9488]" />
              <span>
                {category === 'alumni' ? 'Alumni Directory' : 'People Directory'} ({filteredUsers.length})
              </span>
            </h3>
            {filteredUsers.length > 0 && (
              <p className="text-xs text-slate-500 tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredUsers.length)} of {filteredUsers.length}
              </p>
            )}
          </div>

          {filteredUsers.length === 0 ? (
            <EmptyState
              icon={<Users className="w-6 h-6" />}
              title="No alumni found"
              description="No records matched your current keyword or filter criteria. Try adjusting AND/OR mode or resetting your filters."
              actionLabel="Clear Filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {paginatedUsers.map((person) => {
                  const conn = connections.find(
                    (c) =>
                      (c.fromUserId === currentUser.id && c.toUserId === person.id) ||
                      (c.fromUserId === person.id && c.toUserId === currentUser.id)
                  );
                  const visible = getVisibleFieldsForViewer(person, currentUser.role, currentUser.id);
                  const headlineText =
                    person.role === 'alumni' && !visible.canSeeCompany
                      ? `${visible.designation || 'Alumnus'} · Company private`
                      : person.headline;
                  const locationText =
                    visible.city && visible.country ? `${visible.city}, ${visible.country}` : '';
                  const batchLabel = getUserBatchLabel(person);
                  const hsStatus = getNormalizedHigherStudiesStatus(person);
                  const entStatus = getNormalizedEntrepreneurStatus(person);

                  return (
                    <div
                      key={person.alumniId || person.id}
                      className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between"
                    >
                      <button
                        type="button"
                        onClick={() => setInspectedUserId(person.id)}
                        className="flex items-start gap-3 text-left"
                      >
                        <Avatar user={person} size="md" showVerified />
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-sm text-[#0B1F3A] truncate">
                            {person.fullName}
                          </p>
                          <p className="text-xs text-slate-600 truncate">{headlineText}</p>
                          <p className="text-[11px] text-slate-400 mt-1 truncate capitalize">
                            {person.role} · {person.department}
                            {person.role === 'alumni' && batchLabel
                              ? ` · Batch ${batchLabel} (Pass ${person.batchYear})`
                              : ` · Batch ${person.batchYear}`}
                            {person.alumniId ? ` · ${person.alumniId}` : ''}
                          </p>
                          {(locationText || person.isMentor || entStatus === 'Yes' || hsStatus !== 'No') && (
                            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                              {[
                                locationText,
                                person.isMentor ? 'Mentor Available' : '',
                                entStatus === 'Yes' ? 'Entrepreneur' : '',
                                hsStatus !== 'No' ? `Higher Studies: ${hsStatus}` : '',
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                        </div>
                      </button>
                      <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-100">
                        <span className="text-[11px] text-slate-500 truncate">
                          {person.skills.slice(0, 3).join(' · ')}
                        </span>
                        {person.id !== currentUser.id && (
                          <button
                            type="button"
                            disabled={Boolean(conn)}
                            onClick={() => sendConnectionRequest(person.id)}
                            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg shrink-0 flex items-center gap-1 ${
                              conn
                                ? 'bg-slate-100 text-slate-500'
                                : 'bg-[#0B1F3A] text-white hover:bg-[#132f57]'
                            }`}
                          >
                            <UserPlus className="w-3 h-3" />
                            <span>
                              {conn ? (conn.status === 'accepted' ? 'Connected' : 'Pending') : 'Connect'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* Cross-Entity Search Results */}
      {(category === 'all' || category === 'opportunities') && matchedOpps.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0D9488]" />
              <span>Opportunities ({matchedOpps.length})</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('opportunities')}
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              Open Opportunity Hub
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {matchedOpps.slice(0, 5).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => navigateTo('opportunities')}
                className="w-full text-left py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 rounded-lg px-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1F3A] truncate">{o.title}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {o.company} · {o.type} · {o.location}
                  </p>
                </div>
                <span className="text-xs text-[#0D9488] font-medium shrink-0">{o.compensation}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {(category === 'all' || category === 'projects') && matchedProjects.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-[#0D9488]" />
              <span>Projects ({matchedProjects.length})</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('community', 'projects')}
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              Open Project Hub
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {matchedProjects.slice(0, 5).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => navigateTo('community', 'projects')}
                className="w-full text-left py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 rounded-lg px-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1F3A] truncate">{p.title}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {p.category} · {p.level}
                  </p>
                </div>
                <span className="text-xs text-slate-600 shrink-0">{p.status}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {(category === 'all' || category === 'events') && matchedEvents.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0D9488]" />
              <span>Events &amp; Reunions ({matchedEvents.length})</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('community', 'events')}
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              Open Events
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {matchedEvents.slice(0, 5).map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => navigateTo('community', 'events')}
                className="w-full text-left py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 rounded-lg px-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1F3A] truncate">{e.title}</p>
                  <p className="text-xs text-slate-500 truncate">{e.venue}</p>
                </div>
                <span className="text-xs text-slate-500 tabular-nums shrink-0">{e.date}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {(category === 'all' || category === 'memories') && matchedMemories.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#0D9488]" />
              <span>Memory Lane ({matchedMemories.length})</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('community', 'memories')}
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              Open Gallery
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {matchedMemories.slice(0, 4).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => navigateTo('community', 'memories')}
                className="w-full text-left py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 rounded-lg px-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1F3A] truncate">{m.title}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {m.department} · Batch {m.batchYear}
                  </p>
                </div>
                <span className="text-xs text-slate-500 shrink-0">{m.category}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {(category === 'all' || category === 'questions') && matchedQuestions.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A] flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#0D9488]" />
              <span>Ask an Alum Q&amp;A ({matchedQuestions.length})</span>
            </h3>
            <button
              type="button"
              onClick={() => navigateTo('community', 'qa')}
              className="text-xs font-medium text-[#0D9488] hover:underline"
            >
              Open Q&amp;A
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {matchedQuestions.slice(0, 4).map((ques) => (
              <button
                key={ques.id}
                type="button"
                onClick={() => navigateTo('community', 'qa')}
                className="w-full text-left py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 rounded-lg px-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1F3A] truncate">{ques.title}</p>
                  <p className="text-xs text-slate-500 truncate">{ques.category}</p>
                </div>
                <span className="text-xs text-[#0D9488] tabular-nums shrink-0">
                  {ques.answers.length} answers
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
