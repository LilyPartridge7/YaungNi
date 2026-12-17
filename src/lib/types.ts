export type Language = "en" | "my";

export type SkillId =
  | "skill-customer-reply"
  | "skill-product-caption"
  | "skill-order-recording"
  | "skill-sheet-basics";

export type DeviceType = "smartphone" | "laptop";

export interface UserProfile {
  name: string;
  nameMy: string;
  bio: string;
  bioMy: string;
  isDemoProfile: boolean;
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
}

export interface MicroTask {
  id: string;
  skillId: SkillId;
  dayRange: string;
  title: string;
  titleMy: string;
  durationMinutes: number;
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

export interface SkillPassportEntry {
  id: string;
  skillId: SkillId;
  taskTitle: string;
  taskTitleMy: string;
  mode: "independent_assessment";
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

export interface CommunityCreation {
  id: string;
  userId?: string;
  title: string;
  titleMy: string;
  creator: string;
  price: string;
  tag: string;
  caption?: string;
  emoji: string;
  isFromSupabase?: boolean;
}
