export type UserRole = 'student' | 'alumni' | 'faculty' | 'admin';

export type VerificationStatus = 'verified' | 'pending' | 'rejected';

export type DomainTag =
  | 'AI & Machine Learning'
  | 'Software Development'
  | 'Data Science'
  | 'Cybersecurity'
  | 'Cloud Computing'
  | 'Business & Product'
  | 'Core Engineering'
  | 'Higher Studies';

export interface UserPrivacySettings {
  showOnMap: boolean;
  showCompany: boolean;
  allowDirectMessages: boolean;
  showMentorshipContactOnlyWhenApproved: boolean;
}

export interface CareerStep {
  role: string;
  company: string;
  period: string;
  location: string;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  fullName: string;
  initials: string;
  avatarTone: string;
  department: string;
  batchYear: number;
  degree: string;
  headline: string;
  bio: string;
  skills: string[];
  careerInterests: DomainTag[];
  verificationStatus: VerificationStatus;
  privacy: UserPrivacySettings;

  // Student-specific
  currentYear?: string;
  careerGoal?: string;
  desiredRoles?: string[];
  preferredIndustries?: string[];
  skillsToLearn?: string[];
  preferredLocations?: string[];

  // Alumni-specific & SOP metadata
  alumniId?: string;
  admissionYear?: number;
  batchLabel?: string;
  company?: string;
  jobRole?: string;
  industry?: string;
  experienceYears?: number;
  city?: string;
  country?: string;
  lat?: number;
  lng?: number;
  linkedinUrl?: string;
  portfolioUrl?: string;
  careerJourney?: CareerStep[];
  expertiseAreas?: string[];
  isMentor?: boolean;
  mentorshipDomainLabel?: string;
  mentorshipDomains?: DomainTag[];
  availableDays?: string[];
  availableSlots?: string[];
  mentorshipMode?: 'Online' | 'In-person' | 'Both';
  sessionsCompleted?: number;
  mentorRating?: number;
  projectInterests?: string[];
  higherStudiesStatus?: 'No' | 'None' | 'Pursuing' | 'Completed';
  higherStudiesDegree?: string;
  higherStudiesInstitution?: string;
  higherStudiesCountry?: string;
  higherStudiesDetails?: string;
  entrepreneurStatus?: 'Yes' | 'No' | 'Founder' | 'Co-Founder';
  startupName?: string;
  dataSharingConsent?: boolean;
  profileVisibility?: 'Visible to MSGI members' | 'Limited' | 'Public' | 'Community Only' | 'Private';
  demoEmail?: string;

  // Faculty & Mentor-sheet metadata
  designation?: string;
  researchAreas?: string[];
  officeHours?: string;
  mentorType?: 'Faculty Mentor' | 'Alumni Mentor';
  mentorAvailabilityLabel?: string;
}

export type FilterCombineMode = 'AND' | 'OR';

export type AlumniSortOption =
  | 'featured'
  | 'nameAsc'
  | 'nameDesc'
  | 'yearDesc'
  | 'yearAsc'
  | 'companyAsc'
  | 'designationAsc';

export interface AlumniFilterCriteria {
  keyword: string;
  mode: FilterCombineMode;
  sortBy: AlumniSortOption;
  batches: string[];
  passingYears: string[];
  departments: string[];
  companies: string[];
  designations: string[];
  industries: string[];
  cities: string[];
  countries: string[];
  skills: string[];
  higherStudies: 'All' | 'Completed' | 'Pursuing' | 'No';
  entrepreneur: 'All' | 'Yes' | 'No';
  mentorship: 'All' | 'Yes' | 'No';
}

export interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  hodName: string;
  establishedYear: number;
  studentCount: number;
  alumniCount: number;
}

export interface BatchItem {
  year: number;
  label: string;
  alumniCount: number;
  coordinator: string;
}

export interface Connection {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'rejected';
  note?: string;
  createdAt: string;
}

export type OpportunityType =
  | 'Internship'
  | 'Full-time'
  | 'Part-time'
  | 'Referral'
  | 'Research'
  | 'Freelance';

export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';

export type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

export interface Opportunity {
  id: string;
  title: string;
  company: string;
  companyTag: string;
  postedById: string;
  type: OpportunityType;
  domain: DomainTag;
  location: string;
  workMode: WorkMode;
  requiredSkills: string[];
  eligibility: string;
  experience: string;
  compensation: string;
  deadline: string;
  description: string;
  applyUrl: string;
  postedAt: string;
  moderated: boolean;
}

export interface OpportunityApplication {
  id: string;
  opportunityId: string;
  applicantId: string;
  status: ApplicationStatus;
  appliedAt: string;
  coverNote: string;
}

export type ProjectCategory =
  | 'Artificial Intelligence'
  | 'Machine Learning'
  | 'Web Development'
  | 'Mobile Application Development'
  | 'Cloud'
  | 'Cybersecurity'
  | 'IoT'
  | 'Research'
  | 'Startup Projects';

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface Project {
  id: string;
  title: string;
  ownerId: string;
  category: ProjectCategory;
  problemStatement: string;
  description: string;
  technicalRequirements: string[];
  requiredSkills: string[];
  teamSize: number;
  duration: string;
  expectedOutcome: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  openPositions: string[];
  teamMemberIds: string[];
  status: 'Recruiting' | 'In Progress' | 'Completed';
  milestones: ProjectMilestone[];
  createdAt: string;
  moderated: boolean;
}

export interface ProjectApplication {
  id: string;
  projectId: string;
  applicantId: string;
  roleApplied: string;
  skills: string[];
  message: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAt: string;
}

export type MentorshipStatus =
  | 'Pending'
  | 'Approved'
  | 'Rescheduled'
  | 'Rejected'
  | 'Completed';

export interface MentorshipRequest {
  id: string;
  mentorId: string;
  menteeId: string;
  topic: string;
  reason: string;
  preferredDay: string;
  preferredTime: string;
  mode: 'Online' | 'In-person';
  status: MentorshipStatus;
  meetingLink?: string;
  rescheduleNote?: string;
  feedback?: {
    rating: number;
    comment: string;
    submittedAt: string;
  };
  createdAt: string;
}

export type QuestionCategory =
  | 'Placement'
  | 'Career Guidance'
  | 'Programming'
  | 'Interview Preparation'
  | 'Higher Studies'
  | 'Abroad Opportunities'
  | 'Resume'
  | 'Internship'
  | 'Industry Experience'
  | 'Entrepreneurship';

export interface Answer {
  id: string;
  questionId: string;
  authorId: string;
  body: string;
  helpfulVotes: number;
  upvotedByIds: string[];
  isMarkedHelpful: boolean;
  createdAt: string;
}

export interface Question {
  id: string;
  title: string;
  description: string;
  category: QuestionCategory;
  authorId: string;
  askedByRole?: string;
  isAnonymous: boolean;
  createdAt: string;
  followerIds: string[];
  answers: Answer[];
}

export type MemoryCategory =
  | 'Cultural Events'
  | 'Technical Events'
  | 'Graduation'
  | 'Reunions'
  | 'Sports Day'
  | 'Hostel & Campus';

export interface MemoryComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface Memory {
  id: string;
  title: string;
  caption: string;
  imageUrl?: string;
  imagePalette: string;
  authorId: string;
  department: string;
  batchYear: number;
  category: MemoryCategory;
  dateLabel: string;
  likedByIds: string[];
  comments: MemoryComment[];
  isHighlight: boolean;
  moderationStatus: 'approved' | 'pending' | 'flagged';
}

export type EventCategory =
  | 'Alumni Reunions'
  | 'Department Reunions'
  | 'Batch Meetups'
  | 'Guest Lectures'
  | 'Webinars'
  | 'Networking Events'
  | 'Workshops'
  | 'College Celebrations';

export interface EventFeedback {
  id: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  departmentFilter: string;
  batchFilter: string;
  date: string;
  time: string;
  venue: string;
  isOnline: boolean;
  meetingLink?: string;
  organizerId: string;
  organizerName?: string;
  description: string;
  qrCodeToken: string;
  registeredIds: string[];
  interestedIds: string[];
  checkedInIds: string[];
  galleryImages: string[];
  feedback: EventFeedback[];
  isPast?: boolean;
}

export type NotificationType =
  | 'connection_request'
  | 'connection_accepted'
  | 'mentorship_request'
  | 'mentorship_approved'
  | 'mentorship_rescheduled'
  | 'opportunity_match'
  | 'project_match'
  | 'project_status'
  | 'event_reminder'
  | 'event_registered'
  | 'question_answered'
  | 'memory_activity'
  | 'announcement';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  targetNav?: {
    tab: MainTab;
    subView?: string;
    itemId?: string;
  };
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  authorId: string;
  audience: 'All' | 'Students' | 'Alumni' | 'Faculty';
  department: string;
  createdAt: string;
  pinned?: boolean;
}

export interface ReportedContent {
  id: string;
  targetType: 'memory' | 'question' | 'opportunity' | 'user';
  targetId: string;
  targetTitle: string;
  reason: string;
  reportedById: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface DirectMessage {
  id: string;
  fromId: string;
  toId: string;
  text: string;
  timestamp: string;
}

export type MessageReadStatus = 'sent' | 'delivered' | 'read';

export interface Conversation {
  id: string;
  participantIds: string[];
  createdAt: string;
  lastMessageAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  sentAt: string;
  readStatus: MessageReadStatus;
}

export type MainTab = 'home' | 'discover' | 'opportunities' | 'community' | 'messages' | 'profile';

export interface SmartMatchPreferences {
  careerGoal: string;
  desiredRoles: string[];
  preferredIndustries: string[];
  skillsToLearn: string[];
  preferredLocations: string[];
  interestedDomains: DomainTag[];
}

export interface AlumniMatchResult {
  alumni: UserProfile;
  score: number;
  explanation: string;
  matchedSkills: string[];
  matchedDomains: DomainTag[];
}
