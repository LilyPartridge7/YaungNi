export type Language = "en" | "my";

export type FlagshipSkillId =
  | "skill-customer-reply"
  | "skill-product-caption"
  | "skill-order-recording"
  | "skill-sheet-basics";

export type SkillId =
  | FlagshipSkillId
  | "skill-menu-pricing"
  | "skill-preorder-policy"
  | "skill-product-photo-brief"
  | "skill-daily-cashbook"
  | "skill-weekly-profit"
  | "skill-safe-payments"
  | "skill-craft-story"
  | "skill-packaging-care"
  | "skill-custom-order-quote"
  | "skill-complaint-reply"
  | "skill-followup-message"
  | "skill-delivery-coordination"
  | "skill-invoice-receipt"
  | "skill-inventory-tracker"
  | "skill-meeting-notes"
  | "skill-video-hook"
  | "skill-live-checklist"
  | "skill-bundle-offer";

export type DeviceType = "smartphone" | "laptop";

export type AccountRole = "seeker" | "employer";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: AccountRole;
}

export interface UserProfile {
  name: string;
  nameMy: string;
  bio: string;
  bioMy: string;
  isDemoProfile: boolean;
  accountRole?: AccountRole;
  dailyTotalMinutes: number;
  uninterruptedBlockMinutes: number;
  device: DeviceType;
  interestTrack: string;
  completedSkillIds: SkillId[];
  paused: boolean;
}

export interface RubricCriterion {
  criterion: string;
  criterionMy: string;
  score: number;
  max: number;
  reason?: string;
}

export interface MicroTask {
  id: string;
  trackId: string;
  skillId: SkillId;
  dayRange: string;
  title: string;
  titleMy: string;
  durationMinutes: number;
  level: "Beginner" | "Practical";
  microLesson: string;
  microLessonMy: string;
  guidedPrompt: string;
  guidedPromptMy: string;
  assessmentPrompt: string;
  assessmentPromptMy: string;
  sampleSubmission: string;
  rubricTemplate: Array<{
    criterion: string;
    criterionMy: string;
    max: number;
  }>;
}

export interface SkillTrack {
  id: string;
  category:
    | "Online Shop"
    | "Food Business"
    | "Finance & Safety"
    | "Crafts"
    | "Customer Care"
    | "Digital Office"
    | "Content & Video";
  title: string;
  titleMy: string;
  subtitle: string;
  subtitleMy: string;
  durationLabel: string;
  durationLabelMy: string;
  sdgTag: string;
  isFlagship?: boolean;
  skillIds: SkillId[];
}

export interface SkillPassportEntry {
  id: string;
  skillId: SkillId;
  detectedSkillIds?: SkillId[];
  taskTitle: string;
  taskTitleMy: string;
  mode: "independent_assessment" | "ai_interview";
  isPreSeededDemo?: boolean;
  submittedSample: string;
  score: number;
  passed: boolean;
  rubric: RubricCriterion[];
  strengths: string[];
  improvementTip: string;
  evidenceLabel: string;
  assessedAt: string;
  source: "gemini" | "demo_fallback";
}

export type ScreeningDecision =
  | "rejected"
  | "review_required"
  | "screening_passed";

export interface SafetyCheckResult {
  decision: ScreeningDecision;
  deterministicViolations: string[];
  aiContextualFlags: string[];
  statusLabel: string;
  statusLabelMy: string;
  disclaimer: string;
  source: "gemini" | "demo_fallback";
}

export interface JobListing {
  id: string;
  title: string;
  titleMy: string;
  employer: string;
  employerType: "women_owned_sme" | "verified_sme";
  verificationLabel: string;
  screeningStatus: ScreeningDecision;
  screeningLabel: string;
  schedule: string;
  workType: "remote" | "part_time";
  deviceRequired: DeviceType;
  statedPay: string;
  duties: string;
  requiredSkillIds: SkillId[];
  isSampleListing: boolean;
}

export interface SubmittedApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  sharedSkillIds: SkillId[];
  coveragePercent: number;
  submittedAt: string;
  isSimulated: boolean;
}

export type ReactionType = "heart" | "bloom" | "spark";

export interface CommunityComment {
  id: string;
  author: string;
  authorMy?: string;
  text: string;
  textMy?: string;
  createdAt: string;
  createdAtMy?: string;
}

export interface CommunityCreation {
  id: string;
  userId?: string;
  title: string;
  titleMy: string;
  creator: string;
  creatorMy?: string;
  price: string;
  priceMy?: string;
  tag: string;
  caption?: string;
  captionMy?: string;
  imageUrl?: string;
  emoji: string;
  createdAt?: string;
  createdAtMy?: string;
  reactions?: Record<ReactionType, number>;
  comments?: CommunityComment[];
  isFromSupabase?: boolean;
}
