import {
  Announcement,
  BatchItem,
  Connection,
  DepartmentItem,
  DirectMessage,
  DomainTag,
  EventCategory,
  EventItem,
  Memory,
  MemoryCategory,
  MentorshipRequest,
  NotificationItem,
  Opportunity,
  OpportunityApplication,
  OpportunityType,
  Project,
  ProjectApplication,
  ProjectCategory,
  Question,
  QuestionCategory,
  ReportedContent,
  UserProfile,
} from '../types';
import {
  SOP_ALUMNI_RAW,
  SOP_EVENTS_RAW,
  SOP_MEMORIES_RAW,
  SOP_MENTORS_RAW,
  SOP_OPPORTUNITIES_RAW,
  SOP_PROJECTS_RAW,
  SOP_QUESTIONS_RAW,
  SOP_STAFF_RAW,
} from './sopDataset';

export const CAMPUS_IMAGES = {
  hero: '/src/assets/images/msgi_campus_hero_1796028787094.jpg',
  convocation: '/src/assets/images/memory_convocation_1796028786641.jpg',
  hackathon: '/src/assets/images/memory_hackathon_1796028786993.jpg',
  cultural: '/src/assets/images/memory_cultural_fest_1796028788298.jpg',
  reunion: '/src/assets/images/memory_reunion_1796028789919.jpg',
};

const countDeptAlumni = (deptName: string) =>
  SOP_ALUMNI_RAW.filter((a) => a.department === deptName).length;

export const MSGI_DEPARTMENTS: DepartmentItem[] = [
  { id: 'dept-cse', code: 'CSE', name: 'Computer Science', hodName: 'Rohit Iyer', establishedYear: 2001, studentCount: 0, alumniCount: countDeptAlumni('Computer Science') },
  { id: 'dept-it', code: 'IT', name: 'Information Technology', hodName: 'Aditya Rajan', establishedYear: 2001, studentCount: 0, alumniCount: countDeptAlumni('Information Technology') },
  { id: 'dept-ece', code: 'ECE', name: 'Electronics & Communication', hodName: 'Lakshmi Rajan', establishedYear: 2001, studentCount: 0, alumniCount: countDeptAlumni('Electronics & Communication') },
  { id: 'dept-eee', code: 'EEE', name: 'Electrical & Electronics', hodName: 'Vikram Iyer', establishedYear: 2003, studentCount: 0, alumniCount: countDeptAlumni('Electrical & Electronics') },
  { id: 'dept-mech', code: 'MECH', name: 'Mechanical', hodName: 'Rohit S', establishedYear: 2002, studentCount: 0, alumniCount: countDeptAlumni('Mechanical') },
  { id: 'dept-aids', code: 'AI&DS', name: 'AI & Data Science', hodName: 'Ishwarya Rajan', establishedYear: 2020, studentCount: 0, alumniCount: countDeptAlumni('AI & Data Science') },
  { id: 'dept-civil', code: 'CIVIL', name: 'Civil', hodName: 'Sneha Nair', establishedYear: 2008, studentCount: 0, alumniCount: countDeptAlumni('Civil') },
];

export const MSGI_BATCHES: BatchItem[] = Array.from({ length: 16 }, (_, i) => {
  const year = 2010 + i;
  const batchAlumni = SOP_ALUMNI_RAW.filter((a) => a.passingYear === year);
  return {
    year,
    label: `${year - 4}-${year}`,
    alumniCount: batchAlumni.length,
    coordinator: batchAlumni[0]?.fullName || SOP_ALUMNI_RAW[i % SOP_ALUMNI_RAW.length].fullName,
  };
});

export const ALL_DOMAINS: DomainTag[] = [
  'AI & Machine Learning',
  'Software Development',
  'Data Science',
  'Cybersecurity',
  'Cloud Computing',
  'Business & Product',
  'Core Engineering',
  'Higher Studies',
];

export const ALL_SKILLS = [
  'Python',
  'React',
  'JavaScript',
  'Java',
  'Spring Boot',
  'Machine Learning',
  'Deep Learning',
  'PyTorch',
  'AWS',
  'Azure',
  'Kubernetes',
  'Docker',
  'SQL',
  'Node.js',
  'Cybersecurity',
  'Power BI',
  'Data Analytics',
  'TensorFlow',
  'C++',
  'Git',
  'Linux',
  'HTML',
  'CSS',
  'Networking',
  'Figma',
];

const AVATAR_TONES = [
  'bg-[#0B1F3A] text-white',
  'bg-[#0D9488] text-white',
  'bg-[#1E3A5F] text-white',
  'bg-[#1D4ED8] text-white',
  'bg-[#334155] text-white',
  'bg-[#0F766E] text-white',
  'bg-[#312E81] text-white',
  'bg-[#9A3412] text-white',
];

function getInitials(name: string): string {
  const parts = name.replace(/^(Dr\.|Prof\.)\s+/i, '').trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Delhi: { lat: 28.6139, lng: 77.209 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  'San Francisco': { lat: 37.7749, lng: -122.4194 },
  Toronto: { lat: 43.6532, lng: -79.3832 },
  London: { lat: 51.5074, lng: -0.1278 },
  Singapore: { lat: 1.3521, lng: 103.8198 },
  Dubai: { lat: 25.2048, lng: 55.2708 },
};

function mapInterestToDomain(tag: string): DomainTag {
  const t = tag.toLowerCase();
  if (t.includes('ai') || t.includes('ml')) return 'AI & Machine Learning';
  if (t.includes('data')) return 'Data Science';
  if (t.includes('cyber')) return 'Cybersecurity';
  if (t.includes('cloud')) return 'Cloud Computing';
  if (t.includes('higher')) return 'Higher Studies';
  if (t.includes('product') || t.includes('entrepreneur') || t.includes('ui/ux')) return 'Business & Product';
  if (t.includes('software')) return 'Software Development';
  return 'Core Engineering';
}

function mapInterestsToDomains(tags: string[]): DomainTag[] {
  const mapped = Array.from(new Set(tags.map(mapInterestToDomain)));
  return mapped.length > 0 ? mapped : ['Software Development'];
}

// 150 Alumni Records mapped directly from SOP Dataset (AL001..AL150)
const FEATURED_ALUMNI: UserProfile[] = SOP_ALUMNI_RAW.map((row, idx) => {
  const coords = CITY_COORDS[row.workCity];
  const isMentor = row.mentorshipAvailable === 'Yes';
  const hasConsent = row.dataSharingConsent === 'Yes';
  const isVisibleMember = row.profileVisibility === 'Visible to MSGI members';
  const domainTags = mapInterestsToDomains(row.careerInterests);
  const mentorDomains = row.mentorshipDomain
    ? [mapInterestToDomain(row.mentorshipDomain), ...domainTags].slice(0, 2)
    : domainTags;

  return {
    id: row.alumniId,
    alumniId: row.alumniId,
    admissionYear: row.admissionYear,
    batchLabel: row.batch,
    role: 'alumni',
    fullName: row.fullName,
    initials: getInitials(row.fullName),
    avatarTone: AVATAR_TONES[idx % AVATAR_TONES.length],
    department: row.department,
    batchYear: row.passingYear,
    degree: row.degree,
    headline: `${row.currentDesignation} at ${row.company}`,
    bio: `Demo MSGI ${row.department} alumnus (${row.batch}). ${row.currentDesignation} at ${row.company} (${row.industryDomain}) in ${row.workCity}, ${row.workCountry}.`,
    skills: row.skills,
    careerInterests: domainTags,
    verificationStatus: row.verificationStatus === 'Verified' ? 'verified' : 'pending',
    dataSharingConsent: hasConsent,
    profileVisibility: row.profileVisibility,
    higherStudiesStatus: row.higherStudiesStatus,
    higherStudiesDegree: row.higherStudiesDegree,
    higherStudiesInstitution: row.higherStudiesInstitution,
    higherStudiesCountry: row.higherStudiesCountry,
    higherStudiesDetails:
      row.higherStudiesStatus !== 'No' && row.higherStudiesDegree
        ? `${row.higherStudiesDegree} · ${row.higherStudiesInstitution || ''} (${row.higherStudiesCountry || ''})`
        : undefined,
    entrepreneurStatus: row.entrepreneurStatus,
    startupName: row.startupName,
    demoEmail: row.demoEmail,
    privacy: {
      showOnMap: hasConsent && isVisibleMember,
      showCompany: true,
      allowDirectMessages: hasConsent,
      showMentorshipContactOnlyWhenApproved: true,
    },
    company: row.company,
    jobRole: row.currentDesignation,
    industry: row.industryDomain,
    experienceYears: Math.max(1, 2026 - row.passingYear),
    city: row.workCity,
    country: row.workCountry,
    lat: coords?.lat,
    lng: coords?.lng,
    careerJourney: [
      {
        role: row.currentDesignation,
        company: row.company,
        period: `${Math.min(2025, row.passingYear)} – Present`,
        location: `${row.workCity}, ${row.workCountry}`,
      },
    ],
    expertiseAreas: row.careerInterests,
    isMentor,
    mentorshipDomainLabel: row.mentorshipDomain,
    mentorshipDomains: isMentor ? mentorDomains : [],
    availableDays: isMentor ? ['Wed', 'Sat', 'Sun'] : [],
    availableSlots: isMentor ? ['10:00 AM IST', '06:30 PM IST', '08:00 PM IST'] : [],
    mentorshipMode: idx % 3 === 0 ? 'Both' : 'Online',
    sessionsCompleted: isMentor ? 6 + (idx % 18) : 0,
    mentorRating: isMentor ? Number((4.6 + (idx % 4) * 0.1).toFixed(1)) : undefined,
    projectInterests: row.careerInterests,
  };
});

// Generic non-person Student role account (workbook does not include a Students table)
export const STUDENT_DEMO_USER: UserProfile = {
  id: 'student-demo',
  role: 'student',
  fullName: 'MSGI Student',
  initials: 'MS',
  avatarTone: 'bg-[#1E3A5F] text-white',
  department: 'Computer Science',
  batchYear: 2026,
  batchLabel: '2022-2026',
  degree: 'B.E.',
  currentYear: 'Final Year (IV)',
  headline: 'Computer Science Student · MSGI Community',
  bio: 'Student role account for exploring alumni profiles, mentorship, opportunities, and collaborative projects.',
  skills: ['Python', 'React', 'JavaScript', 'SQL', 'Machine Learning'],
  careerInterests: ['AI & Machine Learning', 'Software Development'],
  verificationStatus: 'verified',
  dataSharingConsent: true,
  profileVisibility: 'Visible to MSGI members',
  privacy: {
    showOnMap: false,
    showCompany: false,
    allowDirectMessages: true,
    showMentorshipContactOnlyWhenApproved: true,
  },
  careerGoal: 'Build skills in AI & Software Engineering with guidance from MSGI alumni',
  desiredRoles: ['AI Engineer', 'Software Engineer', 'Data Scientist'],
  preferredIndustries: ['Information Technology', 'Product Development', 'Cloud Computing'],
  skillsToLearn: ['Python', 'Deep Learning', 'Kubernetes', 'Docker', 'AWS'],
  preferredLocations: ['Bengaluru', 'Chennai', 'San Francisco'],
};

// 30 Staff / Faculty Profiles mapped directly from SOP Dataset (ST001..ST030)
const FEATURED_FACULTY: UserProfile[] = SOP_STAFF_RAW.map((row, idx) => ({
  id: row.staffId,
  alumniId: row.staffId,
  role: 'faculty',
  fullName: row.fullName,
  initials: getInitials(row.fullName),
  avatarTone: AVATAR_TONES[(idx + 4) % AVATAR_TONES.length],
  department: row.department,
  batchYear: 2010 + (idx % 8),
  degree: 'Ph.D.',
  designation: `${row.designation} — ${row.department}`,
  headline: `${row.designation}, ${row.department}`,
  bio: `Faculty member at ${row.officeLocation} specializing in ${row.specialization.join(', ')}.`,
  skills: row.specialization,
  careerInterests: mapInterestsToDomains(row.specialization),
  researchAreas: row.specialization,
  officeHours: 'Mon & Thu · 2:00 PM – 4:30 PM IST',
  verificationStatus: 'verified',
  dataSharingConsent: true,
  profileVisibility: 'Visible to MSGI members',
  demoEmail: row.demoEmail,
  isMentor: row.availableForGuidance === 'Yes',
  mentorshipDomains: ['Higher Studies', 'Core Engineering'],
  availableDays: row.availableForGuidance === 'Yes' ? ['Mon', 'Thu'] : [],
  availableSlots: row.availableForGuidance === 'Yes' ? ['02:30 PM IST', '04:00 PM IST'] : [],
  mentorshipMode: 'Both',
  sessionsCompleted: 20 + idx * 2,
  mentorRating: 4.9,
  city: 'Chennai',
  country: 'India',
  privacy: {
    showOnMap: false,
    showCompany: true,
    allowDirectMessages: true,
    showMentorshipContactOnlyWhenApproved: true,
  },
}));

// 30 Mentors mapped directly from SOP Dataset Mentors Sheet (ME001..ME030)
export const INITIAL_MENTORS: UserProfile[] = SOP_MENTORS_RAW.map((row, idx) => ({
  id: row.mentorId,
  alumniId: row.mentorId,
  role: row.mentorType === 'Faculty Mentor' ? 'faculty' : 'alumni',
  mentorType: row.mentorType,
  mentorAvailabilityLabel: row.availability,
  fullName: row.mentorName,
  initials: getInitials(row.mentorName),
  avatarTone: AVATAR_TONES[(idx + 1) % AVATAR_TONES.length],
  department: row.department,
  batchYear: Math.max(2006, 2025 - row.experienceYears),
  degree: row.mentorType,
  company: row.company,
  jobRole: row.currentDesignation,
  designation: row.currentDesignation,
  headline: `${row.currentDesignation} at ${row.company}`,
  bio: `${row.mentorType} (${row.mentorId}) in ${row.department} · ${row.currentDesignation} at ${row.company} (${row.experienceYears} yrs experience). Availability: ${row.availability} · Mode: ${row.preferredMode}.`,
  skills: row.expertise,
  expertiseAreas: row.expertise,
  careerInterests: mapInterestsToDomains(row.expertise),
  verificationStatus: 'verified',
  dataSharingConsent: true,
  profileVisibility: 'Visible to MSGI members',
  demoEmail: row.demoEmail,
  isMentor: true,
  mentorshipDomains: mapInterestsToDomains(row.expertise),
  availableDays: [row.availability],
  availableSlots: [row.availability],
  mentorshipMode: row.preferredMode === 'On campus' ? 'In-person' : row.preferredMode,
  experienceYears: row.experienceYears,
  privacy: {
    showOnMap: false,
    showCompany: true,
    allowDirectMessages: true,
    showMentorshipContactOnlyWhenApproved: true,
  },
}));

export const ADMIN_USER: UserProfile = {
  id: 'admin-1',
  role: 'admin',
  fullName: 'MSGI Administrator',
  initials: 'MA',
  avatarTone: 'bg-[#0B1F3A] text-white',
  department: 'Administration',
  batchYear: 2001,
  degree: 'Institutional Office',
  headline: 'MSGI Alumni Relations & Portal Administrator',
  bio: 'Official institutional administrator account overseeing MSGI One community verification, event approvals, career moderation, and alumni engagement analytics.',
  skills: ['Governance', 'Community Operations', 'Institutional Analytics'],
  careerInterests: ['Business & Product'],
  verificationStatus: 'verified',
  dataSharingConsent: true,
  profileVisibility: 'Visible to MSGI members',
  city: 'Chennai',
  country: 'India',
  privacy: {
    showOnMap: false,
    showCompany: true,
    allowDirectMessages: true,
    showMentorshipContactOnlyWhenApproved: true,
  },
};

export const INITIAL_USERS: UserProfile[] = [
  STUDENT_DEMO_USER,
  ...FEATURED_ALUMNI,
  ...FEATURED_FACULTY,
  ADMIN_USER,
];

function mapOpportunityType(t: string): OpportunityType {
  if (t === 'Full-time Job') return 'Full-time';
  if (t === 'Internship' || t === 'Part-time' || t === 'Referral' || t === 'Research' || t === 'Freelance') {
    return t;
  }
  return 'Full-time';
}

function mapOpportunityDomain(title: string, skills: string[]): DomainTag {
  const text = `${title} ${skills.join(' ')}`.toLowerCase();
  if (text.includes('cyber')) return 'Cybersecurity';
  if (text.includes('ai') || text.includes('ml') || text.includes('machine learning')) return 'AI & Machine Learning';
  if (text.includes('data')) return 'Data Science';
  if (text.includes('cloud') || text.includes('devops') || text.includes('kubernetes')) return 'Cloud Computing';
  if (text.includes('ui/ux')) return 'Business & Product';
  return 'Software Development';
}

// 40 Opportunities mapped from SOP Dataset (OP001..OP040)
export const INITIAL_OPPORTUNITIES: Opportunity[] = SOP_OPPORTUNITIES_RAW.map((row, idx) => ({
  id: row.opportunityId,
  title: `${row.title} (${row.status})`,
  company: row.company,
  companyTag: row.company.slice(0, 2).toUpperCase(),
  postedById: row.postedByAlumniId,
  type: mapOpportunityType(row.type),
  domain: mapOpportunityDomain(row.title, row.requiredSkills),
  location: row.location,
  workMode: row.workMode,
  requiredSkills: row.requiredSkills,
  eligibility: `${row.eligibleDepartments} · ${row.eligibility}`,
  experience: row.eligibility,
  compensation: row.type === 'Internship' ? 'Competitive Stipend' : 'Competitive Package',
  deadline: row.deadline,
  description: `Demo ${row.type} opportunity for ${row.designation} at ${row.company} (${row.status}). Eligible: ${row.eligibleDepartments}.`,
  applyUrl: row.demoApplicationLink,
  postedAt: `${(idx % 12) + 1} days ago`,
  moderated: true,
}));

function mapProjectCategory(domain: string): ProjectCategory {
  if (domain === 'AI/ML') return 'Artificial Intelligence';
  if (domain === 'Web Development') return 'Web Development';
  if (domain === 'Mobile App') return 'Mobile Application Development';
  if (domain === 'Cloud') return 'Cloud';
  if (domain === 'Cybersecurity') return 'Cybersecurity';
  return 'Research';
}

// 20 Collaborative Projects mapped from SOP Dataset (PR001..PR020)
export const INITIAL_PROJECTS: Project[] = SOP_PROJECTS_RAW.map((row, idx) => {
  const status: Project['status'] =
    row.status === 'Open' ? 'Recruiting' : row.status === 'Completed' ? 'Completed' : 'In Progress';
  return {
    id: row.projectId,
    title: row.title,
    ownerId: row.ownerAlumniId,
    category: mapProjectCategory(row.domain),
    problemStatement: row.summary,
    description: `${row.summary} (${row.domain} · ${row.duration} · Team of ${row.teamSize})`,
    technicalRequirements: [
      'Modular Git workflow with alumni code review',
      `Core stack: ${row.requiredSkills.join(', ')}`,
    ],
    requiredSkills: row.requiredSkills,
    teamSize: row.teamSize,
    duration: row.duration,
    expectedOutcome:
      status === 'Completed'
        ? 'Completed demo prototype ready for portfolio review.'
        : 'Working MVP for MSGI Project Showcase.',
    level: idx % 3 === 0 ? 'Beginner' : idx % 3 === 1 ? 'Intermediate' : 'Advanced',
    openPositions:
      status === 'Completed'
        ? []
        : Array.from({ length: row.openPositions }, (_, pIdx) => `Contributor Role ${pIdx + 1}`),
    teamMemberIds: [row.ownerAlumniId],
    status,
    milestones: [
      { id: `${row.projectId}-m1`, title: 'Scoping & Architecture', dueDate: 'Week 2', completed: true },
      { id: `${row.projectId}-m2`, title: 'Core Implementation', dueDate: 'Week 5', completed: status !== 'Recruiting' },
      { id: `${row.projectId}-m3`, title: 'Demo & Handover', dueDate: row.duration, completed: status === 'Completed' },
    ],
    createdAt: `${idx + 1} days ago`,
    moderated: true,
  };
});

function mapMemoryCategory(title: string): MemoryCategory {
  const t = title.toLowerCase();
  if (t.includes('cultural')) return 'Cultural Events';
  if (t.includes('graduation')) return 'Graduation';
  if (t.includes('reunion')) return 'Reunions';
  if (t.includes('sports')) return 'Sports Day';
  if (t.includes('project')) return 'Technical Events';
  return 'Hostel & Campus';
}

export const MEMORY_LANE_UPLOADED_IMAGES = [
  {
    label: 'Cultural Gathering',
    url: '/assets/aistudio/IMG_2fd8b658-ea62-40b3-a8b1-bda487d9a505_886b9f49.jpg',
  },
  {
    label: 'Campus Celebration',
    url: '/assets/aistudio/IMG_9307bf79-d234-4d9c-839a-9374eb37ce7e_69394c69.jpg',
  },
  {
    label: 'Seminar Session',
    url: '/assets/aistudio/IMG-20261201-WA0019_4aa45842.jpg',
  },
  {
    label: 'Club Inauguration',
    url: '/assets/aistudio/IMG_77a6e018-9c39-464a-8b45-e2337f65bf4c_f52152ce.jpg',
  },
  {
    label: 'Alumni Felicitation',
    url: '/assets/aistudio/IMG-20261201-WA0023_e8fc141d.jpg',
  },
  {
    label: 'Graduation Ceremony',
    url: '/assets/aistudio/IMG_c8924cb5-74b7-48fe-862c-62fe1748ab2d_adad2e13.jpg',
  },
] as const;

const MEMORY_IMAGE_BY_ID: Record<string, string> = {
  ML001: MEMORY_LANE_UPLOADED_IMAGES[0].url,
  ML003: MEMORY_LANE_UPLOADED_IMAGES[1].url,
  ML004: MEMORY_LANE_UPLOADED_IMAGES[2].url,
  ML006: MEMORY_LANE_UPLOADED_IMAGES[3].url,
  ML009: MEMORY_LANE_UPLOADED_IMAGES[4].url,
  ML020: MEMORY_LANE_UPLOADED_IMAGES[5].url,
};

// 20 Memory Lane Posts mapped from SOP Dataset (ML001..ML020)
export const INITIAL_MEMORIES: Memory[] = SOP_MEMORIES_RAW.map((row, idx) => {
  const endYear = Number(row.batch.split('-')[1]) || 2020;
  return {
    id: row.memoryId,
    title: row.title,
    caption: `${row.description} (Ref: ${row.demoMediaFilename})`,
    imageUrl: MEMORY_IMAGE_BY_ID[row.memoryId],
    imagePalette: [
      'from-[#0B1F3A] to-[#0D9488]',
      'from-[#1E3A5F] to-[#0284C7]',
      'from-[#0F766E] to-[#0B1F3A]',
    ][idx % 3],
    authorId: row.postedByAlumniId,
    department: row.department,
    batchYear: endYear,
    category: mapMemoryCategory(row.title),
    dateLabel: `Batch ${row.batch}`,
    likedByIds: ['AL001', 'AL009'].slice(0, 1 + (idx % 2)),
    comments: [],
    isHighlight: idx < 4,
    moderationStatus: row.moderationStatus === 'Approved' ? 'approved' : 'pending',
  };
});

function mapEventCategory(t: string): EventCategory {
  if (t === 'Guest Lecture') return 'Guest Lectures';
  if (t === 'Webinar') return 'Webinars';
  if (t === 'Workshop') return 'Workshops';
  if (t === 'Networking') return 'Networking Events';
  return 'Alumni Reunions';
}

// 20 Events mapped from SOP Dataset (EV001..EV020)
export const INITIAL_EVENTS: EventItem[] = SOP_EVENTS_RAW.map((row, idx) => {
  const isPast = row.status === 'Completed';
  return {
    id: row.eventId,
    title: row.eventName,
    category: mapEventCategory(row.type),
    departmentFilter: 'All Departments',
    batchFilter: row.audience,
    date: row.date,
    time: '10:00 AM – 01:00 PM IST',
    venue: row.venueDetails,
    isOnline: row.mode === 'Online',
    meetingLink: row.demoRegistrationLink,
    organizerId: 'admin-1',
    organizerName: row.organizer,
    description: `${row.type} · Audience: ${row.audience} · Mode: ${row.mode} · Status: ${row.status}. Organized by ${row.organizer}.`,
    qrCodeToken: `MSGI-${row.eventId}`,
    registeredIds: idx < 4 ? ['AL001', 'AL002'] : ['AL002'],
    interestedIds: ['AL003'],
    checkedInIds: isPast ? ['AL001'] : [],
    galleryImages: isPast ? [CAMPUS_IMAGES.cultural, CAMPUS_IMAGES.convocation] : [],
    feedback: [],
    isPast,
  };
});

function mapQuestionCategory(cat: string): QuestionCategory {
  if (cat === 'Placements') return 'Placement';
  if (cat === 'Internships') return 'Internship';
  if (
    cat === 'Career Guidance' ||
    cat === 'Higher Studies' ||
    cat === 'Programming' ||
    cat === 'Interview Preparation'
  ) {
    return cat;
  }
  return 'Career Guidance';
}

// 20 Ask an Alum Questions mapped from SOP Dataset (QA001..QA020)
export const INITIAL_QUESTIONS: Question[] = SOP_QUESTIONS_RAW.map((row, idx) => {
  const responder = SOP_ALUMNI_RAW.find((a) => a.alumniId === row.answeredByAlumniId);
  return {
    id: row.questionId,
    title: row.title,
    description: `${row.summary} (${row.category} · Status: ${row.status})`,
    category: mapQuestionCategory(row.category),
    authorId: 'student-demo',
    askedByRole: row.askedByRole,
    isAnonymous: false,
    createdAt: `${(idx % 10) + 1}d ago`,
    followerIds: idx < 5 ? ['student-demo'] : [],
    answers:
      row.status === 'Open'
        ? []
        : [
            {
              id: `ans-${row.questionId}`,
              questionId: row.questionId,
              authorId: row.answeredByAlumniId,
              body: `Answered by ${responder?.fullName || row.answeredByAlumniId} (${responder?.currentDesignation || 'Alumnus'}, ${responder?.company || 'MSGI Alumni'}) · Category: ${row.category} · Status: ${row.status}.`,
              helpfulVotes: row.helpfulCount,
              upvotedByIds: row.status === 'Answered' ? ['student-demo'] : [],
              isMarkedHelpful: row.status === 'Answered',
              createdAt: `${(idx % 5) + 1}d ago`,
            },
          ],
  };
});

export const INITIAL_CONNECTIONS: Connection[] = [
  { id: 'conn-1', fromUserId: 'student-demo', toUserId: 'AL001', status: 'accepted', note: 'Would love to connect regarding DevOps Engineer opportunities at Deloitte.', createdAt: '5 days ago' },
  { id: 'conn-2', fromUserId: 'AL009', toUserId: 'student-demo', status: 'accepted', note: 'Happy to share QA & software career guidance.', createdAt: '3 days ago' },
  { id: 'conn-3', fromUserId: 'AL012', toUserId: 'student-demo', status: 'pending', note: 'Open to discussing Cloud Computing & Network Engineering.', createdAt: '1 day ago' },
  { id: 'conn-4', fromUserId: 'AL002', toUserId: 'AL001', status: 'pending', note: 'Fellow MSGI alumnus connecting across AI & DevOps.', createdAt: '4 hours ago' },
];

export const INITIAL_OPPORTUNITY_APPLICATIONS: OpportunityApplication[] = [
  {
    id: 'oa-1',
    opportunityId: 'OP002',
    applicantId: 'student-demo',
    status: 'Interview',
    appliedAt: '5 days ago',
    coverNote: 'Cybersecurity, Spring Boot, and Power BI coursework and project portfolio.',
  },
  {
    id: 'oa-2',
    opportunityId: 'OP011',
    applicantId: 'student-demo',
    status: 'Applied',
    appliedAt: '2 days ago',
    coverNote: 'Linux, JavaScript, and Spring Boot coursework and project portfolio.',
  },
];

export const INITIAL_PROJECT_APPLICATIONS: ProjectApplication[] = [
  {
    id: 'pa-1',
    projectId: 'PR001',
    applicantId: 'student-demo',
    roleApplied: 'Contributor Role 1',
    skills: ['JavaScript', 'CSS', 'HTML'],
    message: 'Eager to contribute to Placement Tracker.',
    status: 'Pending',
    createdAt: '1 day ago',
  },
];

export const INITIAL_MENTORSHIP_REQUESTS: MentorshipRequest[] = [
  {
    id: 'mr-1',
    mentorId: 'ME001',
    menteeId: 'student-demo',
    topic: 'Network Engineering & Java Systems Guidance',
    reason: 'Seeking guidance from Aditya Rajan on Power BI, C++, React, and Java.',
    preferredDay: 'Weekends',
    preferredTime: 'Weekends',
    mode: 'Online',
    status: 'Approved',
    meetingLink: 'https://meet.msgione.edu/mentor-me001',
    createdAt: '3 days ago',
  },
  {
    id: 'mr-2',
    mentorId: 'ME003',
    menteeId: 'student-demo',
    topic: 'DevOps & Cybersecurity Career Roadmap',
    reason: 'Requesting guidance from Karthik Prasad (TCS) on Python, Cybersecurity, and React.',
    preferredDay: 'By appointment',
    preferredTime: 'By appointment',
    mode: 'In-person',
    status: 'Pending',
    createdAt: '1 day ago',
  },
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'MSGI Grand Homecoming & Alumni Meet 2027',
    body: 'All batches from 2006–2025 are invited to register for the upcoming MSGI Alumni Meet and Guest Lectures.',
    authorId: 'ST001',
    audience: 'All',
    department: 'All Departments',
    createdAt: '2 hours ago',
    pinned: true,
  },
  {
    id: 'ann-2',
    title: 'Placement Preparation & Career Guidance Webinars',
    body: 'Department coordinators and alumni mentors are hosting weekly placement and career guidance webinars.',
    authorId: 'ST003',
    audience: 'Students',
    department: 'Information Technology',
    createdAt: '1 day ago',
  },
  {
    id: 'ann-3',
    title: 'Call for Industry Capstone Projects',
    body: 'Alumni are invited to mentor student teams on AI/ML, Cybersecurity, and Web Development projects.',
    authorId: 'ST002',
    audience: 'Alumni',
    department: 'All Departments',
    createdAt: '3 days ago',
  },
];

export const INITIAL_REPORTED_CONTENT: ReportedContent[] = [
  {
    id: 'rep-1',
    targetType: 'memory',
    targetId: 'ML002',
    targetTitle: 'Graduation Day (2009-2013)',
    reason: 'Pending moderation review before featuring on Memory Lane.',
    reportedById: 'AL009',
    status: 'open',
    createdAt: '5 hours ago',
  },
  {
    id: 'rep-2',
    targetType: 'opportunity',
    targetId: 'OP002',
    targetTitle: 'Cybersecurity Internship — Google',
    reason: 'Verify deadline and eligibility details.',
    reportedById: 'student-demo',
    status: 'open',
    createdAt: '1 day ago',
  },
];

export const INITIAL_MESSAGES: DirectMessage[] = [
  {
    id: 'msg-1',
    fromId: 'AL001',
    toId: 'student-demo',
    text: 'Happy to review your Kubernetes and DevOps project repository.',
    timestamp: 'Yesterday, 6:15 PM',
  },
  {
    id: 'msg-2',
    fromId: 'student-demo',
    toId: 'AL001',
    text: 'Thank you! Sharing my architecture notes shortly.',
    timestamp: 'Yesterday, 6:22 PM',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'mentorship_approved',
    title: 'Mentorship Session Approved',
    body: 'Aditya Rajan (Google, ME001) approved your Weekends mentorship session.',
    timestamp: '25m ago',
    read: false,
    targetNav: { tab: 'profile', subView: 'mentors' },
  },
  {
    id: 'notif-2',
    type: 'opportunity_match',
    title: 'Open Opportunity: Cybersecurity Internship at Google',
    body: 'Matches your Cybersecurity, Spring Boot, and Power BI skills.',
    timestamp: '2h ago',
    read: false,
    targetNav: { tab: 'opportunities' },
  },
  {
    id: 'notif-3',
    type: 'connection_request',
    title: 'New Connection Request',
    body: 'Keerthana Menon (Network Engineer, Cognizant) wants to connect with you.',
    timestamp: '5h ago',
    read: false,
    targetNav: { tab: 'profile', subView: 'connections' },
  },
  {
    id: 'notif-4',
    type: 'question_answered',
    title: 'Alumni Answered Your Question',
    body: 'Alumni AL116 answered "Which skills are useful for a Java developer?"',
    timestamp: '1d ago',
    read: true,
    targetNav: { tab: 'community', subView: 'qa' },
  },
  {
    id: 'notif-5',
    type: 'event_reminder',
    title: 'Upcoming Event: Alumni Meet',
    body: 'MSGI Campus, Chennai · Registration Open.',
    timestamp: '2d ago',
    read: true,
    targetNav: { tab: 'community', subView: 'events' },
  },
  {
    id: 'notif-6',
    type: 'announcement',
    title: 'Institution Announcement',
    body: 'Rohit Iyer posted: MSGI Grand Homecoming & Alumni Meet 2027.',
    timestamp: '2d ago',
    read: false,
    targetNav: { tab: 'home' },
  },
];
