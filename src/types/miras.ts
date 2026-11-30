export type NavTab =
  | 'journey'
  | 'challenges'
  | 'opportunities'
  | 'availability'
  | 'impact'
  | 'assistant'
  | 'skills'
  | 'community'
  | 'achievements';

export type TrackId = 'all' | 'tech' | 'education' | 'environment' | 'leadership';

export type ChallengeDifficulty = 'سهل' | 'متوسط' | 'تحدي قيادي';

export type MascotMood =
  | 'idle'
  | 'talking'
  | 'excited'
  | 'celebrating'
  | 'thinking'
  | 'encouraging'
  | 'streak'
  | 'gentle';

export type MascotDialogueCategory =
  | 'welcome'
  | 'start_challenge'
  | 'complete_challenge'
  | 'earn_xp'
  | 'streak'
  | 'unlock_badge'
  | 'level_up'
  | 'inactivity'
  | 'new_field'
  | 'skills_tip'
  | 'community_tip'
  | 'spontaneous';

export interface MirasLevel {
  level: number;
  title: string;
  subtitle: string;
  minXp: number;
  badgeColor: string;
  accentBg: string;
}

export interface ChallengeStep {
  id: string;
  label: string;
}

export interface Challenge {
  id: string;
  title: string;
  subtitle: string;
  track: Exclude<TrackId, 'all'>;
  trackLabel: string;
  emoji: string;
  difficulty: ChallengeDifficulty;
  xpReward: number;
  estimatedTime: string;
  skillsGained: string[];
  partnerOrg: string;
  steps: ChallengeStep[];
  isOutsideComfortZone?: boolean;
  isFeatured?: boolean;
}

export interface JourneyStage {
  id: string;
  order: number;
  phaseTitle: string;
  title: string;
  description: string;
  mascotTip: string;
  targetTab: NavTab;
  linkedChallengeId?: string;
  requiredXp: number;
  rewardText: string;
  accentHex: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  category: string;
  color: string;
  bgTint: string;
  xpBonus: number;
  conditionLabel: string;
}

export interface SkillNode {
  id: string;
  name: string;
  category: string;
  baseLevel: number;
  description: string;
  verifiedByCount: number;
}

export interface EvidenceRecord {
  id: string;
  title: string;
  organization: string;
  skillName: string;
  hours: number;
  dateLabel: string;
  impactSummary: string;
  verified: boolean;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: 'تدريب تعاوني' | 'منحة قيادية' | 'فرصة توظيف' | 'مبادرة دولية';
  requiredXp: number;
  requiredSkill: string;
  location: string;
  description: string;
  track?: Exclude<TrackId, 'all'>;
  mode?: WorkMode;
}

export interface CommunityMission {
  id: string;
  title: string;
  organization: string;
  description: string;
  currentParticipants: number;
  targetParticipants: number;
  xpReward: number;
  deadlineLabel: string;
  field: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  anonymousAlias: string;
  levelTitle: string;
  xp: number;
  streakDays: number;
  topSkill: string;
  isCurrentUser?: boolean;
  kudosCount: number;
}

export interface MascotBubbleMessage {
  id: string;
  text: string;
  category: MascotDialogueCategory;
  ctaLabel?: string;
  ctaTab?: NavTab;
}

export interface FloatingXpEvent {
  id: string;
  amount: number;
  label: string;
}

export interface CelebrationPayload {
  id: string;
  type: 'challenge' | 'badge' | 'levelup' | 'streak';
  title: string;
  subtitle: string;
  xpAwarded: number;
  badge?: Badge;
  level?: MirasLevel;
}

// --- Volunteer Availability ("أنا جاهز / أنا جاهزة") ---
export type VolunteeringPreference = 'skills' | 'events' | 'community' | 'remote' | 'onsite';
export type WorkMode = 'onsite' | 'remote' | 'hybrid';

export interface VolunteerAvailability {
  isActive: boolean;
  readinessLabel: 'أنا جاهز' | 'أنا جاهزة';
  startDate: string;
  endDate: string;
  preferences: VolunteeringPreference[];
  preferredTracks: Exclude<TrackId, 'all'>[];
  mode: WorkMode;
  skills: string[];
  hoursPerWeek: number;
  availableDays: string[];
  city: string;
  updatedAt: string;
}

export interface AnonymizedAvailableVolunteer {
  id: string;
  alias: string;
  readinessLabel: 'أنا جاهز' | 'أنا جاهزة';
  city: string;
  mode: WorkMode;
  startDate: string;
  endDate: string;
  skills: string[];
  preferredTracks: Exclude<TrackId, 'all'>[];
  preferences: VolunteeringPreference[];
  hoursPerWeek: number;
  verifiedHours: number;
  levelTitle: string;
  isCurrentUser?: boolean;
}

export interface OrganizationNeed {
  id: string;
  title: string;
  organization: string;
  track: Exclude<TrackId, 'all'>;
  trackLabel: string;
  category: string;
  mode: WorkMode;
  location: string;
  startDate: string;
  endDate: string;
  requiredSkills: string[];
  preferenceTags: VolunteeringPreference[];
  volunteersNeeded: number;
  beneficiariesTarget: number;
  estimatedHoursPerVolunteer: number;
  xpReward: number;
  description: string;
}

export interface MatchResult {
  need: OrganizationNeed;
  score: number;
  matchedSkills: string[];
  reasons: string[];
}

// --- Impact Dashboard ---
export interface ImpactRecordItem {
  id: string;
  monthKey: string;
  monthLabel: string;
  category: string;
  track: Exclude<TrackId, 'all'>;
  organization: string;
  initiative: string;
  totalHours: number;
  skillBasedHours: number;
  completedNeeds: number;
  beneficiaries: number;
  activeVolunteers: number;
  skillsUsed: string[];
  matchedVolunteers: number;
  openSlots: number;
  economicValueSAR: number;
}

// --- MIRAS AI ---
export type AiRoleMode = 'volunteer' | 'organization';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  roleMode: AiRoleMode;
  isError?: boolean;
}
