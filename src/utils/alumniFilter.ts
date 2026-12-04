import {
  AlumniFilterCriteria,
  AlumniSortOption,
  DepartmentItem,
  UserProfile,
  UserRole,
} from '../types';

export const DEFAULT_ALUMNI_FILTER_CRITERIA: AlumniFilterCriteria = {
  keyword: '',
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
};

export const DEPARTMENT_CANONICAL_MAP: Record<string, string> = {
  cse: 'Computer Science',
  'computer science': 'Computer Science',
  'computer science and engineering': 'Computer Science',
  'computer science engineering': 'Computer Science',
  it: 'Information Technology',
  'information technology': 'Information Technology',
  ece: 'Electronics & Communication',
  'electronics & communication': 'Electronics & Communication',
  'electronics and communication': 'Electronics & Communication',
  eee: 'Electrical & Electronics',
  'electrical & electronics': 'Electrical & Electronics',
  'electrical and electronics': 'Electrical & Electronics',
  mech: 'Mechanical',
  mechanical: 'Mechanical',
  'mechanical engineering': 'Mechanical',
  'ai&ds': 'AI & Data Science',
  aids: 'AI & Data Science',
  'ai & data science': 'AI & Data Science',
  'ai and data science': 'AI & Data Science',
  'artificial intelligence & data science': 'AI & Data Science',
  civil: 'Civil',
  'civil engineering': 'Civil',
  mba: 'Management Studies',
  'management studies': 'Management Studies',
};

export const DEPARTMENT_CODE_MAP: Record<string, string> = {
  'computer science': 'CSE',
  'information technology': 'IT',
  'electronics & communication': 'ECE',
  'electrical & electronics': 'EEE',
  mechanical: 'MECH',
  'ai & data science': 'AI&DS',
  civil: 'CIVIL',
  'management studies': 'MBA',
};

export function safeStr(value: unknown): string {
  return typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
}

export function normalizeDepartment(value: unknown): string {
  const clean = safeStr(value);
  if (!clean) return '';
  const mapped = DEPARTMENT_CANONICAL_MAP[clean.toLowerCase()];
  return mapped || clean;
}

export function getDepartmentCode(value: unknown): string {
  const canonical = normalizeDepartment(value);
  if (!canonical) return '';
  return DEPARTMENT_CODE_MAP[canonical.toLowerCase()] || canonical;
}

export function departmentsMatch(a: unknown, b: unknown): boolean {
  const normA = normalizeDepartment(a).toLowerCase();
  const normB = normalizeDepartment(b).toLowerCase();
  return Boolean(normA && normB && normA === normB);
}

export interface RecordDeduplicationReport {
  uniqueRecords: UserProfile[];
  totalInputCount: number;
  uniqueCount: number;
  duplicateIds: string[];
  duplicateExtraCount: number;
  affectedDuplicateRecordCount: number;
  missingAlumniIdCount: number;
}

export function analyzeAlumniRecords(users: UserProfile[]): RecordDeduplicationReport {
  if (!Array.isArray(users)) {
    return {
      uniqueRecords: [],
      totalInputCount: 0,
      uniqueCount: 0,
      duplicateIds: [],
      duplicateExtraCount: 0,
      affectedDuplicateRecordCount: 0,
      missingAlumniIdCount: 0,
    };
  }

  const seenKeys = new Map<string, number>();
  const duplicateIdSet = new Set<string>();
  const uniqueRecords: UserProfile[] = [];
  let duplicateExtraCount = 0;
  let missingAlumniIdCount = 0;
  let totalValidObjects = 0;

  for (let idx = 0; idx < users.length; idx += 1) {
    const user = users[idx];
    if (!user || typeof user !== 'object') continue;
    totalValidObjects += 1;

    const rawAlumniId = safeStr(user.alumniId);
    const rawId = safeStr(user.id);

    let key = '';
    let displayId = '';

    if (user.role === 'alumni') {
      if (rawAlumniId) {
        key = `alumni:${rawAlumniId.toLowerCase()}`;
        displayId = rawAlumniId;
      } else {
        missingAlumniIdCount += 1;
        // Keep missing-ID alumni rows distinct so unrelated records are never merged together
        key = rawId ? `alumni-id:${rawId.toLowerCase()}#${idx}` : `alumni-missing#${idx}`;
      }
    } else if (rawAlumniId) {
      key = `staff:${rawAlumniId.toLowerCase()}`;
      displayId = rawAlumniId;
    } else if (rawId) {
      key = `user:${rawId.toLowerCase()}`;
      displayId = rawId;
    } else {
      key = `user-missing#${idx}`;
    }

    const existingCount = seenKeys.get(key) || 0;
    seenKeys.set(key, existingCount + 1);

    if (existingCount === 0) {
      uniqueRecords.push(user);
    } else {
      duplicateExtraCount += 1;
      if (displayId) duplicateIdSet.add(displayId);
    }
  }

  let affectedDuplicateRecordCount = 0;
  for (const count of seenKeys.values()) {
    if (count > 1) affectedDuplicateRecordCount += count;
  }

  return {
    uniqueRecords,
    totalInputCount: totalValidObjects,
    uniqueCount: uniqueRecords.length,
    duplicateIds: Array.from(duplicateIdSet),
    duplicateExtraCount,
    affectedDuplicateRecordCount,
    missingAlumniIdCount,
  };
}

export function deduplicateUsersByAlumniId(users: UserProfile[]): UserProfile[] {
  return analyzeAlumniRecords(users).uniqueRecords;
}

export function canViewerSeeDirectoryProfile(
  user: UserProfile,
  viewerRole: UserRole,
  viewerId: string
): boolean {
  if (!user || typeof user !== 'object' || user.role === 'admin') return false;
  if (viewerRole === 'admin' || user.id === viewerId) return true;
  if (user.profileVisibility === 'Private') return false;
  return true;
}

export function getVisibleFieldsForViewer(
  user: UserProfile,
  viewerRole: UserRole,
  viewerId: string
): {
  company: string;
  designation: string;
  industry: string;
  city: string;
  country: string;
  canSeeCompany: boolean;
  canSeeLocation: boolean;
  canSeeMapPin: boolean;
  canSeeContact: boolean;
} {
  const isPrivileged = viewerRole === 'admin' || user.id === viewerId;
  const isLimited = user.profileVisibility === 'Limited' || user.profileVisibility === 'Private';
  const hasConsent = user.dataSharingConsent !== false;

  const canSeeCompany = isPrivileged || user.privacy?.showCompany !== false;
  const canSeeLocation = isPrivileged || user.profileVisibility !== 'Private';
  const canSeeMapPin =
    isPrivileged || (user.privacy?.showOnMap !== false && hasConsent && !isLimited);
  const canSeeContact = isPrivileged;

  return {
    company: canSeeCompany ? safeStr(user.company) : '',
    designation: safeStr(user.jobRole || user.designation),
    industry: safeStr(user.industry),
    city: canSeeLocation ? safeStr(user.city) : '',
    country: canSeeLocation ? safeStr(user.country) : '',
    canSeeCompany,
    canSeeLocation,
    canSeeMapPin,
    canSeeContact,
  };
}

export function getUserBatchLabel(user: UserProfile): string {
  const explicit = safeStr(user.batchLabel);
  if (explicit) return explicit;
  const passing = Number(user.batchYear);
  const admission = Number(user.admissionYear);
  if (passing && admission && passing > admission) {
    return `${admission}-${passing}`;
  }
  if (passing) {
    return `${passing - 4}-${passing}`;
  }
  return '';
}

export function getNormalizedHigherStudiesStatus(user: UserProfile): 'Completed' | 'Pursuing' | 'No' {
  const raw = safeStr(user.higherStudiesStatus).toLowerCase();
  if (raw === 'completed') return 'Completed';
  if (raw === 'pursuing') return 'Pursuing';
  return 'No';
}

export function getNormalizedEntrepreneurStatus(user: UserProfile): 'Yes' | 'No' {
  const raw = safeStr(user.entrepreneurStatus).toLowerCase();
  if (raw === 'yes' || raw === 'founder' || raw === 'co-founder') return 'Yes';
  return 'No';
}

export function getNormalizedMentorshipStatus(user: UserProfile): 'Yes' | 'No' {
  return user.isMentor ? 'Yes' : 'No';
}

export function hasActiveAlumniFilters(criteria: AlumniFilterCriteria): boolean {
  if (!criteria || typeof criteria !== 'object') return false;
  return (
    (Array.isArray(criteria.batches) && criteria.batches.length > 0) ||
    (Array.isArray(criteria.passingYears) && criteria.passingYears.length > 0) ||
    (Array.isArray(criteria.departments) && criteria.departments.length > 0) ||
    (Array.isArray(criteria.companies) && criteria.companies.length > 0) ||
    (Array.isArray(criteria.designations) && criteria.designations.length > 0) ||
    (Array.isArray(criteria.industries) && criteria.industries.length > 0) ||
    (Array.isArray(criteria.cities) && criteria.cities.length > 0) ||
    (Array.isArray(criteria.countries) && criteria.countries.length > 0) ||
    (Array.isArray(criteria.skills) && criteria.skills.length > 0) ||
    criteria.higherStudies !== 'All' ||
    criteria.entrepreneur !== 'All' ||
    criteria.mentorship !== 'All'
  );
}

export function countActiveAlumniFilters(criteria: AlumniFilterCriteria): number {
  let count = 0;
  if (criteria.batches.length > 0) count += 1;
  if (criteria.passingYears.length > 0) count += 1;
  if (criteria.departments.length > 0) count += 1;
  if (criteria.companies.length > 0) count += 1;
  if (criteria.designations.length > 0) count += 1;
  if (criteria.industries.length > 0) count += 1;
  if (criteria.cities.length > 0) count += 1;
  if (criteria.countries.length > 0) count += 1;
  if (criteria.skills.length > 0) count += 1;
  if (criteria.higherStudies !== 'All') count += 1;
  if (criteria.entrepreneur !== 'All') count += 1;
  if (criteria.mentorship !== 'All') count += 1;
  return count;
}

export interface AlumniFilterOptionSet {
  batches: string[];
  passingYears: string[];
  departments: Array<{ code: string; name: string }>;
  companies: string[];
  designations: string[];
  industries: string[];
  cities: string[];
  countries: string[];
  skills: string[];
}

export function extractAlumniFilterOptions(
  users: UserProfile[],
  departmentsList: DepartmentItem[],
  viewerRole: UserRole,
  viewerId: string
): AlumniFilterOptionSet {
  const uniqueAlumni = deduplicateUsersByAlumniId(users).filter(
    (u) => u.role === 'alumni' && canViewerSeeDirectoryProfile(u, viewerRole, viewerId)
  );

  const batchLabelSet = new Set<string>();
  const passingYearSet = new Set<string>();
  const deptNameSet = new Set<string>();
  const companySet = new Set<string>();
  const designationSet = new Set<string>();
  const industrySet = new Set<string>();
  const citySet = new Set<string>();
  const countrySet = new Set<string>();
  const skillSet = new Set<string>();

  for (const alum of uniqueAlumni) {
    const batchLabel = getUserBatchLabel(alum);
    if (batchLabel) batchLabelSet.add(batchLabel);
    if (alum.batchYear) passingYearSet.add(String(alum.batchYear));

    const dept = normalizeDepartment(alum.department);
    if (dept) deptNameSet.add(dept);

    const visible = getVisibleFieldsForViewer(alum, viewerRole, viewerId);
    if (visible.company) companySet.add(visible.company);
    if (visible.designation) designationSet.add(visible.designation);
    if (visible.industry) industrySet.add(visible.industry);
    if (visible.city) citySet.add(visible.city);
    if (visible.country) countrySet.add(visible.country);

    if (Array.isArray(alum.skills)) {
      for (const s of alum.skills) {
        const clean = safeStr(s);
        if (clean) skillSet.add(clean);
      }
    }
  }

  for (const d of departmentsList) {
    const canonical = normalizeDepartment(d.name || d.code);
    if (canonical) deptNameSet.add(canonical);
  }

  const departments = Array.from(deptNameSet)
    .map((name) => ({
      code: getDepartmentCode(name),
      name,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    batches: Array.from(batchLabelSet).sort((a, b) => b.localeCompare(a)),
    passingYears: Array.from(passingYearSet).sort((a, b) => Number(b) - Number(a)),
    departments,
    companies: Array.from(companySet).sort((a, b) => a.localeCompare(b)),
    designations: Array.from(designationSet).sort((a, b) => a.localeCompare(b)),
    industries: Array.from(industrySet).sort((a, b) => a.localeCompare(b)),
    cities: Array.from(citySet).sort((a, b) => a.localeCompare(b)),
    countries: Array.from(countrySet).sort((a, b) => a.localeCompare(b)),
    skills: Array.from(skillSet).sort((a, b) => a.localeCompare(b)),
  };
}

export function matchesUserKeyword(
  user: UserProfile,
  rawKeyword: string,
  deptNameMap: Map<string, string>,
  viewerRole: UserRole,
  viewerId: string
): boolean {
  const q = safeStr(rawKeyword).toLowerCase();
  if (!q) return true;

  const visible = getVisibleFieldsForViewer(user, viewerRole, viewerId);
  const rawDept = safeStr(user.department);
  const canonicalDept = normalizeDepartment(rawDept);
  const deptCode = getDepartmentCode(rawDept);
  const deptMapped = deptNameMap.get(rawDept.toLowerCase()) || '';
  const skillsText = Array.isArray(user.skills) ? user.skills.map(safeStr).join(' ') : '';

  const searchableText = [
    safeStr(user.fullName),
    safeStr(user.alumniId),
    safeStr(user.id),
    visible.company,
    visible.designation,
    rawDept,
    canonicalDept,
    deptCode,
    deptMapped,
    skillsText,
    visible.city,
    visible.country,
    visible.city && visible.country ? `${visible.city}, ${visible.country}` : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return searchableText.includes(q);
}

export function sortAlumniProfiles(
  list: UserProfile[],
  sortBy: AlumniSortOption,
  viewerRole: UserRole,
  viewerId: string
): UserProfile[] {
  if (!Array.isArray(list) || sortBy === 'featured') return Array.isArray(list) ? list : [];

  const copy = [...list];
  copy.sort((a, b) => {
    if (sortBy === 'nameAsc') {
      return safeStr(a.fullName).localeCompare(safeStr(b.fullName), undefined, {
        sensitivity: 'base',
      });
    }
    if (sortBy === 'nameDesc') {
      return safeStr(b.fullName).localeCompare(safeStr(a.fullName), undefined, {
        sensitivity: 'base',
      });
    }
    if (sortBy === 'yearDesc') {
      const diff = (Number(b.batchYear) || 0) - (Number(a.batchYear) || 0);
      return diff !== 0
        ? diff
        : safeStr(a.fullName).localeCompare(safeStr(b.fullName), undefined, {
            sensitivity: 'base',
          });
    }
    if (sortBy === 'yearAsc') {
      const diff = (Number(a.batchYear) || 0) - (Number(b.batchYear) || 0);
      return diff !== 0
        ? diff
        : safeStr(a.fullName).localeCompare(safeStr(b.fullName), undefined, {
            sensitivity: 'base',
          });
    }
    if (sortBy === 'companyAsc') {
      const compA = getVisibleFieldsForViewer(a, viewerRole, viewerId).company;
      const compB = getVisibleFieldsForViewer(b, viewerRole, viewerId).company;
      if (!compA && !compB) {
        return safeStr(a.fullName).localeCompare(safeStr(b.fullName), undefined, {
          sensitivity: 'base',
        });
      }
      if (!compA) return 1;
      if (!compB) return -1;
      const cmp = compA.localeCompare(compB, undefined, { sensitivity: 'base' });
      return cmp !== 0
        ? cmp
        : safeStr(a.fullName).localeCompare(safeStr(b.fullName), undefined, {
            sensitivity: 'base',
          });
    }
    if (sortBy === 'designationAsc') {
      const roleA = getVisibleFieldsForViewer(a, viewerRole, viewerId).designation;
      const roleB = getVisibleFieldsForViewer(b, viewerRole, viewerId).designation;
      if (!roleA && !roleB) {
        return safeStr(a.fullName).localeCompare(safeStr(b.fullName), undefined, {
          sensitivity: 'base',
        });
      }
      if (!roleA) return 1;
      if (!roleB) return -1;
      const cmp = roleA.localeCompare(roleB, undefined, { sensitivity: 'base' });
      return cmp !== 0
        ? cmp
        : safeStr(a.fullName).localeCompare(safeStr(b.fullName), undefined, {
            sensitivity: 'base',
          });
    }
    return 0;
  });

  return copy;
}

export function filterAndSortDirectoryPeople(
  users: UserProfile[],
  rawCriteria: AlumniFilterCriteria,
  category: 'all' | 'alumni' | 'students' | 'faculty',
  departmentsList: DepartmentItem[],
  viewerRole: UserRole,
  viewerId: string
): UserProfile[] {
  if (!Array.isArray(users)) return [];
  const criteria: AlumniFilterCriteria = {
    ...DEFAULT_ALUMNI_FILTER_CRITERIA,
    ...(rawCriteria || {}),
    batches: Array.isArray(rawCriteria?.batches) ? rawCriteria.batches : [],
    passingYears: Array.isArray(rawCriteria?.passingYears) ? rawCriteria.passingYears : [],
    departments: Array.isArray(rawCriteria?.departments) ? rawCriteria.departments : [],
    companies: Array.isArray(rawCriteria?.companies) ? rawCriteria.companies : [],
    designations: Array.isArray(rawCriteria?.designations) ? rawCriteria.designations : [],
    industries: Array.isArray(rawCriteria?.industries) ? rawCriteria.industries : [],
    cities: Array.isArray(rawCriteria?.cities) ? rawCriteria.cities : [],
    countries: Array.isArray(rawCriteria?.countries) ? rawCriteria.countries : [],
    skills: Array.isArray(rawCriteria?.skills) ? rawCriteria.skills : [],
    mode: rawCriteria?.mode === 'OR' ? 'OR' : 'AND',
  };

  const deptNameMap = new Map<string, string>();
  if (Array.isArray(departmentsList)) {
    for (const d of departmentsList) {
      if (d?.code && d?.name) {
        deptNameMap.set(d.code.toLowerCase(), d.name);
      }
    }
  }

  const deduped = deduplicateUsersByAlumniId(users);
  const alumniFilterActive = hasActiveAlumniFilters(criteria);

  const selectedBatches = new Set(
    criteria.batches.map((b) => safeStr(b).toLowerCase()).filter(Boolean)
  );
  const selectedPassingYears = new Set(
    criteria.passingYears.map((y) => safeStr(y).toLowerCase()).filter(Boolean)
  );
  const selectedDeptsCanonical = new Set(
    criteria.departments.map((d) => normalizeDepartment(d).toLowerCase()).filter(Boolean)
  );
  const selectedCompanies = new Set(
    criteria.companies.map((c) => safeStr(c).toLowerCase()).filter(Boolean)
  );
  const selectedDesignations = new Set(
    criteria.designations.map((d) => safeStr(d).toLowerCase()).filter(Boolean)
  );
  const selectedIndustries = new Set(
    criteria.industries.map((i) => safeStr(i).toLowerCase()).filter(Boolean)
  );
  const selectedCities = new Set(
    criteria.cities.map((c) => safeStr(c).toLowerCase()).filter(Boolean)
  );
  const selectedCountries = new Set(
    criteria.countries.map((c) => safeStr(c).toLowerCase()).filter(Boolean)
  );
  const selectedSkills = criteria.skills.map((s) => safeStr(s).toLowerCase()).filter(Boolean);

  const filtered = deduped.filter((user) => {
    if (!canViewerSeeDirectoryProfile(user, viewerRole, viewerId)) return false;

    if (category === 'alumni' && user.role !== 'alumni') return false;
    if (category === 'students' && user.role !== 'student') return false;
    if (category === 'faculty' && user.role !== 'faculty') return false;
    // When alumni filter controls are active on the default 'all' tab, scope to Alumni records
    if (category === 'all' && alumniFilterActive && user.role !== 'alumni') return false;

    if (!matchesUserKeyword(user, criteria.keyword, deptNameMap, viewerRole, viewerId)) {
      return false;
    }

    if (!alumniFilterActive) return true;

    const visible = getVisibleFieldsForViewer(user, viewerRole, viewerId);
    const userDeptCanonical = normalizeDepartment(user.department).toLowerCase();
    const userBatchLabel = getUserBatchLabel(user).toLowerCase();
    const userPassingYear = user.batchYear ? String(user.batchYear).toLowerCase() : '';
    const userSkills = Array.isArray(user.skills)
      ? user.skills.map((s) => safeStr(s).toLowerCase()).filter(Boolean)
      : [];

    const predicates: boolean[] = [];

    if (selectedBatches.size > 0) {
      predicates.push(Boolean(userBatchLabel && selectedBatches.has(userBatchLabel)));
    }

    if (selectedPassingYears.size > 0) {
      predicates.push(Boolean(userPassingYear && selectedPassingYears.has(userPassingYear)));
    }

    if (selectedDeptsCanonical.size > 0) {
      predicates.push(Boolean(userDeptCanonical && selectedDeptsCanonical.has(userDeptCanonical)));
    }

    if (selectedCompanies.size > 0) {
      const compLower = visible.company.toLowerCase();
      predicates.push(Boolean(compLower && selectedCompanies.has(compLower)));
    }

    if (selectedDesignations.size > 0) {
      const roleLower = visible.designation.toLowerCase();
      predicates.push(Boolean(roleLower && selectedDesignations.has(roleLower)));
    }

    if (selectedIndustries.size > 0) {
      const indLower = visible.industry.toLowerCase();
      predicates.push(Boolean(indLower && selectedIndustries.has(indLower)));
    }

    if (selectedCities.size > 0) {
      const cityLower = visible.city.toLowerCase();
      predicates.push(Boolean(cityLower && selectedCities.has(cityLower)));
    }

    if (selectedCountries.size > 0) {
      const countryLower = visible.country.toLowerCase();
      predicates.push(Boolean(countryLower && selectedCountries.has(countryLower)));
    }

    if (selectedSkills.length > 0) {
      const skillMatch =
        criteria.mode === 'AND'
          ? selectedSkills.every((target) => userSkills.some((us) => us === target))
          : selectedSkills.some((target) => userSkills.some((us) => us === target));
      predicates.push(skillMatch);
    }

    if (criteria.higherStudies !== 'All') {
      const normalized = getNormalizedHigherStudiesStatus(user);
      predicates.push(normalized === criteria.higherStudies);
    }

    if (criteria.entrepreneur !== 'All') {
      const normalized = getNormalizedEntrepreneurStatus(user);
      predicates.push(normalized === criteria.entrepreneur);
    }

    if (criteria.mentorship !== 'All') {
      const normalized = getNormalizedMentorshipStatus(user);
      predicates.push(normalized === criteria.mentorship);
    }

    if (predicates.length === 0) return true;
    return criteria.mode === 'AND' ? predicates.every(Boolean) : predicates.some(Boolean);
  });

  return sortAlumniProfiles(filtered, criteria.sortBy, viewerRole, viewerId);
}
