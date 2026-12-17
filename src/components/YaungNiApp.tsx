"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Briefcase,
  CakeSlice,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageCircle,
  Palette,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Sprout,
  Users,
} from "lucide-react";
import {
  CURATED_TASKS,
  DEMO_MA_AYE_PROFILE,
  FLAGSHIP_SKILL_IDS,
  INITIAL_JOBS,
  INITIAL_PASSPORT_ENTRIES,
  LATEST_CREATIONS,
  computeSkillMatch,
} from "@/lib/catalog";
import { getSupabaseClient } from "@/lib/supabase";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { postJson } from "@/lib/postJson";
import {
  DEMO_USER_ID,
  loadAccountData,
  saveAccountData,
} from "@/lib/accountStorage";
import {
  AccountRole,
  AuthUser,
  CommunityComment,
  CommunityCreation,
  JobListing,
  Language,
  MicroTask,
  ReactionType,
  SkillId,
  SkillPassportEntry,
  SubmittedApplication,
  UserProfile,
} from "@/lib/types";
import { NiNiAvatar, NiNiPose } from "./NiNiAvatar";
import { PracticeLabModal } from "./PracticeLabModal";
import { EmployerPostModal } from "./EmployerPostModal";
import { AuthModal } from "./AuthModal";
import { PostCreationModal } from "./PostCreationModal";
import { JobsTab, ScreeningLogEntry } from "./JobsTab";
import { ExploreTab } from "./ExploreTab";
import { CommunityTab } from "./CommunityTab";
import { ProfileSettingsModal } from "./ProfileSettingsModal";
import {
  FloatingNiNiAssistant,
  NiNiExternalTrigger,
} from "./FloatingNiNiAssistant";

const FlowerGrowthCanvas = dynamic(
  () => import("./FlowerGrowthCanvas").then((m) => m.FlowerGrowthCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-square w-36 h-36 animate-pulse rounded-3xl bg-[#F2E4D4]" />
    ),
  }
);

const NiNiMascotCanvas = dynamic(
  () => import("./NiNiMascotCanvas").then((m) => m.NiNiMascotCanvas),
  {
    ssr: false,
    loading: () => (
      <img
        src="/images/nini/wave.png"
        alt="NiNi mascot loading"
        className="w-64 h-64 sm:w-80 sm:h-80 object-contain pointer-events-none"
      />
    ),
  }
);

const STATIC_GROWTH_IMAGES = [
  "/images/growth/01-Seed.webp",
  "/images/growth/02-Sprout.webp",
  "/images/growth/03-Leaves.webp",
  "/images/growth/04-Bud.webp",
  "/images/growth/06-Full-Bloom.webp",
];

type TabId = "home" | "explore" | "grow" | "jobs" | "community";

const GROWTH_STAGES = [
  { step: 0, en: "Seed", my: "မျိုးစေ့" },
  { step: 1, en: "Sprout", my: "အညှောင့်" },
  { step: 2, en: "Leaves", my: "အရွက်" },
  { step: 3, en: "Bud", my: "အဖူး" },
  { step: 4, en: "Bloom", my: "ပွင့်လန်း" },
];

const WELCOME_EMOTIONS: Array<{
  pose: NiNiPose;
  labelEn: string;
  labelMy: string;
  lineEn: string;
  lineMy: string;
}> = [
  {
    pose: "wave",
    labelEn: "Say Hi",
    labelMy: "နှုတ်ဆက်",
    lineEn: "Mingalabar! Ready to begin?",
    lineMy: "မင်္ဂလာပါ! စတင်ဖို့ အဆင်သင့်ပဲလား?",
  },
  {
    pose: "heart",
    labelEn: "Smile",
    labelMy: "ပြုံးပြ",
    lineEn: "So glad you're here!",
    lineMy: "တွေ့ရတာ အရမ်းဝမ်းသာပါတယ်!",
  },
  {
    pose: "sprout",
    labelEn: "Grow",
    labelMy: "ကြီးထွား",
    lineEn: "Every small step blooms.",
    lineMy: "ခြေလှမ်းတိုင်းက ပွင့်လန်းစေမှာပါ။",
  },
  {
    pose: "celebrate",
    labelEn: "Cheer",
    labelMy: "အားပေး",
    lineEn: "You've got this!",
    lineMy: "သင်လုပ်နိုင်ပါတယ်!",
  },
];

const LS_KEY_CREATIONS = "yaungni_community_posts_v3";
const LS_KEY_SHARED_JOBS = "yaungni_shared_jobs_v1";
const LS_KEY_LOCAL_AUTH = "yn:active_local_auth_v1";

export function YaungNiApp() {
  const searchParams = useSearchParams();
  const [lang, setLang] = useLocalStorage<Language>("yn:lang", "en");
  const [demoMode, setDemoMode] = useState<boolean>(false);
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabId>("home");

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const currentUserId = authUser?.id || DEMO_USER_ID;

  // Per-account isolated state (reloaded whenever currentUserId changes!)
  const [profile, setProfile] = useState<UserProfile>(DEMO_MA_AYE_PROFILE);
  const [passport, setPassport] = useState<SkillPassportEntry[]>(
    INITIAL_PASSPORT_ENTRIES
  );
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<SubmittedApplication[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [userReactions, setUserReactions] = useState<
    Record<string, ReactionType[]>
  >({});
  const [reportedJobIds, setReportedJobIds] = useState<string[]>([]);
  const [screeningLog, setScreeningLog] = useState<ScreeningLogEntry[]>([]);
  const hydratedAccountRef = useRef<string | null>(null);

  const [welcomePose, setWelcomePose] = useState<NiNiPose>("wave");
  const [gardenPreviewStep, setGardenPreviewStep] = useState<number | null>(
    null
  );
  const [waterRippleKey, setWaterRippleKey] = useState<number>(0);
  const [growthReplayKey, setGrowthReplayKey] = useState<number>(0);

  // Shared marketplace & community feeds (visible across Employer & Job Seeker accounts)
  const [jobs, setJobs] = useState<JobListing[]>(INITIAL_JOBS);
  const [creations, setCreations] =
    useState<CommunityCreation[]>(LATEST_CREATIONS);
  const [isLowEndDevice, setIsLowEndDevice] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPostCreationModal, setShowPostCreationModal] = useState(false);
  const [editingPost, setEditingPost] = useState<CommunityCreation | null>(
    null
  );
  const [profileModalSection, setProfileModalSection] = useState<
    "settings" | "passport" | "posts" | "saved" | "applications" | null
  >(null);
  const [niniTrigger, setNiniTrigger] = useState<NiNiExternalTrigger | null>(
    null
  );

  const [globalSearch, setGlobalSearch] = useState("");
  const [activeTask, setActiveTask] = useState<MicroTask | null>(null);
  const [showEmployerModal, setShowEmployerModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Silent URL query override for ?demo=1 fallback
  useEffect(() => {
    const qDemo = searchParams.get("demo");
    if (qDemo === "1" || qDemo === "true") setDemoMode(true);
    else if (qDemo === "0" || qDemo === "false") setDemoMode(false);
  }, [searchParams]);

  // Sync <html lang> attribute for Burmese typography & accessibility
  useEffect(() => {
    document.documentElement.lang = lang === "my" ? "my" : "en";
  }, [lang]);

  // Detect low-end devices so we can render lightweight static growth stages instead of Three.js
  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowEnd =
      (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory ?? 8) <= 2;
    setIsLowEndDevice(lowEnd);
  }, []);

  // Adapt device hint to viewport
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const syncDevice = () => {
      setProfile((prev) => ({
        ...prev,
        device: mq.matches ? "laptop" : "smartphone",
      }));
    };
    syncDevice();
    mq.addEventListener("change", syncDevice);
    return () => mq.removeEventListener("change", syncDevice);
  }, []);

  // Load active local auth session (if Supabase is not configured)
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (supabase) return;
    try {
      const raw = localStorage.getItem(LS_KEY_LOCAL_AUTH);
      if (raw) {
        const parsed = JSON.parse(raw) as AuthUser;
        if (parsed && parsed.id && parsed.email) {
          setAuthUser(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Hydrate per-account isolated state whenever currentUserId changes!
  useEffect(() => {
    hydratedAccountRef.current = null;
    const snap = loadAccountData(currentUserId, authUser);
    setProfile(snap.profile);
    setPassport(snap.passport);
    setApplications(snap.applications);
    setSavedJobIds(snap.savedJobIds);
    setSavedPostIds(snap.savedPostIds);
    setUserReactions(snap.userReactions);
    setScreeningLog(snap.screeningLog);
    setReportedJobIds(snap.reportedJobIds);
    setGardenPreviewStep(null);
    hydratedAccountRef.current = currentUserId;
  }, [currentUserId, authUser]);

  // Persist per-account isolated state whenever it changes (guarded by hydratedAccountRef)
  useEffect(() => {
    if (hydratedAccountRef.current !== currentUserId) return;
    saveAccountData(currentUserId, {
      profile,
      passport,
      applications,
      savedJobIds,
      savedPostIds,
      userReactions,
      screeningLog,
      reportedJobIds,
    });
  }, [
    currentUserId,
    profile,
    passport,
    applications,
    savedJobIds,
    savedPostIds,
    userReactions,
    screeningLog,
    reportedJobIds,
  ]);

  // Hydrate shared Community & Jobs localStorage state (merge latest bilingual fields for seeded posts)
  useEffect(() => {
    try {
      const localJobs = localStorage.getItem(LS_KEY_SHARED_JOBS);
      if (localJobs) {
        const parsedJobs = JSON.parse(localJobs);
        if (Array.isArray(parsedJobs) && parsedJobs.length > 0) {
          setJobs((prev) => {
            const ids = new Set(parsedJobs.map((j: JobListing) => j.id));
            return [...parsedJobs, ...prev.filter((j) => !ids.has(j.id))];
          });
        }
      }
      const localCreations = localStorage.getItem(LS_KEY_CREATIONS);
      if (localCreations) {
        const parsed = JSON.parse(localCreations);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const seedMap = new Map(LATEST_CREATIONS.map((c) => [c.id, c]));
          const hydrated = parsed.map((item: CommunityCreation) => {
            const seed = seedMap.get(item.id);
            if (!seed) return item;
            return {
              ...seed,
              ...item,
              captionMy: item.captionMy || seed.captionMy,
              creatorMy: item.creatorMy || seed.creatorMy,
              priceMy: item.priceMy || seed.priceMy,
              createdAtMy: item.createdAtMy || seed.createdAtMy,
              imageUrl: item.imageUrl || seed.imageUrl,
              comments:
                item.comments && item.comments.length > 0
                  ? item.comments
                  : seed.comments,
            };
          });
          const existingIds = new Set(hydrated.map((h: CommunityCreation) => h.id));
          const missingSeeds = LATEST_CREATIONS.filter((s) => !existingIds.has(s.id));
          setCreations([...hydrated, ...missingSeeds]);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  // Fetch jobs, creations, and Supabase auth
  useEffect(() => {
    fetch("/api/jobs")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.jobs) && data.jobs.length > 0) {
          setJobs((prev) => {
            const customLocal = prev.filter((j) => !j.isSampleListing);
            const serverIds = new Set(
              data.jobs.map((j: JobListing) => j.id)
            );
            return [
              ...customLocal.filter((j) => !serverIds.has(j.id)),
              ...data.jobs,
            ];
          });
        }
      })
      .catch(() => {});

    fetch("/api/creations")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.creations) && data.creations.length > 0) {
          setCreations((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            const merged = [
              ...prev,
              ...data.creations.filter(
                (c: CommunityCreation) => !existingIds.has(c.id)
              ),
            ];
            return merged;
          });
        }
      })
      .catch(() => {});

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const mapSupabaseUser = (user: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    }): AuthUser => {
      const metaName =
        typeof user.user_metadata?.display_name === "string"
          ? user.user_metadata.display_name
          : user.email?.split("@")[0] || "Creator";
      const metaRole: AccountRole =
        user.user_metadata?.role === "employer" ? "employer" : "seeker";
      return {
        id: user.id,
        email: user.email || "",
        displayName: metaName,
        role: metaRole,
      };
    };

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setAuthUser(mapSupabaseUser(data.user));
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setAuthUser(mapSupabaseUser(session.user));
      } else {
        setAuthUser(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const resetDemo = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("yn:") || k.startsWith("yaungni_"))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore storage errors
    }
    window.location.href = "/?demo=1";
  };

  const currentAuthorName =
    authUser?.displayName || (lang === "my" ? profile.nameMy : profile.name);
  const userInitials =
    currentAuthorName
      .replace(/\(Demo\)/gi, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("") || "MA";

  const completedSkills = profile.completedSkillIds;
  const flagshipTasks = useMemo(
    () => CURATED_TASKS.filter((t) => t.trackId === "track-online-shop"),
    []
  );
  const completedFlagshipCount = useMemo(
    () =>
      FLAGSHIP_SKILL_IDS.filter((id) => completedSkills.includes(id)).length,
    [completedSkills]
  );
  const progressPercent = Math.round(
    (completedFlagshipCount / FLAGSHIP_SKILL_IDS.length) * 100
  );

  const currentStageMeta =
    GROWTH_STAGES[
      Math.min(GROWTH_STAGES.length - 1, completedFlagshipCount)
    ] ?? GROWTH_STAGES[0];
  const growthStage = lang === "my" ? currentStageMeta.my : currentStageMeta.en;

  const displayedGardenStep =
    gardenPreviewStep !== null ? gardenPreviewStep : completedFlagshipCount;
  const displayedGardenStageMeta =
    GROWTH_STAGES[Math.min(GROWTH_STAGES.length - 1, displayedGardenStep)] ??
    GROWTH_STAGES[0];

  const nextTask = useMemo(() => {
    return (
      flagshipTasks.find((t) => !completedSkills.includes(t.skillId)) ??
      flagshipTasks[0]
    );
  }, [flagshipTasks, completedSkills]);

  const myCommunityPosts = useMemo(
    () =>
      creations.filter(
        (c) => c.userId === currentUserId || c.creator === currentAuthorName
      ),
    [creations, currentUserId, currentAuthorName]
  );

  const savedCommunityPosts = useMemo(
    () => creations.filter((c) => savedPostIds.includes(c.id)),
    [creations, savedPostIds]
  );

  const persistCreations = (next: CommunityCreation[]) => {
    setCreations(next);
    try {
      localStorage.setItem(LS_KEY_CREATIONS, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    const oldName = currentAuthorName;
    setProfile((prev) => ({ ...prev, ...updates }));
    if (updates.name && updates.name !== oldName) {
      if (authUser) {
        setAuthUser({ ...authUser, displayName: updates.name });
      }
      // Sync author name across user's own Community posts!
      const synced = creations.map((post) =>
        post.userId === currentUserId || post.creator === oldName
          ? { ...post, creator: updates.name! }
          : post
      );
      persistCreations(synced);
    }
    showToast(
      lang === "my" ? "ပရိုဖိုင်ဆက်တင် သိမ်းပြီးပါပြီ" : "Profile settings updated"
    );
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    try {
      localStorage.removeItem(LS_KEY_LOCAL_AUTH);
    } catch {
      // ignore
    }
    setAuthUser(null);
    showToast(lang === "my" ? "အကောင့်ထွက်ပြီးပါပြီ" : "Signed out");
  };

  const navigateToTab = (tab: TabId) => {
    setShowPostCreationModal(false);
    setEditingPost(null);
    setShowEmployerModal(false);
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const openPostCreationPage = (post: CommunityCreation | null = null) => {
    setShowEmployerModal(false);
    setProfileModalSection(null);
    setEditingPost(post);
    setShowPostCreationModal(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const openEmployerPostPage = () => {
    setShowPostCreationModal(false);
    setEditingPost(null);
    setProfileModalSection(null);
    setShowEmployerModal(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleEnterWorkspace = (
    targetTab: TabId = "home",
    openCreatePost = false
  ) => {
    setHasOnboarded(true);
    setActiveTab(targetTab);
    if (openCreatePost) {
      openPostCreationPage(null);
    }
  };

  const handleAddComment = (postId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const newComment: CommunityComment = {
      id: `cm-${Date.now()}`,
      author: currentAuthorName,
      authorMy: currentAuthorName,
      text: clean,
      textMy: clean,
      createdAt: "Just now",
      createdAtMy: "ယခုလေးတင်",
    };
    const next = creations.map((post) =>
      post.id === postId
        ? { ...post, comments: [...(post.comments ?? []), newComment] }
        : post
    );
    persistCreations(next);
    showToast(
      lang === "my" ? "မှတ်ချက်ပေးပြီးပါပြီ" : "Comment posted"
    );
  };

  const handleSendCommunityMessage = (creatorName: string) => {
    showToast(
      lang === "my"
        ? `${creatorName} ထံ မက်ဆေ့ချ်ပို့ပြီးပါပြီ`
        : `Message sent to ${creatorName}`
    );
  };

  const handleAssessmentComplete = (entry: SkillPassportEntry) => {
    setPassport((prev) => [
      entry,
      ...prev.filter((p) =>
        entry.mode === "ai_interview"
          ? p.id !== entry.id
          : p.skillId !== entry.skillId
      ),
    ]);
    const unlockedSkills =
      entry.detectedSkillIds && entry.detectedSkillIds.length > 0
        ? Array.from(new Set([entry.skillId, ...entry.detectedSkillIds]))
        : [entry.skillId];

    if (entry.passed) {
      setProfile((prev) => {
        const merged = Array.from(
          new Set([...prev.completedSkillIds, ...unlockedSkills])
        );
        return { ...prev, completedSkillIds: merged };
      });
      setGardenPreviewStep(null);
      setWaterRippleKey((k) => k + 1);
      showToast(
        lang === "my"
          ? "Skill Passport တွင်သိမ်းပြီး — အပင်ကြီးထွားလာပြီ!"
          : "Skill Passport updated! Plant watered."
      );
    }
  };

  const persistCustomJobs = (nextJobs: JobListing[]) => {
    try {
      const custom = nextJobs.filter((j) => !j.isSampleListing);
      localStorage.setItem(LS_KEY_SHARED_JOBS, JSON.stringify(custom));
    } catch {
      // ignore
    }
  };

  const handleJobPublished = async (newJob: JobListing) => {
    setJobs((prev) => {
      const next = [newJob, ...prev];
      persistCustomJobs(next);
      return next;
    });
    try {
      const res = await postJson<{ job?: JobListing }>(
        "/api/jobs",
        newJob as unknown as Record<string, unknown>,
        demoMode
      );
      if (res.job) {
        setJobs((prev) => {
          const next = prev.map((j) => (j.id === newJob.id ? res.job! : j));
          persistCustomJobs(next);
          return next;
        });
      }
    } catch {
      // Local state already updated
    }
  };

  const handleOpenTaskBySkill = (skillId: SkillId) => {
    const task = CURATED_TASKS.find((t) => t.skillId === skillId);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleSubmitApplication = async (
    job: JobListing,
    _introNote: string
  ) => {
    const match = computeSkillMatch(completedSkills, job.requiredSkillIds);
    const appId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? `app-${crypto.randomUUID()}`
        : `app-${Date.now()}`;
    const app: SubmittedApplication = {
      id: appId,
      jobId: job.id,
      jobTitle: job.title,
      employer: job.employer,
      sharedSkillIds: match.matched,
      coveragePercent: match.coveragePercent,
      submittedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isSimulated: true,
    };
    setApplications((prev) => [app, ...prev]);
    showToast(
      lang === "my"
        ? "လျှောက်လွှာတင်ပြီးပါပြီ — Skill Passport ကို ပူးတွဲပေးပို့လိုက်ပါပြီ။"
        : "Application submitted with your Skill Passport."
    );
    try {
      await postJson(
        "/api/applications",
        app as unknown as Record<string, unknown>,
        demoMode
      );
    } catch {
      // Offline resilient
    }
  };

  const handleToggleReaction = (postId: string, type: ReactionType) => {
    setUserReactions((prev) => {
      const current = prev[postId] ?? [];
      const exists = current.includes(type);
      return {
        ...prev,
        [postId]: exists
          ? current.filter((r) => r !== type)
          : [...current, type],
      };
    });
  };

  const handleToggleSavePost = (postId: string) => {
    const isSaved = savedPostIds.includes(postId);
    const next = isSaved
      ? savedPostIds.filter((id) => id !== postId)
      : [...savedPostIds, postId];
    setSavedPostIds(next);
    showToast(
      isSaved
        ? lang === "my"
          ? "သိမ်းထားမှု ဖယ်ရှားပြီး"
          : "Removed from saved posts"
        : lang === "my"
        ? "ပရိုဖိုင်တွင် သိမ်းဆည်းပြီး"
        : "Saved to Profile"
    );
  };

  const handleDeletePost = async (postId: string) => {
    const target = creations.find((c) => c.id === postId);
    const next = creations.filter((c) => c.id !== postId);
    persistCreations(next);
    if (target?.isFromSupabase && authUser) {
      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from("creations").delete().eq("id", postId);
      }
    }
    showToast(lang === "my" ? "ပို့စ်ဖျက်ပြီးပါပြီ" : "Post deleted");
  };

  const handleToggleSaveJob = (id: string) => {
    const isSaved = savedJobIds.includes(id);
    setSavedJobIds((prev) =>
      isSaved ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(
      isSaved
        ? lang === "my"
          ? "သိမ်းထားမှု ဖယ်ရှားပြီး"
          : "Removed from saved jobs"
        : lang === "my"
        ? "အလုပ်သိမ်းဆည်းပြီး"
        : "Job saved"
    );
  };

  const handleCopyPassportLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // ignore
    }
    showToast(
      lang === "my"
        ? "Skill Passport လင့်ခ်ကူးယူပြီး"
        : "Skill Passport link copied"
    );
  };

  const navItems: Array<{
    id: TabId;
    en: string;
    my: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "home", en: "Home", my: "ပင်မ", icon: Home },
    { id: "explore", en: "Explore", my: "သင်တန်း", icon: Compass },
    { id: "grow", en: "My Garden", my: "ဥယျာဉ်", icon: Sprout },
    { id: "jobs", en: "Jobs", my: "အလုပ်", icon: Briefcase },
    { id: "community", en: "Community", my: "အသိုင်းအဝိုင်း", icon: Users },
  ];

  const handleTapWelcomeMascot = () => {
    const idx = WELCOME_EMOTIONS.findIndex((e) => e.pose === welcomePose);
    const next = WELCOME_EMOTIONS[(idx + 1) % WELCOME_EMOTIONS.length];
    setWelcomePose(next.pose);
  };

  // ==================== WELCOME SCREEN (Mobile PNG Design, Responsive for Laptop) ====================
  if (!hasOnboarded) {
    const welcomeActions: Array<{
      id: string;
      titleEn: string;
      titleMy: string;
      descEn: string;
      descMy: string;
      onClick: () => void;
    }> = [
      {
        id: "grow",
        titleEn: "Grow a skill",
        titleMy: "ကျွမ်းကျင်မှု တည်ဆောက်ရန်",
        descEn: "Plant a seed and learn at your own pace.",
        descMy: "မျိုးစေ့ချပြီး မိမိအားလပ်ချိန်အလိုက် လေ့လာပါ။",
        onClick: () => handleEnterWorkspace("explore"),
      },
      {
        id: "sell",
        titleEn: "Sell your work",
        titleMy: "သင့်လက်ရာများ ရောင်းချရန်",
        descEn: "Open your shop and list a creation.",
        descMy: "ဆိုင်ဖွင့်ပြီး သင့်လက်မှုလက်ရာများကို တင်ပြရောင်းချပါ။",
        onClick: () => handleEnterWorkspace("community", true),
      },
      {
        id: "job",
        titleEn: "Find a job",
        titleMy: "အလုပ်အကိုင် ရှာဖွေရန်",
        descEn: "Explore opportunities that fit your skills.",
        descMy: "သင့်ကျွမ်းကျင်မှုနှင့် ကိုက်ညီသော အခွင့်အလမ်းများကို ရှာဖွေပါ။",
        onClick: () => handleEnterWorkspace("jobs"),
      },
    ];

    return (
      <div className="min-h-dvh bg-[#FFFDF9] flex flex-col justify-between">
        {/* Top Bar: Centered Logo on Mobile, Balanced Header on Laptop */}
        <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 grid grid-cols-3 items-center">
          <div />
          <div className="flex justify-center">
            <img
              src="/images/logo.png"
              alt="YAUNG NI"
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
              className="text-xs font-semibold text-heading bg-white px-3.5 py-1.5 rounded-full border border-[#EEDBC6] hover:bg-[#FFF8EE] transition btn-tactile"
            >
              {lang === "en" ? "မြန်မာ" : "English"}
            </button>
          </div>
        </header>

        {/* Main Content: Single-Column Mobile PNG Layout -> Clean 2-Column Laptop Layout */}
        <main className="flex-1 w-full max-w-md lg:max-w-5xl mx-auto px-5 sm:px-8 py-5 lg:py-10 flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
            {/* Mascot Sunrise Card */}
            <section className="lg:col-span-5 flex flex-col items-center">
              <div
                onClick={isLowEndDevice ? handleTapWelcomeMascot : undefined}
                role={isLowEndDevice ? "button" : undefined}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleTapWelcomeMascot();
                  }
                }}
                aria-label="Interactive 3D NiNi mascot — tap to change pose or drag to rotate"
                className="w-full aspect-[16/11] lg:aspect-[4/4.3] rounded-[28px] bg-gradient-to-b from-[#FFE0B2] via-[#FFE6C2] to-[#FFF2D9] border border-[#F5DEC0] shadow-card flex items-center justify-center p-4 cursor-pointer hover:brightness-[1.01] transition select-none overflow-hidden"
              >
                {isLowEndDevice ? (
                  <NiNiAvatar
                    pose={welcomePose}
                    size="xl"
                    alt="NiNi waving welcome mascot"
                  />
                ) : (
                  <NiNiMascotCanvas
                    pose={welcomePose}
                    onTap={handleTapWelcomeMascot}
                    interactive
                    showHint
                    className="w-full h-full min-h-[240px]"
                    ariaLabel="Animated 3D NiNi mascot"
                  />
                )}
              </div>
            </section>

            {/* Welcome Copy + Primary CTA + 3 Action Cards */}
            <section className="lg:col-span-7 space-y-5">
              <div className="text-center lg:text-left space-y-2.5 px-1 lg:px-0">
                <h1 className="font-serif text-[28px] sm:text-4xl lg:text-[42px] font-semibold text-heading tracking-[-0.02em] leading-[1.15]">
                  {lang === "my"
                    ? "ရောင်နီမှ ကြိုဆိုပါတယ်"
                    : "Welcome to Yaung Ni"}
                </h1>
                <p className="text-sm sm:text-base text-[#6B5446] leading-relaxed max-w-md mx-auto lg:mx-0">
                  {lang === "my"
                    ? "အမျိုးသမီးများအတွက် လက်မှုလက်ရာများရှာဖွေရန်၊ ကျွမ်းကျင်မှုတည်ဆောက်ရန်နှင့် အလုပ်အကိုင်ရှာဖွေရန် နေရာကောင်း။"
                    : "A place for women to discover handmade goods, build skills and find work."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleEnterWorkspace("home")}
                className="w-full py-4 px-6 rounded-2xl bg-action text-white font-semibold text-sm sm:text-base shadow-warm hover:opacity-95 btn-tactile transition"
              >
                {lang === "my"
                  ? "လက်ရာဈေးတန်း ကြည့်ရှုရန်"
                  : "Browse the marketplace"}
              </button>

              <div className="space-y-3 pt-0.5">
                {welcomeActions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="w-full text-left rounded-2xl bg-white border border-[#EFE2D2] hover:border-[#E2B58C] hover:bg-[#FFFBF5] px-5 py-4 shadow-[0_2px_10px_rgba(18,57,85,0.04)] flex items-center justify-between gap-4 transition card-lift btn-tactile"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm sm:text-[15px] font-bold text-heading">
                        {lang === "my" ? item.titleMy : item.titleEn}
                      </p>
                      <p className="text-xs sm:text-[13px] text-[#6B5446] leading-snug">
                        {lang === "my" ? item.descMy : item.descEn}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C84B0E] shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        </main>

        <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 pb-5 text-[11px] text-[#8A6D5A] flex items-center justify-between">
          <span>Learn · Prove · Screen · Earn</span>
          <span>YAUNG NI (ရောင်နီ)</span>
        </footer>
      </div>
    );
  }

  // ==================== MAIN DESKTOP & MOBILE WORKSPACE (Yaung-Ni-Desktop.html) ====================
  return (
    <div className="min-h-dvh bg-[#FFF9F1] flex flex-col">
      {/* STICKY TOP HORIZONTAL NAVBAR (Exact Yaung-Ni-Desktop.html aesthetic) */}
      <header className="sticky top-0 z-30 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#EFE2D2]">
        <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Logo + Desktop Horizontal Nav */}
          <div className="flex items-center gap-7 lg:gap-9">
            <button
              onClick={() => navigateToTab("home")}
              aria-label="YAUNG NI Home"
              className="shrink-0 flex items-center"
            >
              <img
                src="/images/logo.png"
                alt="YAUNG NI"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </button>

            <nav
              className="hidden lg:flex items-center gap-6"
              aria-label="Primary Navigation"
            >
              {navItems.map((item) => {
                const active =
                  activeTab === item.id &&
                  !showPostCreationModal &&
                  !showEmployerModal;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToTab(item.id)}
                    className={`relative py-2 text-sm font-semibold transition ${
                      active
                        ? "text-[#C84B0E]"
                        : "text-[#123955] hover:text-[#C84B0E]"
                    }`}
                  >
                    <span>{lang === "my" ? item.my : item.en}</span>
                    {active && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#E65A0B]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Search Pill + Language + Saved + Avatar Profile Pill */}
          <div className="flex items-center gap-2 sm:gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (globalSearch.trim()) navigateToTab("explore");
              }}
              className="hidden md:flex items-center gap-2 rounded-full bg-[#FFF4E6] border border-[#F0DEC9] px-4 py-2 w-56 xl:w-64 focus-within:border-[#E65A0B] transition"
            >
              <Search className="w-4 h-4 text-[#8A6D5A] shrink-0" />
              <input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={
                  lang === "my"
                    ? "သင်တန်း သို့မဟုတ် အလုပ်ရှာ..."
                    : "Search skills, jobs, posts..."
                }
                className="w-full text-xs text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
              />
            </form>

            <button
              type="button"
              onClick={() => navigateToTab("community")}
              aria-label="Messages"
              title={lang === "my" ? "မက်ဆေ့ချ်များ" : "Messages"}
              className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#EFE2D2] hover:bg-[#FFF8EE] text-[#123955] items-center justify-center relative transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E65A0B]" />
            </button>

            <button
              type="button"
              onClick={() => setProfileModalSection("saved")}
              aria-label="Saved posts"
              title="Saved posts"
              className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#EFE2D2] hover:bg-[#FFF8EE] text-[#123955] items-center justify-center relative transition"
            >
              <Heart className="w-4 h-4" />
              {savedPostIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E65A0B] text-white text-[10px] font-bold flex items-center justify-center">
                  {savedPostIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
              className="px-3 py-1.5 rounded-full bg-white border border-[#EFE2D2] hover:bg-[#FFF8EE] text-[#B84309] text-xs font-semibold transition btn-tactile"
            >
              {lang === "en" ? "မြန်မာ" : "EN"}
            </button>

            <button
              type="button"
              onClick={resetDemo}
              title="Reset workspace"
              className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#EFE2D2] hover:bg-[#FFF8EE] text-[#5C4435] text-xs font-medium transition btn-tactile"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {/* User Avatar Initials Pill (MA ▾) -> Linked Profile & Settings */}
            <button
              type="button"
              onClick={() => setProfileModalSection("settings")}
              className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-[#FFF4E6] hover:bg-[#FFEBD6] border border-[#F0D6BC] transition btn-tactile"
              title="Profile & Settings"
            >
              <span className="w-8 h-8 rounded-full bg-[#F8D49D] text-[#123955] text-xs font-bold flex items-center justify-center">
                {userInitials}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B5446]" />
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="hidden xl:inline-flex p-2 rounded-full bg-white border border-[#EFE2D2] text-[#6B5446] hover:text-[#C84B0E]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="hidden xl:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#EFE2D2] text-xs font-semibold text-heading hover:bg-[#FFF8EE]"
              >
                <LogIn className="w-3.5 h-3.5 text-brand-link" />
                <span>{lang === "my" ? "ဝင်ရန်" : "Sign In"}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-5 z-50 rounded-2xl bg-[#123955] text-white text-xs font-medium px-4 py-3 shadow-xl flex items-center gap-2 animate-view-enter"
        >
          <Sparkles className="w-4 h-4 text-[#FFAC00] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* MAIN CONTENT STAGE */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-28 lg:pb-14">
        {/* ================= DEDICATED FULL-PAGE VIEWS (No Popups) ================= */}
        {showPostCreationModal ? (
          <PostCreationModal
            lang={lang}
            authorId={currentUserId}
            authorName={currentAuthorName}
            isSupabaseAuth={Boolean(authUser && !authUser.id.startsWith("user-"))}
            editingPost={editingPost}
            onClose={() => {
              setShowPostCreationModal(false);
              setEditingPost(null);
            }}
            onSaved={(savedItem, isEdit) => {
              const next = isEdit
                ? creations.map((c) => (c.id === savedItem.id ? savedItem : c))
                : [savedItem, ...creations];
              persistCreations(next);
              showToast(
                isEdit
                  ? lang === "my"
                    ? "ပို့စ်ပြင်ဆင်ပြီးပါပြီ"
                    : "Post updated"
                  : lang === "my"
                  ? "Community တွင် တင်ပြီးပါပြီ"
                  : "Published to Community"
              );
            }}
          />
        ) : showEmployerModal ? (
          <EmployerPostModal
            lang={lang}
            demoMode={demoMode}
            onClose={() => setShowEmployerModal(false)}
            onJobPublished={handleJobPublished}
            onScreeningRecorded={(entry) => {
              setScreeningLog((prev) => [
                {
                  id: `scr-${Date.now()}`,
                  title: entry.title,
                  employer: entry.employer,
                  result: entry.result,
                  checkedAt: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                },
                ...prev,
              ]);
            }}
          />
        ) : (
          <>
        {/* ================= TAB 1: HOME (01_Home.png + Women Empowerment Roadmap) ================= */}
        {activeTab === "home" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start animate-view-enter">
            {/* LEFT COLUMN (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              {/* Warm Peach Sunrise Welcome Banner (01_Home.png) */}
              <section className="rounded-3xl bg-gradient-to-r from-[#FFEAD1] via-[#FFDDB8] to-[#F7C28F] p-6 sm:p-9 border border-[#F0D1B0] flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="space-y-3.5 max-w-md z-10">
                  <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em] leading-tight">
                    {lang === "my"
                      ? `မင်္ဂလာပါ၊ ${currentAuthorName}`
                      : `Good morning, ${currentAuthorName.replace(" (Demo)", "")}`}
                  </h1>
                  <p className="text-sm text-[#5C4435] leading-relaxed">
                    {lang === "my"
                      ? "ပြည်တွင်းအမျိုးသမီးများ၏ လက်မှုလက်ရာများကို ရှာဖွေပါ၊ ကိုယ်ပိုင်ကျွမ်းကျင်မှုများ တည်ဆောက်ပြီး အလုပ်အကိုင်အခွင့်အလမ်းများ ရယူပါ။"
                      : "Discover handmade goods from local women and grow a skill of your own."}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab("community")}
                      className="px-6 py-3 rounded-2xl bg-action text-white text-xs sm:text-sm font-semibold shadow-warm hover:opacity-95 btn-tactile"
                    >
                      {lang === "my" ? "လက်ရာဈေးတန်းကြည့်ရန်" : "Explore marketplace"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("explore")}
                      className="px-5 py-3 rounded-2xl bg-white/90 text-heading text-xs sm:text-sm font-semibold border border-[#EEDBC6] hover:bg-white btn-tactile"
                    >
                      {lang === "my" ? "သင်တန်းများကြည့်ရန်" : "Explore skill courses"}
                    </button>
                  </div>
                </div>

                <div className="shrink-0 z-10">
                  <NiNiAvatar
                    pose={progressPercent === 100 ? "celebrate" : "wave"}
                    size="lg"
                    alt="NiNi greeting"
                  />
                </div>
              </section>

              {/* Browse Categories Strip (Exact 01-Home.png) */}
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-heading">
                    {lang === "my" ? "ကဏ္ဍအလိုက် ရှာဖွေရန်" : "Browse categories"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("community")}
                    className="text-xs font-semibold text-[#C84B0E] inline-flex items-center gap-1 hover:underline"
                  >
                    <span>{lang === "my" ? "အားလုံးကြည့်ရန်" : "View all"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {[
                    { id: "all", en: "All", my: "အားလုံး", icon: LayoutGrid, primary: true },
                    { id: "Baking", en: "Baking", my: "မုန့်ဖုတ်", icon: CakeSlice },
                    { id: "Crafts", en: "Crafts", my: "လက်မှု", icon: ShoppingBag },
                    { id: "Plants", en: "Plants", my: "အပင်", icon: Sprout },
                    { id: "Photo", en: "Photo", my: "ဓာတ်ပုံ", icon: Camera },
                    { id: "Art", en: "Art", my: "အနုပညာ", icon: Palette },
                  ].map((cat) => {
                    const CatIcon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveTab("community")}
                        className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition btn-tactile ${
                          cat.primary
                            ? "bg-action text-white border-transparent shadow-warm"
                            : "bg-white border-[#EFE2D2] text-heading hover:bg-[#FFF8EE]"
                        }`}
                      >
                        <CatIcon
                          className={`w-3.5 h-3.5 ${
                            cat.primary ? "text-white" : "text-[#C84B0E]"
                          }`}
                        />
                        <span>{lang === "my" ? cat.my : cat.en}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Latest Community Highlights Grid (Advice, Recommendations & Handmade Creations) */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-heading">
                      {lang === "my"
                        ? "လတ်တလော Community ပို့စ်များ"
                        : "Latest from Community"}
                    </h2>
                    <p className="text-xs text-[#6B5446] mt-0.5">
                      {lang === "my"
                        ? "အကြံဉာဏ်တောင်းခြင်း၊ Recommend ပေးခြင်းနှင့် လက်မှုလက်ရာများ"
                        : "Advice, trusted recommendations, skill wins & handmade creations"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("community")}
                    className="text-xs font-semibold text-[#C84B0E] inline-flex items-center gap-1 hover:underline shrink-0"
                  >
                    <span>{lang === "my" ? "အားလုံးကြည့်ရန်" : "View all"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {creations.slice(0, 3).map((item) => {
                    const saved = savedPostIds.includes(item.id);
                    const captionText =
                      lang === "my"
                        ? item.captionMy || item.caption
                        : item.caption;
                    return (
                      <article
                        key={item.id}
                        onClick={() => setActiveTab("community")}
                        className="cursor-pointer rounded-3xl bg-white border border-[#EFE2D2] shadow-card overflow-hidden card-lift flex flex-col justify-between p-2.5"
                      >
                        <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#FFF3D4] via-[#FFE6CC] to-[#FDEBD8] overflow-hidden relative flex items-center justify-center">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={lang === "my" ? item.titleMy : item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="p-4 flex flex-col justify-between h-full w-full">
                              <span className="text-2xl">{item.emoji}</span>
                              <p className="text-xs text-[#5C4435] line-clamp-3 leading-relaxed">
                                {captionText}
                              </p>
                            </div>
                          )}
                          <button
                            type="button"
                            aria-label="Save creation"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleSavePost(item.id);
                            }}
                            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition ${
                              saved
                                ? "bg-[#E65A0B] text-white"
                                : "bg-white/95 text-[#5C4435] hover:text-[#E65A0B]"
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                saved ? "fill-current" : ""
                              }`}
                            />
                          </button>
                        </div>
                        <div className="px-2 pt-3 pb-1.5 space-y-1">
                          <h3 className="text-sm font-bold text-heading truncate">
                            {lang === "my" ? item.titleMy : item.title}
                          </h3>
                          <p className="text-xs text-[#6B5446] truncate">
                            {lang === "my"
                              ? item.creatorMy || item.creator
                              : item.creator}
                          </p>
                          <div className="flex items-center justify-between pt-1.5">
                            <span className="text-xs font-bold text-[#C84B0E] tabular">
                              {lang === "my"
                                ? item.priceMy || item.price
                                : item.price}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#C84B0E]" />
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* CLEAR WOMEN EMPOWERMENT ROADMAP (Requested Feature 3) */}
              <section className="rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFEBD6] text-[#B84309]">
                      SDG 5.b · 5.1 · 5.4 · 5.5 · SDG 8
                    </span>
                    <h2 className="font-serif text-2xl font-semibold text-heading mt-1.5">
                      {lang === "my"
                        ? "အမျိုးသမီးစွမ်းဆောင်ရည်မြှင့်တင်ရေး လမ်းပြမြေပုံ"
                        : "Women Empowerment Roadmap"}
                    </h2>
                    <p className="text-xs text-[#6B5446] mt-0.5">
                      {lang === "my"
                        ? "အချိန်ပိုင်းပြတ်တောက်မှုနှင့် CV မရှိသည့် အခက်အခဲကို ကျော်လွှားရန် အဆင့် ၄ ဆင့်။"
                        : "Four demand-driven steps bridging fragmented caregiving time to verified remote income."}
                    </p>
                  </div>
                </div>

                {/* 4 Interactive Journey Steps */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {[
                    {
                      num: "01",
                      sdg: "SDG 5.4",
                      titleEn: "Life-Aware Start",
                      titleMy: "အားလပ်ချိန်အလိုက်စတင်",
                      descEn: `${profile.dailyTotalMinutes}m/day in ${profile.uninterruptedBlockMinutes}m blocks · pause anytime with 0 penalty`,
                      descMy: `တစ်နေ့ ${profile.dailyTotalMinutes} မိနစ် (${profile.uninterruptedBlockMinutes} မိနစ်ပိုင်း) · အပြစ်ဒဏ်မရှိနားနိုင်`,
                      done: true,
                      onClick: () => setProfileModalSection("settings"),
                    },
                    {
                      num: "02",
                      sdg: "SDG 5.b",
                      titleEn: "Real Micro-Skills",
                      titleMy: "လက်တွေ့သင်ခန်းစာများ",
                      descEn: `${completedSkills.length}/${CURATED_TASKS.length} smartphone skill checks completed`,
                      descMy: `လက်တွေ့သင်ခန်းစာ ${completedSkills.length}/${CURATED_TASKS.length} ခု ပြီးမြောက်`,
                      done: completedSkills.length >= 2,
                      onClick: () => setActiveTab("explore"),
                    },
                    {
                      num: "03",
                      sdg: "SDG 5.1",
                      titleEn: "Skill Passport",
                      titleMy: "Skill Passport သက်သေ",
                      descEn: `${passport.length} rubric-graded work samples replacing CV gaps`,
                      descMy: `CV အစားထိုး လက်တွေ့နမူနာ ${passport.length} ခု`,
                      done: passport.length >= 2,
                      onClick: () => setProfileModalSection("passport"),
                    },
                    {
                      num: "04",
                      sdg: "SDG 5.5 & 8",
                      titleEn: "Screened SME Work",
                      titleMy: "စိစစ်ထားသော အလုပ်များ",
                      descEn: "Zero-fee remote micro-jobs & Women Employer Mode",
                      descMy: "ကြိုတင်ငွေမလို အွန်လိုင်းအလုပ်နှင့် အလုပ်ရှင်ကဏ္ဍ",
                      done: applications.length > 0,
                      onClick: () => setActiveTab("jobs"),
                    },
                  ].map((step) => (
                    <button
                      key={step.num}
                      type="button"
                      onClick={step.onClick}
                      className="text-left rounded-2xl p-4 bg-[#FFFDF9] hover:bg-[#FFF8EE] border border-[#EFE2D2] hover:border-[#E68A4C] transition btn-tactile flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#D9480F] tabular">
                            {step.num} · {step.sdg}
                          </span>
                          {step.done && (
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <p className="font-serif text-base font-semibold text-heading leading-snug">
                          {lang === "my" ? step.titleMy : step.titleEn}
                        </p>
                        <p className="text-[11px] text-[#6B5446] leading-relaxed">
                          {lang === "my" ? step.descMy : step.descEn}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-brand-link inline-flex items-center gap-1">
                        <span>{lang === "my" ? "ဖွင့်ကြည့်ရန်" : "Open"}</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </button>
                  ))}
                </div>

                {/* Honest Phase 1 (Live MVP) vs. Phase 2 (Scale & Safeguarding) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#F2E4D4]">
                  <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-4 space-y-1">
                    <p className="text-xs font-bold text-emerald-900">
                      {lang === "my"
                        ? "အဆင့် ၁ — ယနေ့ အသုံးပြုနိုင်သော လုပ်ဆောင်ချက်များ (MVP)"
                        : "Phase 1 — Live Today (MVP)"}
                    </p>
                    <p className="text-[11px] text-emerald-900/85 leading-relaxed">
                      {lang === "my"
                        ? "အမျိုးသမီးများအတွက် သင်တန်းလမ်းကြောင်း ၄ ခု (လက်တွေ့သင်ခန်းစာ ၁၂ ခု)၊ NiNi AI အင်တာဗျူးနှင့် Skill Passport၊ ကျွမ်းကျင်မှုကိုက်ညီမှုစစ်ဆေးခြင်း၊ ကြိုတင်ငွေတောင်းခံမှု Rule + AI စိစစ်ရေး၊ အမျိုးသမီးအလုပ်ရှင်ကဏ္ဍနှင့် အကြံဉာဏ်/လက်ရာမျှဝေရာ Community။"
                        : "4 women-focused skill tracks (12 rubric-checked lessons), AI-interview & inspectable Skill Passport, deterministic skill-gap matching, Rule + AI upfront-fee screening, Women Employer Mode, and full-CRUD Community."}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-4 space-y-1">
                    <p className="text-xs font-bold text-heading">
                      {lang === "my"
                        ? "အဆင့် ၂ — တိုးချဲ့မှုနှင့် လုံခြုံရေး ရှေ့လုပ်ငန်းစဉ်"
                        : "Phase 2 — Scale & Safeguarding Roadmap"}
                    </p>
                    <p className="text-[11px] text-[#6B5446] leading-relaxed">
                      {lang === "my"
                        ? "တရားဝင် eKYC နှင့် အလုပ်ရှင်အတည်ပြုစနစ်၊ KBZPay / WavePay လုံခြုံသောငွေပေးချေမှု၊ အင်တာနက်မလိုဘဲ လေ့လာနိုင်မည့် Offline PWA သင်ခန်းစာများ၊ မြန်မာဘာသာ AI အသံလမ်းညွှန်နှင့် ဘေးကင်းရေးစစ်ဆေးပြီးမှသာ ဖွင့်လှစ်မည့် လူကိုယ်တိုင်စောင့်ရှောက်မှုအလုပ်များ။"
                        : "Real eKYC & verified employer onboarding, KBZPay / WavePay escrow, offline PWA lesson packs, Cloud Myanmar voice mentor, and in-person caregiving only after professional safeguarding review."}
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN (4 cols — 01_Home.png Companion Cards) */}
            <aside className="lg:col-span-4 space-y-6">
              {/* My Garden Companion Card */}
              <div className="rounded-3xl bg-white p-6 border border-[#EFE2D2] shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    {lang === "my" ? "ကျွန်မ၏ ဥယျာဉ်" : "My Garden"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("grow")}
                    className="text-xs font-semibold text-[#C84B0E] inline-flex items-center gap-1 hover:underline"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="rounded-2xl bg-[#FFF6DF] border border-[#F2E4C8] p-4 relative flex items-center justify-center h-44">
                  <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {growthStage}
                  </span>
                  {isLowEndDevice ? (
                    <img
                      src={
                        STATIC_GROWTH_IMAGES[
                          Math.min(
                            STATIC_GROWTH_IMAGES.length - 1,
                            completedFlagshipCount
                          )
                        ]
                      }
                      alt={`Plant at ${growthStage}`}
                      width={144}
                      height={144}
                      loading="lazy"
                      className="w-36 h-36 object-contain"
                    />
                  ) : (
                    <FlowerGrowthCanvas
                      step={completedFlagshipCount}
                      totalSteps={FLAGSHIP_SKILL_IDS.length}
                      className="w-36 h-36"
                      ariaLabel={`3D plant at ${growthStage}`}
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-heading">
                      Online Shop Assistant
                    </span>
                    <span className="text-[#6B5446] tabular">
                      {completedFlagshipCount} of {FLAGSHIP_SKILL_IDS.length}{" "}
                      activities
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5E7D7] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-action transition-all duration-500"
                      style={{ width: `${Math.max(12, progressPercent)}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#6B5446]">
                    Up next · {lang === "my" ? nextTask.titleMy : nextTask.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTask(nextTask)}
                  className="w-full py-3 rounded-2xl bg-action text-white text-xs sm:text-sm font-semibold shadow-warm hover:opacity-95 btn-tactile"
                >
                  {lang === "my" ? "ဆက်လက်လေ့ကျင့်ရန်" : "Continue growing"}
                </button>
              </div>

              {/* Jobs For You Companion Card */}
              <div className="rounded-3xl bg-white p-6 border border-[#EFE2D2] shadow-card space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    {lang === "my" ? "သင့်အတွက် အလုပ်များ" : "Jobs for you"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("jobs")}
                    className="text-xs font-semibold text-[#C84B0E] inline-flex items-center gap-1 hover:underline"
                  >
                    <span>All jobs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-[#F2E4D4]">
                  {jobs.slice(0, 3).map((job) => {
                    const match = computeSkillMatch(
                      completedSkills,
                      job.requiredSkillIds
                    );
                    return (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => setActiveTab("jobs")}
                        className="w-full py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#FFF1DF] text-[#C84B0E] flex items-center justify-center shrink-0">
                            <Briefcase className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-heading truncate group-hover:text-[#C84B0E] transition">
                              {lang === "my" ? job.titleMy : job.title}
                            </p>
                            <p className="text-[11px] text-[#6B5446] truncate">
                              {job.employer} · {match.coveragePercent}% coverage
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#C84B0E] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* ================= TAB 2: EXPLORE (12 Real Women's Skill Lessons) ================= */}
        {activeTab === "explore" && (
          <ExploreTab
            lang={lang}
            completedSkills={completedSkills}
            passport={passport}
            onStartTask={(task) => setActiveTask(task)}
            onOpenGarden={() => setActiveTab("grow")}
          />
        )}

        {/* ================= TAB 3: MY GARDEN (10_My_Garden.png 2-Column Layout) ================= */}
        {activeTab === "grow" && (
          <div className="space-y-6 animate-view-enter">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em]">
                  {lang === "my" ? "ကျွန်မ၏ ဥယျာဉ်" : "My Garden"}
                </h1>
                <p className="text-sm text-[#6B5446] mt-1">
                  {lang === "my"
                    ? "မိမိအားလပ်ချိန်အတိုင်း လေ့လာပါ။ သင်ခန်းစာတစ်ခုပြီးတိုင်း သင့်အပင်ကြီးထွားလာမည်။"
                    : "Keep learning at your own pace. Each 15-minute activity helps your flagship skill plant grow."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("explore")}
                className="px-5 py-2.5 rounded-2xl bg-action text-white text-xs sm:text-sm font-semibold shadow-warm inline-flex items-center gap-2 hover:opacity-95 btn-tactile"
              >
                <Sprout className="w-4 h-4" />
                <span>{lang === "my" ? "သင်တန်းအားလုံးကြည့်ရန်" : "Explore all courses"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 3D Garden Card (10_My_Garden.png) */}
              <section className="lg:col-span-6 rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-6">
                <div className="rounded-2xl bg-[#FFF6DF] border border-[#F2E4C8] p-6 relative flex flex-col items-center justify-center">
                  <span className="absolute top-4 left-4 text-xs font-semibold px-3 py-1 rounded-full bg-[#FFEBD6] text-[#B84309]">
                    Online Shop Assistant
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGardenPreviewStep(null);
                      setGrowthReplayKey((k) => k + 1);
                    }}
                    className="absolute top-4 right-4 px-2.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-heading text-[11px] font-semibold shadow-sm inline-flex items-center gap-1 btn-tactile"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay</span>
                  </button>

                  {waterRippleKey > 0 && (
                    <span
                      key={waterRippleKey}
                      className="pointer-events-none absolute inset-12 rounded-full border-2 border-[#E65A0B]/45 animate-water-ripple"
                    />
                  )}
                  {isLowEndDevice ? (
                    <img
                      src={
                        STATIC_GROWTH_IMAGES[
                          Math.min(
                            STATIC_GROWTH_IMAGES.length - 1,
                            displayedGardenStep
                          )
                        ]
                      }
                      alt={`Plant at ${displayedGardenStageMeta.en}`}
                      width={256}
                      height={256}
                      loading="lazy"
                      className="w-64 h-64 object-contain"
                    />
                  ) : (
                    <FlowerGrowthCanvas
                      step={displayedGardenStep}
                      totalSteps={FLAGSHIP_SKILL_IDS.length}
                      replayTrigger={growthReplayKey}
                      showHint
                      className="w-full h-64 sm:h-72"
                      ariaLabel={`3D plant at ${displayedGardenStageMeta.en}`}
                    />
                  )}
                </div>

                <div className="text-center space-y-1">
                  <h2 className="font-serif text-2xl font-semibold text-heading">
                    {lang === "my"
                      ? displayedGardenStageMeta.my
                      : `${displayedGardenStageMeta.en}!`}
                  </h2>
                  <p className="text-xs text-[#6B5446]">
                    {completedFlagshipCount < FLAGSHIP_SKILL_IDS.length
                      ? `Complete "${nextTask.title}" to grow your plant to the next stage.`
                      : "Full Bloom reached! All 4 flagship skills are verified in your Skill Passport."}
                  </p>
                </div>

                {/* Horizontal Connected Stepper Dots (Exact 10_My_Garden.png) */}
                <div className="relative pt-2 pb-1 px-2">
                  <div className="absolute top-[17px] left-6 right-6 h-[2px] bg-[#F0DFCE]" />
                  <div
                    className="absolute top-[17px] left-6 h-[2px] bg-[#E65A0B] transition-all duration-500"
                    style={{
                      width: `${
                        (displayedGardenStep / (GROWTH_STAGES.length - 1)) * 88
                      }%`,
                    }}
                  />
                  <div className="relative flex items-center justify-between">
                    {GROWTH_STAGES.map((st) => {
                      const reached = st.step <= displayedGardenStep;
                      const active = st.step === displayedGardenStep;
                      return (
                        <button
                          key={st.step}
                          type="button"
                          onClick={() =>
                            setGardenPreviewStep(
                              st.step === completedFlagshipCount
                                ? null
                                : st.step
                            )
                          }
                          className="flex flex-col items-center gap-1.5 group"
                        >
                          <span
                            className={`w-4 h-4 rounded-full border-2 transition ${
                              reached
                                ? "bg-[#E65A0B] border-[#E65A0B]"
                                : "bg-[#F3E5D5] border-[#F3E5D5] group-hover:border-[#E68A4C]"
                            } ${active ? "ring-4 ring-[#FFEBD6]" : ""}`}
                          />
                          <span
                            className={`text-[11px] font-semibold ${
                              active ? "text-[#C84B0E]" : "text-[#7A5E4B]"
                            }`}
                          >
                            {lang === "my" ? st.my : st.en}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Right Learning Path Card (10_My_Garden.png) */}
              <section className="lg:col-span-6 rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-5">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-heading">
                    {lang === "my" ? "သင့်သင်ယူမှုလမ်းကြောင်း" : "Your learning path"}
                  </h2>
                  <span className="text-xs font-bold text-[#C84B0E] tabular">
                    {completedFlagshipCount} / {FLAGSHIP_SKILL_IDS.length}{" "}
                    activities
                  </span>
                </div>

                <div className="space-y-2.5">
                  {flagshipTasks.map((task) => {
                    const done = completedSkills.includes(task.skillId);
                    const isUpNext = !done && nextTask.id === task.id;
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => setActiveTask(task)}
                        className={`w-full text-left rounded-2xl p-4 flex items-center justify-between gap-4 transition btn-tactile ${
                          isUpNext
                            ? "bg-[#FFF3E3] border border-[#F0CFA8]"
                            : "bg-[#FFFDF9] hover:bg-[#FFF8EE] border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              done
                                ? "bg-[#FFEBD6] text-[#C84B0E]"
                                : "bg-[#FFF1DF] text-[#C84B0E]"
                            }`}
                          >
                            {done ? (
                              <Check className="w-4 h-4 stroke-[2.5]" />
                            ) : (
                              <BookOpen className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-heading truncate">
                              {lang === "my" ? task.titleMy : task.title}
                            </p>
                            <p className="text-xs text-[#6B5446]">
                              {done
                                ? "Completed · Verified in Skill Passport"
                                : isUpNext
                                ? `Up next · ${task.durationMinutes} min`
                                : `${task.dayRange} · ${task.durationMinutes} min`}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#C84B0E] shrink-0" />
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTask(nextTask)}
                    className="py-3 rounded-2xl bg-action text-white text-sm font-semibold shadow-warm hover:opacity-95 btn-tactile"
                  >
                    {lang === "my" ? "ဆက်လက်လေ့ကျင့်ရန်" : "Continue learning"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileModalSection("passport")}
                    className="py-3 rounded-2xl bg-[#FFEBD6] text-[#B84309] text-sm font-semibold hover:bg-[#FFE0C2] transition btn-tactile inline-flex items-center justify-center gap-2"
                  >
                    <BookMarked className="w-4 h-4" />
                    <span>Skill Passport ({passport.length})</span>
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ================= TAB 4: JOBS (Feature 4 + 14_Jobs / 17_Apply) ================= */}
        {activeTab === "jobs" && (
          <JobsTab
            lang={lang}
            currentUserId={currentUserId}
            accountRole={authUser?.role ?? profile.accountRole ?? "seeker"}
            profile={profile}
            authorName={currentAuthorName}
            jobs={jobs}
            completedSkills={completedSkills}
            passport={passport}
            applications={applications}
            savedJobIds={savedJobIds}
            reportedJobIds={reportedJobIds}
            screeningLog={screeningLog}
            onToggleSaveJob={handleToggleSaveJob}
            onReportJob={(jobId) => {
              setReportedJobIds((p) => [...p, jobId]);
              showToast(
                lang === "my"
                  ? "စစ်ဆေးရန် တိုင်ကြားပြီးပါပြီ"
                  : "Listing reported for safety review"
              );
            }}
            onOpenTaskBySkill={handleOpenTaskBySkill}
            onOpenEmployerModal={openEmployerPostPage}
            onOpenPassport={() => setProfileModalSection("passport")}
            onSubmitApplication={handleSubmitApplication}
          />
        )}

        {/* ================= TAB 5: COMMUNITY (Replaces Bloom Book, Full CRUD) ================= */}
        {activeTab === "community" && (
          <CommunityTab
            lang={lang}
            currentUserId={currentUserId}
            currentAuthorName={currentAuthorName}
            creations={creations}
            userReactions={userReactions}
            savedPostIds={savedPostIds}
            onCreatePost={() => openPostCreationPage(null)}
            onEditPost={(post) => openPostCreationPage(post)}
            onDeletePost={handleDeletePost}
            onToggleReaction={handleToggleReaction}
            onToggleSavePost={handleToggleSavePost}
            onAddComment={handleAddComment}
            onSendMessage={handleSendCommunityMessage}
            onOpenProfileSettings={(section = "settings") =>
              setProfileModalSection(section)
            }
          />
        )}
          </>
        )}
      </main>

      {/* MOBILE FLOATING BOTTOM NAV (< lg) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EFE2D2] shadow-nav px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-end justify-around"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            activeTab === item.id &&
            !showPostCreationModal &&
            !showEmployerModal;
          if (item.id === "grow") {
            return (
              <button
                key={item.id}
                onClick={() => navigateToTab("grow")}
                className="flex flex-col items-center -mt-6 btn-tactile"
                aria-label="My Garden"
              >
                <div className="w-14 h-14 rounded-full bg-sunrise text-white shadow-warm flex items-center justify-center border-4 border-[#FFF9F1]">
                  <Sprout className="w-6 h-6 stroke-[2.2]" />
                </div>
                <span
                  className={`text-[11px] font-bold mt-0.5 ${
                    active ? "text-[#C84B0E]" : "text-[#7A5E4B]"
                  }`}
                >
                  {lang === "my" ? item.my : "Garden"}
                </span>
              </button>
            );
          }
          return (
            <button
              key={item.id}
              onClick={() => navigateToTab(item.id)}
              className={`min-w-[48px] flex flex-col items-center gap-0.5 py-1 ${
                active ? "text-[#C84B0E]" : "text-[#7A5E4B]"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold">
                {lang === "my" ? item.my : item.en}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ==================== MODALS ==================== */}
      {activeTask && (
        <PracticeLabModal
          task={activeTask}
          lang={lang}
          demoMode={demoMode}
          onClose={() => setActiveTask(null)}
          onAssessmentComplete={handleAssessmentComplete}
        />
      )}

      {showAuthModal && (
        <AuthModal
          lang={lang}
          onClose={() => setShowAuthModal(false)}
          onSuccess={(user) => {
            if (!getSupabaseClient()) {
              try {
                localStorage.setItem(LS_KEY_LOCAL_AUTH, JSON.stringify(user));
              } catch {
                // ignore
              }
            }
            setAuthUser(user);
            setShowAuthModal(false);
            showToast(
              lang === "my"
                ? `ကြိုဆိုပါတယ် ${user.displayName} (${
                    user.role === "employer" ? "အလုပ်ရှင်" : "အလုပ်ရှာဖွေသူ"
                  })`
                : `Welcome, ${user.displayName} (${
                    user.role === "employer" ? "Employer" : "Job Seeker"
                  })`
            );
          }}
        />
      )}

      {profileModalSection && (
        <ProfileSettingsModal
          lang={lang}
          profile={profile}
          authUser={authUser}
          passport={passport}
          myPosts={myCommunityPosts}
          savedPosts={savedCommunityPosts}
          applications={applications}
          initialSection={profileModalSection}
          onClose={() => setProfileModalSection(null)}
          onUpdateProfile={handleUpdateProfile}
          onCopyPassportLink={handleCopyPassportLink}
          onStartPassportInterview={() =>
            setNiniTrigger((prev) => ({
              mode: "passport_interview",
              seq: (prev?.seq ?? 0) + 1,
            }))
          }
          onEditPost={(post) => {
            openPostCreationPage(post);
          }}
          onDeletePost={handleDeletePost}
          onToggleSavePost={handleToggleSavePost}
        />
      )}

      {/* FLOATING NINI AI CONVERSATIONAL CHATBOT + SKILL PASSPORT INTERVIEW */}
      <FloatingNiNiAssistant
        lang={lang}
        demoMode={demoMode}
        userName={currentAuthorName}
        completedSkills={completedSkills}
        jobs={jobs}
        externalTrigger={niniTrigger}
        onSavePassportEntry={handleAssessmentComplete}
        onOpenJobs={() => setActiveTab("jobs")}
        onOpenTaskBySkill={handleOpenTaskBySkill}
        onOpenPassport={() => setProfileModalSection("passport")}
      />
    </div>
  );
}
