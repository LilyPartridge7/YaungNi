import { DEMO_MA_AYE_PROFILE, INITIAL_PASSPORT_ENTRIES } from "@/lib/catalog";
import {
  AccountRole,
  AuthUser,
  ReactionType,
  SkillPassportEntry,
  SubmittedApplication,
  UserProfile,
} from "@/lib/types";
import type { ScreeningLogEntry } from "@/components/JobsTab";

export const DEMO_USER_ID = "local-ma-aye";
const ACCT_KEY_PREFIX = "yn:acct:v1:";

export interface AccountDataSnapshot {
  profile: UserProfile;
  passport: SkillPassportEntry[];
  applications: SubmittedApplication[];
  savedJobIds: string[];
  savedPostIds: string[];
  userReactions: Record<string, ReactionType[]>;
  screeningLog: ScreeningLogEntry[];
  reportedJobIds: string[];
}

export function createDefaultAccountData(
  userId: string,
  authUser?: AuthUser | null
): AccountDataSnapshot {
  if (userId === DEMO_USER_ID || !authUser) {
    return {
      profile: { ...DEMO_MA_AYE_PROFILE, accountRole: "seeker" },
      passport: [...INITIAL_PASSPORT_ENTRIES],
      applications: [],
      savedJobIds: [],
      savedPostIds: [],
      userReactions: {},
      screeningLog: [],
      reportedJobIds: [],
    };
  }

  const role: AccountRole = authUser.role ?? "seeker";
  const displayName = authUser.displayName || authUser.email.split("@")[0] || "Member";

  return {
    profile: {
      name: displayName,
      nameMy: displayName,
      bio:
        role === "employer"
          ? "Women-owned SME employer posting zero-fee flexible remote micro-jobs."
          : "Learning practical 15-minute skills to build my Skill Passport.",
      bioMy:
        role === "employer"
          ? "ကြိုတင်ငွေမလို အိမ်မှလုပ်နိုင်သော SME အလုပ်များ ခေါ်ယူနေသည့် အလုပ်ရှင်။"
          : "တစ်နေ့ ၁၅ မိနစ် လက်တွေ့သင်ခန်းစာများဖြင့် Skill Passport တည်ဆောက်နေသူ။",
      isDemoProfile: false,
      accountRole: role,
      dailyTotalMinutes: 60,
      uninterruptedBlockMinutes: 15,
      device: "smartphone",
      interestTrack: "track-online-shop",
      completedSkillIds: [],
      paused: false,
    },
    passport: [],
    applications: [],
    savedJobIds: [],
    savedPostIds: [],
    userReactions: {},
    screeningLog: [],
    reportedJobIds: [],
  };
}

export function loadAccountData(
  userId: string,
  authUser?: AuthUser | null
): AccountDataSnapshot {
  const defaults = createDefaultAccountData(userId, authUser);
  if (typeof window === "undefined") return defaults;

  try {
    const raw = localStorage.getItem(`${ACCT_KEY_PREFIX}${userId}`);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AccountDataSnapshot>;
    return {
      profile: parsed.profile
        ? {
            ...defaults.profile,
            ...parsed.profile,
            accountRole:
              parsed.profile.accountRole ?? authUser?.role ?? defaults.profile.accountRole,
          }
        : defaults.profile,
      passport: Array.isArray(parsed.passport) ? parsed.passport : defaults.passport,
      applications: Array.isArray(parsed.applications)
        ? parsed.applications
        : defaults.applications,
      savedJobIds: Array.isArray(parsed.savedJobIds)
        ? parsed.savedJobIds
        : defaults.savedJobIds,
      savedPostIds: Array.isArray(parsed.savedPostIds)
        ? parsed.savedPostIds
        : defaults.savedPostIds,
      userReactions:
        parsed.userReactions && typeof parsed.userReactions === "object"
          ? parsed.userReactions
          : defaults.userReactions,
      screeningLog: Array.isArray(parsed.screeningLog)
        ? parsed.screeningLog
        : defaults.screeningLog,
      reportedJobIds: Array.isArray(parsed.reportedJobIds)
        ? parsed.reportedJobIds
        : defaults.reportedJobIds,
    };
  } catch {
    return defaults;
  }
}

export function saveAccountData(userId: string, data: AccountDataSnapshot) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${ACCT_KEY_PREFIX}${userId}`, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}
