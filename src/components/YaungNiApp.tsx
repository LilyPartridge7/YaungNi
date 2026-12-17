"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookMarked,
  Briefcase,
  CakeSlice,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Droplets,
  Flag,
  Heart,
  Home,
  LogIn,
  LogOut,
  Palette,
  PauseCircle,
  PlayCircle,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  User,
  X,
} from "lucide-react";
import {
  CURATED_TASKS,
  DEMO_MA_AYE_PROFILE,
  INITIAL_JOBS,
  INITIAL_PASSPORT_ENTRIES,
  LATEST_CREATIONS,
  SKILL_LABELS,
  computeSkillMatch,
} from "@/lib/catalog";
import { getSupabaseClient } from "@/lib/supabase";
import {
  CommunityCreation,
  JobListing,
  Language,
  MicroTask,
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
import { FlowerGrowthCanvas } from "./FlowerGrowthCanvas";

type TabId = "home" | "explore" | "grow" | "jobs" | "profile";

const CATEGORIES: Array<{
  id: string;
  labelEn: string;
  labelMy: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "all", labelEn: "All", labelMy: "အားလုံး", icon: Sparkles },
  { id: "Online Shop", labelEn: "Shop", labelMy: "အွန်လိုင်းဆိုင်", icon: ShoppingBag },
  { id: "Baking", labelEn: "Baking", labelMy: "မုန့်ဖုတ်", icon: CakeSlice },
  { id: "Crafts", labelEn: "Crafts", labelMy: "လက်မှု", icon: Scissors },
  { id: "Photo", labelEn: "Photo", labelMy: "ဓာတ်ပုံ", icon: Camera },
  { id: "Art", labelEn: "Art", labelMy: "အနုပညာ", icon: Palette },
];

const GROWTH_STAGES = [
  { step: 0, en: "Seed", my: "မျိုးစေ့" },
  { step: 1, en: "Sprout", my: "အညှောင့်" },
  { step: 2, en: "Leaves", my: "အရွက်" },
  { step: 3, en: "Bud", my: "အဖူး" },
  { step: 4, en: "Full Bloom", my: "ပွင့်လန်း" },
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

function getCreationIcon(tag: string) {
  const t = tag.toLowerCase();
  if (t.includes("bak")) return CakeSlice;
  if (t.includes("craft")) return Scissors;
  if (t.includes("photo")) return Camera;
  if (t.includes("art")) return Palette;
  return ShoppingBag;
}

export function YaungNiApp() {
  const searchParams = useSearchParams();
  const [lang, setLang] = useState<Language>("en");
  const [demoMode, setDemoMode] = useState<boolean>(false);
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabId>("home");

  const [profile, setProfile] = useState<UserProfile>(DEMO_MA_AYE_PROFILE);
  const [customName, setCustomName] = useState("");
  const [welcomePose, setWelcomePose] = useState<NiNiPose>("welcome");
  const [welcomeLine, setWelcomeLine] = useState<{ en: string; my: string }>({
    en: "Tap me to say hi!",
    my: "နှုတ်ဆက်ဖို့ ကျွန်မကို နှိပ်ပါ!",
  });
  const [gardenPreviewStep, setGardenPreviewStep] = useState<number | null>(null);
  const [waterRippleKey, setWaterRippleKey] = useState<number>(0);

  const [passport, setPassport] = useState<SkillPassportEntry[]>(
    INITIAL_PASSPORT_ENTRIES
  );
  const [jobs, setJobs] = useState<JobListing[]>(INITIAL_JOBS);
  const [creations, setCreations] = useState<CommunityCreation[]>(LATEST_CREATIONS);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [likedIds, setLikedIds] = useState<string[]>(["c1"]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [notifiedTracks, setNotifiedTracks] = useState<string[]>([]);
  const [selectedCreation, setSelectedCreation] = useState<CommunityCreation | null>(
    null
  );

  const [authUser, setAuthUser] = useState<{
    id: string;
    email: string;
    displayName: string;
  } | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingPostCreation, setPendingPostCreation] = useState(false);
  const [showPostCreationModal, setShowPostCreationModal] = useState(false);
  const [applications, setApplications] = useState<SubmittedApplication[]>([]);
  const [reportedJobIds, setReportedJobIds] = useState<string[]>([]);

  const [niniNote, setNiniNote] = useState<{ en: string; my: string }>({
    en: "Four calm 15-minute blocks a day fit around your schedule.",
    my: "တစ်နေ့ ၁၅ မိနစ် × ၄ ကြိမ်ဖြင့် မိမိအားလပ်ချိန်အတိုင်း လေ့လာပါ။",
  });

  const [jobFilter, setJobFilter] = useState<
    "all" | "remote" | "part_time" | "saved"
  >("all");
  const [jobSearch, setJobSearch] = useState("");
  const [activeTask, setActiveTask] = useState<MicroTask | null>(null);
  const [showEmployerModal, setShowEmployerModal] = useState(false);
  const [applyPreviewJob, setApplyPreviewJob] = useState<JobListing | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [growthReplayKey, setGrowthReplayKey] = useState(0);

  // Silent URL query override if explicitly passed; never shown as a UI badge
  useEffect(() => {
    const qDemo = searchParams.get("demo");
    if (qDemo === "1" || qDemo === "true") setDemoMode(true);
    else if (qDemo === "0" || qDemo === "false") setDemoMode(false);
  }, [searchParams]);

  // Automatically adapt internal device hint to the actual viewport — never ask the user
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

  useEffect(() => {
    fetch("/api/jobs")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.jobs) && data.jobs.length > 0) setJobs(data.jobs);
      })
      .catch(() => {});

    fetch("/api/creations")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.creations) && data.creations.length > 0) {
          setCreations(data.creations);
        }
      })
      .catch(() => {});

    const supabase = getSupabaseClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const metaName =
          typeof data.user.user_metadata?.display_name === "string"
            ? data.user.user_metadata.display_name
            : data.user.email?.split("@")[0] || "Creator";
        setAuthUser({
          id: data.user.id,
          email: data.user.email || "",
          displayName: metaName,
        });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const metaName =
          typeof session.user.user_metadata?.display_name === "string"
            ? session.user.user_metadata.display_name
            : session.user.email?.split("@")[0] || "Creator";
        setAuthUser({
          id: session.user.id,
          email: session.user.email || "",
          displayName: metaName,
        });
      } else {
        setAuthUser(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const completedSkills = profile.completedSkillIds;
  const progressPercent = Math.round(
    (completedSkills.length / CURATED_TASKS.length) * 100
  );
  const currentStageMeta =
    GROWTH_STAGES[
      Math.min(GROWTH_STAGES.length - 1, completedSkills.length)
    ] ?? GROWTH_STAGES[0];
  const growthStage = lang === "my" ? currentStageMeta.my : currentStageMeta.en;

  const displayedGardenStep =
    gardenPreviewStep !== null ? gardenPreviewStep : completedSkills.length;
  const displayedGardenStageMeta =
    GROWTH_STAGES[
      Math.min(GROWTH_STAGES.length - 1, displayedGardenStep)
    ] ?? GROWTH_STAGES[0];

  const nextTask = useMemo(() => {
    return (
      CURATED_TASKS.find((t) => !completedSkills.includes(t.skillId)) ??
      CURATED_TASKS[0]
    );
  }, [completedSkills]);

  const filteredCreations = useMemo(() => {
    if (activeCategory === "all") return creations;
    return creations.filter((item) =>
      item.tag.toLowerCase().includes(activeCategory.toLowerCase())
    );
  }, [creations, activeCategory]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (jobFilter === "saved" && !savedJobIds.includes(job.id)) return false;
      if (
        jobFilter !== "all" &&
        jobFilter !== "saved" &&
        job.workType !== jobFilter
      ) {
        return false;
      }
      if (jobSearch.trim()) {
        const q = jobSearch.toLowerCase();
        return (
          job.title.toLowerCase().includes(q) ||
          job.employer.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [jobs, jobFilter, jobSearch, savedJobIds]);

  const handleRequestShareCreation = () => {
    if (authUser) {
      setShowPostCreationModal(true);
    } else {
      setPendingPostCreation(true);
      setShowAuthModal(true);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    setAuthUser(null);
    showToast(lang === "my" ? "အကောင့်ထွက်ပြီးပါပြီ" : "Signed out");
  };

  const handleFinishOnboarding = async () => {
    if (customName.trim()) {
      setProfile((prev) => ({
        ...prev,
        name: customName.trim(),
        nameMy: customName.trim(),
      }));
    }
    setHasOnboarded(true);
    setActiveTab("home");
    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dailyTotalMinutes: profile.dailyTotalMinutes,
          uninterruptedBlockMinutes: profile.uninterruptedBlockMinutes,
          device: profile.device,
          demoMode,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setNiniNote({
          en: data.niniGreetingEn,
          my: data.niniGreetingMy,
        });
      }
    } catch {
      // Keep default note
    }
  };

  const handleAssessmentComplete = (entry: SkillPassportEntry) => {
    setPassport((prev) => [
      entry,
      ...prev.filter((p) => p.skillId !== entry.skillId),
    ]);
    if (entry.passed && !profile.completedSkillIds.includes(entry.skillId)) {
      setProfile((prev) => ({
        ...prev,
        completedSkillIds: [...prev.completedSkillIds, entry.skillId],
      }));
      setGardenPreviewStep(null);
      setWaterRippleKey((k) => k + 1);
      showToast(
        lang === "my"
          ? "Bloom Book တွင်သိမ်းပြီး — အပင်ကြီးထွားလာပြီ။"
          : "Plant watered. Bloom Book updated."
      );
    }
  };

  const handleJobPublished = async (newJob: JobListing) => {
    setJobs((prev) => [newJob, ...prev]);
    try {
      await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJob),
      });
    } catch {
      // Local state already updated
    }
  };

  const handleOpenTaskBySkill = (skillId: SkillId) => {
    const task = CURATED_TASKS.find((t) => t.skillId === skillId);
    if (task) {
      setActiveTab("grow");
      setActiveTask(task);
    }
  };

  const handleSubmitApplication = async (job: JobListing) => {
    const match = computeSkillMatch(completedSkills, job.requiredSkillIds);
    const app: SubmittedApplication = {
      id: `app-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      employer: job.employer,
      sharedSkillIds: match.matched,
      coveragePercent: match.coveragePercent,
      submittedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isSimulated: false,
    };
    setApplications((prev) => [app, ...prev]);
    setApplyPreviewJob(null);
    showToast(lang === "my" ? "လျှောက်လွှာပေးပို့ပြီးပါပြီ" : "Application sent");
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(app),
      });
    } catch {
      // Offline resilient
    }
  };

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSaveJob = (id: string) => {
    const isSaved = savedJobIds.includes(id);
    setSavedJobIds((prev) =>
      isSaved ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(
      isSaved
        ? lang === "my"
          ? "သိမ်းထားမှု ဖယ်ရှားပြီး"
          : "Removed from saved"
        : lang === "my"
        ? "အလုပ်သိမ်းဆည်းပြီး"
        : "Saved to bookmarks"
    );
  };

  const handleCopyBloomLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard may be restricted
    }
    showToast(
      lang === "my" ? "Bloom Book လင့်ခ်ကူးယူပြီး" : "Bloom Book link copied"
    );
  };

  const navItems: Array<{
    id: TabId;
    en: string;
    my: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "home", en: "Home", my: "ပင်မ", icon: Home },
    { id: "explore", en: "Explore", my: "ရှာဖွေ", icon: Compass },
    { id: "grow", en: "My Garden", my: "ဥယျာဉ်", icon: Sprout },
    { id: "jobs", en: "Job Offers", my: "အလုပ်", icon: Briefcase },
    { id: "profile", en: "Bloom Book", my: "မှတ်တမ်း", icon: User },
  ];

  const handleTapWelcomeMascot = () => {
    const idx = WELCOME_EMOTIONS.findIndex((e) => e.pose === welcomePose);
    const next = WELCOME_EMOTIONS[(idx + 1) % WELCOME_EMOTIONS.length];
    setWelcomePose(next.pose);
    setWelcomeLine({ en: next.lineEn, my: next.lineMy });
  };

  // ==================== INTERACTIVE MASCOT WELCOME SCREEN ====================
  if (!hasOnboarded) {
    return (
      <div className="min-h-dvh sunrise-mesh flex flex-col justify-between">
        {/* Minimal top bar */}
        <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-5 pb-2 flex items-center justify-between">
          <img
            src="/images/logo.png"
            alt="YAUNG NI"
            className="h-10 sm:h-11 w-auto object-contain"
          />
          <button
            onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
            className="text-xs font-semibold text-heading bg-white/85 backdrop-blur px-3.5 py-1.5 rounded-full border border-[#EEDBC6] hover:bg-white transition btn-tactile"
          >
            {lang === "en" ? "မြန်မာ" : "English"}
          </button>
        </header>

        {/* Responsive editorial split — automatically adapts to screen width */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Interactive Borderless Mascot (NO background box, NO flower) */}
          <section className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center justify-center gap-4">
            {/* Floating reaction speech bubble */}
            <div
              key={`${welcomePose}-${welcomeLine.en}`}
              className="px-4 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-[#EEDBC6] shadow-card text-xs sm:text-sm font-semibold text-heading animate-view-enter"
            >
              {lang === "my" ? welcomeLine.my : welcomeLine.en}
            </div>

            <NiNiAvatar
              pose={welcomePose}
              size="xl"
              alt="NiNi interactive mascot"
              onClick={handleTapWelcomeMascot}
              onHoverChange={(hovered) => {
                if (hovered && welcomePose === "welcome") {
                  setWelcomePose("heart");
                  setWelcomeLine({
                    en: customName.trim()
                      ? `Nice to meet you, ${customName.trim()}!`
                      : "So glad you're here!",
                    my: customName.trim()
                      ? `တွေ့ရတာဝမ်းသာပါတယ် ${customName.trim()}!`
                      : "တွေ့ရတာ အရမ်းဝမ်းသာပါတယ်!",
                  });
                }
              }}
            />

            {/* Direct emotion triggers */}
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {WELCOME_EMOTIONS.map((em) => {
                const active = welcomePose === em.pose;
                return (
                  <button
                    key={em.pose}
                    type="button"
                    onClick={() => {
                      setWelcomePose(em.pose);
                      setWelcomeLine({ en: em.lineEn, my: em.lineMy });
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition btn-tactile ${
                      active
                        ? "bg-[#123955] text-white shadow-sm"
                        : "bg-white/75 text-[#5C4435] hover:bg-white border border-[#EEDBC6]"
                    }`}
                  >
                    {lang === "my" ? em.labelMy : em.labelEn}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Clean, low-text personal rhythm setup */}
          <section className="lg:col-span-6 order-2 lg:order-1 space-y-7 max-w-lg mx-auto lg:mx-0 w-full">
            <div className="space-y-2.5">
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-heading tracking-[-0.025em] leading-[1.1]">
                {lang === "my"
                  ? "အချိန်တိုလေးများမှ လက်တွေ့အခွင့်အလမ်းဆီသို့"
                  : "Small moments. Real skills. New opportunities."}
              </h1>
              <p className="text-sm sm:text-base text-[#5C4435]">
                {lang === "my"
                  ? "သင့်အားလပ်ချိန်အတိုင်း ရွေးချယ်ပြီး စတင်လိုက်ပါ။"
                  : "Pick your daily rhythm and start growing."}
              </p>
            </div>

            <div className="space-y-5">
              {/* Optional name input — NiNi smiles and greets by name */}
              <input
                value={customName}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomName(val);
                  if (val.trim()) {
                    setWelcomePose("heart");
                    setWelcomeLine({
                      en: `Nice to meet you, ${val.trim()}!`,
                      my: `တွေ့ရတာဝမ်းသာပါတယ် ${val.trim()}!`,
                    });
                  }
                }}
                placeholder={lang === "my" ? "သင့်အမည် (ရွေးချယ်)" : "Your name (optional)"}
                className="w-full rounded-2xl bg-white/90 border border-[#E3CCB4] px-4 py-3 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E] shadow-sm"
              />

              {/* Daily goal pills */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-heading inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand-link" />
                  {lang === "my" ? "တစ်နေ့တာ အချိန်" : "Daily goal"}
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {[30, 60, 90].map((mins) => {
                    const active = profile.dailyTotalMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          setProfile((p) => ({ ...p, dailyTotalMinutes: mins }));
                          setWelcomePose("sprout");
                          setWelcomeLine({
                            en: `${mins}m a day — wonderful pace!`,
                            my: `တစ်နေ့ ${mins} မိနစ် — အရမ်းကောင်းပါတယ်!`,
                          });
                        }}
                        className={`py-2.5 rounded-2xl text-sm font-semibold border transition btn-tactile tabular ${
                          active
                            ? "bg-highlight border-[#E2A878] text-heading shadow-sm"
                            : "bg-white/85 border-[#EEDBC6] text-[#5C4435] hover:bg-white"
                        }`}
                      >
                        {mins}m
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Focus block pills */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-heading">
                  {lang === "my" ? "တစ်ကြိမ်လေ့လာချိန်" : "Session size"}
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {[15, 30].map((block) => {
                    const active = profile.uninterruptedBlockMinutes === block;
                    return (
                      <button
                        key={block}
                        type="button"
                        onClick={() => {
                          setProfile((p) => ({
                            ...p,
                            uninterruptedBlockMinutes: block,
                          }));
                          setWelcomePose("read");
                          setWelcomeLine({
                            en: `${block}-min calm sessions ready.`,
                            my: `${block} မိနစ်စာ သင်ခန်းစာများ အသင့်ပါ။`,
                          });
                        }}
                        className={`py-2.5 rounded-2xl text-sm font-semibold border transition btn-tactile tabular ${
                          active
                            ? "bg-highlight border-[#E2A878] text-heading shadow-sm"
                            : "bg-white/85 border-[#EEDBC6] text-[#5C4435] hover:bg-white"
                        }`}
                      >
                        {block} min
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-1 flex items-center gap-4">
              <button
                onClick={handleFinishOnboarding}
                onMouseEnter={() => {
                  setWelcomePose("celebrate");
                  setWelcomeLine({
                    en: "Let's grow together!",
                    my: "အတူတူ စတင်ကြစို့!",
                  });
                }}
                className="px-7 py-3.5 rounded-full bg-action text-white font-semibold text-sm shadow-warm hover:opacity-95 btn-tactile inline-flex items-center justify-center gap-2"
              >
                <span>
                  {lang === "my" ? "စတင်စိုက်ပျိုးရန်" : "Start Growing"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        </main>

        <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 pb-5 text-xs text-[#7A5E4B] flex items-center justify-between">
          <span>Learn · Prove · Earn</span>
          <span>YAUNG NI</span>
        </footer>
      </div>
    );
  }

  // ==================== MAIN RESPONSIVE WORKSPACE ====================
  return (
    <div className="min-h-dvh flex bg-[#FFF8EE]">
      {/* DESKTOP LEFT RAIL (lg+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 bg-[#FFFDF9] border-r border-[#EEDBC6] px-5 py-6 justify-between sticky top-0 h-dvh">
        <div className="space-y-8">
          <button
            onClick={() => setActiveTab("home")}
            className="px-2 flex items-center"
            aria-label="YAUNG NI Home"
          >
            <img src="/images/logo.png" alt="YAUNG NI" className="h-10 w-auto" />
          </button>

          <nav className="space-y-1" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition btn-tactile ${
                    active
                      ? "bg-[#FFF1DF] text-heading shadow-sm"
                      : "text-[#5C4435] hover:bg-[#FFF8EE] hover:text-heading"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] ${
                      active ? "text-brand-link" : "text-[#8A6D5A]"
                    }`}
                  />
                  <span>{lang === "my" ? item.my : item.en}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact NiNi Progress Strip */}
          <button
            onClick={() => setActiveTab("grow")}
            className="w-full text-left pt-5 border-t border-[#F2E4D4] flex items-center gap-3 px-1 group"
          >
            <NiNiAvatar
              pose={progressPercent === 100 ? "celebrate" : "sprout"}
              size="sm"
              alt="NiNi"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-heading truncate group-hover:text-brand-link transition">
                {authUser?.displayName || (lang === "my" ? profile.nameMy : profile.name)}
              </p>
              <p className="text-xs text-brand-link font-medium tabular">
                {growthStage} · {completedSkills.length}/{CURATED_TASKS.length}
              </p>
            </div>
          </button>
        </div>

        {/* Clean Utility Footer */}
        <div className="space-y-2.5 pt-4 border-t border-[#F2E4D4]">
          {authUser ? (
            <button
              onClick={handleSignOut}
              className="w-full py-2 px-3 rounded-xl bg-[#FFF8EE] hover:bg-[#FFF1DF] text-xs font-semibold text-heading flex items-center justify-between transition"
            >
              <span className="truncate">{authUser.displayName}</span>
              <LogOut className="w-3.5 h-3.5 text-brand-link shrink-0" />
            </button>
          ) : (
            <button
              onClick={() => {
                setPendingPostCreation(false);
                setShowAuthModal(true);
              }}
              className="w-full py-2 px-3 rounded-xl bg-[#FFF8EE] hover:bg-[#FFF1DF] text-xs font-semibold text-heading flex items-center justify-center gap-1.5 transition"
            >
              <LogIn className="w-3.5 h-3.5 text-brand-link" />
              <span>{lang === "my" ? "အကောင့်ဝင်ရန်" : "Sign In"}</span>
            </button>
          )}

          <button
            onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
            className="w-full py-2 rounded-xl border border-[#EEDBC6] bg-white text-xs font-semibold text-heading hover:bg-[#FFF8EE] transition"
          >
            {lang === "en" ? "မြန်မာဘာသာ" : "Switch to English"}
          </button>
        </div>
      </aside>

      {/* CONTENT COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* MOBILE & TABLET HEADER (< lg) */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3 bg-[#FFF8EE]/90 backdrop-blur-md border-b border-[#EEDBC6]">
          <button onClick={() => setActiveTab("home")} aria-label="Home">
            <img src="/images/logo.png" alt="YAUNG NI" className="h-9 w-auto" />
          </button>
          <div className="flex items-center gap-1.5">
            {authUser ? (
              <button
                onClick={handleSignOut}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-full bg-white border border-[#EEDBC6] text-heading flex items-center gap-1 max-w-[120px]"
              >
                <span className="truncate">{authUser.displayName}</span>
                <LogOut className="w-3 h-3 text-brand-link shrink-0" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setPendingPostCreation(false);
                  setShowAuthModal(true);
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-[#EEDBC6] text-heading"
              >
                {lang === "my" ? "ဝင်ရန်" : "Sign In"}
              </button>
            )}
            <button
              onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
              className="text-xs font-semibold text-heading bg-white px-3 py-1.5 rounded-full border border-[#EEDBC6]"
            >
              {lang === "en" ? "မြန်မာ" : "EN"}
            </button>
          </div>
        </header>

        {/* Toast */}
        {toast && (
          <div
            role="status"
            className="fixed top-5 right-5 z-50 rounded-2xl bg-[#123955] text-white text-xs font-medium px-4 py-3 shadow-xl flex items-center gap-2 animate-view-enter"
          >
            <Sparkles className="w-4 h-4 text-[#FFAC00] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* MAIN STAGE */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 lg:pt-10 pb-28 lg:pb-14 space-y-10">
          {/* ================= TAB 1: HOME ================= */}
          {activeTab === "home" && (
            <div className="space-y-10 animate-view-enter">
              {/* Asymmetric Interactive 3D Hero Grid */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Primary 3D Living Garden Card (7 cols) */}
                <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#FFF3D4] via-[#FFE2C6] to-[#F3E6CE] p-6 sm:p-8 border border-[#EBD1B5] flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
                  <div className="space-y-3.5 max-w-md z-10 w-full">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/85 text-heading border border-[#EEDBC6] tabular">
                        {growthStage} · {completedSkills.length}/{CURATED_TASKS.length}
                      </span>
                    </div>

                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading tracking-[-0.02em] leading-tight">
                      {lang === "my"
                        ? "Online Shop မျိုးစေ့"
                        : "Online Shop Seed"}
                    </h1>

                    <p className="text-sm text-[#5C4435] leading-relaxed">
                      {lang === "my"
                        ? `နောက်တစ်ဆင့် — ${nextTask.titleMy}`
                        : `Next: ${nextTask.title} (${nextTask.durationMinutes} min)`}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center gap-2.5">
                      <button
                        onClick={() => setActiveTask(nextTask)}
                        className="px-5 py-2.5 rounded-full bg-action text-white text-xs sm:text-sm font-semibold shadow-warm inline-flex items-center gap-2 hover:opacity-95 btn-tactile"
                      >
                        <Droplets className="w-4 h-4" />
                        <span>
                          {lang === "my" ? "ရေလောင်းလေ့ကျင့်ရန်" : "Practice Next"}
                        </span>
                      </button>
                      <button
                        onClick={() => setActiveTab("grow")}
                        className="px-4 py-2.5 rounded-full bg-white/85 text-heading text-xs sm:text-sm font-semibold border border-[#EEDBC6] hover:bg-white btn-tactile inline-flex items-center gap-1"
                      >
                        <span>{lang === "my" ? "ဥယျာဉ်ကြည့်" : "3D Garden"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="relative w-44 h-44 sm:w-52 sm:h-52 shrink-0 flex items-center justify-center">
                    {waterRippleKey > 0 && (
                      <span
                        key={waterRippleKey}
                        className="pointer-events-none absolute inset-6 rounded-full border-2 border-[#E65A0B]/50 animate-water-ripple"
                      />
                    )}
                    <FlowerGrowthCanvas
                      step={completedSkills.length}
                      totalSteps={CURATED_TASKS.length}
                      showHint
                      className="w-full h-full"
                      ariaLabel={`Interactive 3D plant at ${growthStage} stage`}
                    />
                  </div>
                </div>

                {/* Right Companion Panel (5 cols) */}
                <div className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-7 border border-[#EEDBC6] shadow-card flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <h2 className="font-serif text-xl font-semibold text-heading">
                        {lang === "my" ? "သင့်တိုးတက်မှု" : "Your rhythm"}
                      </h2>
                      <p className="text-sm text-[#5C4435] leading-relaxed">
                        {lang === "my" ? niniNote.my : niniNote.en}
                      </p>
                    </div>
                    <NiNiAvatar
                      pose={progressPercent === 100 ? "celebrate" : "sprout"}
                      size="sm"
                      alt="NiNi"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs font-semibold text-heading tabular">
                      <span>{growthStage}</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F5E7D7] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-action transition-all duration-700"
                        style={{ width: `${Math.max(12, progressPercent)}%` }}
                      />
                    </div>
                    {/* Interactive milestone dots */}
                    <div className="flex items-center justify-between pt-1">
                      {CURATED_TASKS.map((t, idx) => {
                        const done = completedSkills.includes(t.skillId);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveTask(t)}
                            title={lang === "my" ? t.titleMy : t.title}
                            className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full transition btn-tactile ${
                              done
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-[#FFF8EE] text-[#7A5E4B] border border-[#EEDBC6] hover:border-[#E2A878]"
                            }`}
                          >
                            {done ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <span>{idx + 1}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F2E4D4] flex items-center justify-between text-xs font-semibold">
                    <button
                      onClick={() => setActiveTab("profile")}
                      className="text-heading hover:text-brand-link inline-flex items-center gap-1.5 transition"
                    >
                      <BookMarked className="w-4 h-4 text-brand-link" />
                      <span className="tabular">Bloom Book ({passport.length})</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("jobs")}
                      className="text-brand-link hover:underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>{lang === "my" ? "အလုပ်များ" : "Job matches"}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Interactive Community Creations with Live Category Filter */}
              <section className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-heading">
                    {lang === "my" ? "Community လက်ရာများ" : "Community showcase"}
                  </h2>
                  <button
                    onClick={handleRequestShareCreation}
                    className="px-4 py-2 rounded-full bg-action text-white text-xs font-semibold shadow-warm inline-flex items-center gap-1.5 hover:opacity-95 btn-tactile"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === "my" ? "လက်ရာတင်ရန်" : "Share Creation"}</span>
                  </button>
                </div>

                {/* Interactive Filter Chips */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const active = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition btn-tactile ${
                          active
                            ? "bg-[#123955] text-white border-[#123955]"
                            : "bg-white border-[#EEDBC6] text-[#5C4435] hover:bg-[#FFF1DF]"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{lang === "my" ? cat.labelMy : cat.labelEn}</span>
                      </button>
                    );
                  })}
                </div>

                {filteredCreations.length === 0 ? (
                  <div className="rounded-3xl bg-white border border-[#EEDBC6] p-8 text-center space-y-3">
                    <p className="text-sm text-[#5C4435]">
                      {lang === "my"
                        ? "ဤကဏ္ဍတွင် လက်ရာမရှိသေးပါ။ ပထမဆုံးတင်သူဖြစ်လိုက်ပါ။"
                        : "No creations in this category yet. Be the first to share."}
                    </p>
                    <button
                      onClick={handleRequestShareCreation}
                      className="px-4 py-2 rounded-full bg-action text-white text-xs font-semibold shadow-warm btn-tactile"
                    >
                      {lang === "my" ? "လက်ရာတင်ရန်" : "Share Creation"}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredCreations.map((item) => {
                      const Icon = getCreationIcon(item.tag);
                      const liked = likedIds.includes(item.id);
                      return (
                        <article
                          key={item.id}
                          onClick={() => setSelectedCreation(item)}
                          className="cursor-pointer rounded-3xl bg-white border border-[#EEDBC6] shadow-card overflow-hidden card-lift flex flex-col group"
                        >
                          <div className="h-36 bg-gradient-to-br from-[#FFF3D4] via-[#FFE2C9] to-[#FDEBD8] flex items-center justify-center relative">
                            <div className="w-16 h-16 rounded-2xl bg-white/90 border border-[#F0D6BC] flex items-center justify-center text-brand-link shadow-sm group-hover:scale-105 transition-transform duration-200">
                              <Icon className="w-8 h-8 stroke-[1.6]" />
                            </div>
                            <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/90 text-heading">
                              {item.tag}
                            </span>
                            <button
                              type="button"
                              aria-label="Like creation"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLike(item.id);
                              }}
                              className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition btn-tactile ${
                                liked
                                  ? "bg-[#E65A0B] text-white shadow-sm"
                                  : "bg-white/90 text-[#7A5E4B] hover:text-[#E65A0B]"
                              }`}
                            >
                              <Heart
                                className={`w-4 h-4 ${liked ? "fill-current" : ""}`}
                              />
                            </button>
                          </div>
                          <div className="p-4 flex items-start justify-between gap-3 flex-1">
                            <div className="min-w-0 space-y-0.5">
                              <h3 className="font-serif text-base font-semibold text-heading truncate">
                                {lang === "my" ? item.titleMy : item.title}
                              </h3>
                              <p className="text-xs text-[#7A5E4B] truncate">
                                {item.creator}
                              </p>
                              {item.caption && (
                                <p className="text-xs text-[#5C4435] pt-1 line-clamp-2">
                                  {item.caption}
                                </p>
                              )}
                            </div>
                            <span className="text-xs font-bold text-brand-link shrink-0 tabular">
                              {item.price}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ================= TAB 2: EXPLORE ================= */}
          {activeTab === "explore" && (
            <div className="space-y-8 animate-view-enter">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EEDBC6]">
                <div className="flex items-center gap-4">
                  <NiNiAvatar pose="welcome" size="md" alt="NiNi" />
                  <div>
                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading">
                      {lang === "my" ? "လမ်းကြောင်းများ" : "Skill tracks"}
                    </h1>
                    <p className="text-sm text-[#5C4435] mt-0.5">
                      {lang === "my"
                        ? "သင်ခန်းစာ ၄ ခု ရေလောင်းပြီး Bloom Book ဖွင့်ပါ။"
                        : "Water 4 short activities to bloom your Skill Passport."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="rounded-3xl bg-white p-6 border-2 border-[#E2A878] shadow-card flex flex-col justify-between gap-5 card-lift">
                  <div className="space-y-3">
                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {lang === "my" ? "လက်ရှိဖွင့်ထားသည်" : "Available Now"}
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-heading">
                      Online Shop Assistant
                    </h2>
                    <p className="text-sm text-[#5C4435]">
                      4 micro-tasks · 15 min/day
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(Object.keys(SKILL_LABELS) as SkillId[]).map((sid) => (
                        <span
                          key={sid}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#FFF8EE] text-[#5C4435] border border-[#EEDBC6]"
                        >
                          {lang === "my"
                            ? SKILL_LABELS[sid].my
                            : SKILL_LABELS[sid].en}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab("grow")}
                    className="w-full py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm btn-tactile"
                  >
                    {lang === "my" ? "ဥယျာဉ်ဖွင့်ရန်" : "Open My Garden"}
                  </button>
                </div>

                {[
                  {
                    id: "baking",
                    title: "Home Baking Storefront",
                    sub: "Menu photography & pre-order management",
                  },
                  {
                    id: "bookkeeping",
                    title: "Virtual Bookkeeping",
                    sub: "Weekly income & cashflow sheets",
                  },
                ].map((t) => {
                  const notified = notifiedTracks.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      className="rounded-3xl bg-white p-6 border border-[#EEDBC6] shadow-card flex flex-col justify-between gap-5 card-lift"
                    >
                      <div className="space-y-2.5">
                        <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFF1DF] text-[#7A5E4B]">
                          {lang === "my" ? "မကြာမီ" : "Opening Soon"}
                        </span>
                        <h2 className="font-serif text-xl font-semibold text-heading">
                          {t.title}
                        </h2>
                        <p className="text-sm text-[#5C4435]">{t.sub}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifiedTracks((prev) =>
                            notified
                              ? prev.filter((x) => x !== t.id)
                              : [...prev, t.id]
                          );
                          showToast(
                            notified
                              ? "Reminder removed"
                              : `We'll notify you when ${t.title} opens.`
                          );
                        }}
                        className={`w-full py-2.5 rounded-full text-xs font-semibold border transition btn-tactile inline-flex items-center justify-center gap-1.5 ${
                          notified
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                            : "bg-[#FFF8EE] border-[#EEDBC6] text-heading hover:bg-[#FFF1DF]"
                        }`}
                      >
                        <Bell className="w-3.5 h-3.5" />
                        <span>{notified ? "Notified" : "Notify Me"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB 3: MY GARDEN (INTERACTIVE 3D STUDIO) ================= */}
          {activeTab === "grow" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-view-enter">
              {/* Left Sticky 3D Plant Studio (5 cols) */}
              <section className="lg:col-span-5 lg:sticky lg:top-10 rounded-3xl bg-gradient-to-b from-[#FFCA64]/35 via-[#FFE0C4]/65 to-[#A8C686]/35 p-6 sm:p-7 border border-[#EBD1B5] space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="font-serif text-2xl font-semibold text-heading">
                    {lang === "my" ? "ကျွန်မ၏ ဥယျာဉ်" : "My Garden"}
                  </h1>
                  <span className="text-xs font-semibold text-brand-link bg-white/90 px-3 py-1 rounded-full">
                    {lang === "my"
                      ? displayedGardenStageMeta.my
                      : displayedGardenStageMeta.en}
                  </span>
                </div>

                {/* Interactive 3D Seed-to-Flower Canvas */}
                <div className="relative flex flex-col items-center">
                  {waterRippleKey > 0 && (
                    <span
                      key={waterRippleKey}
                      className="pointer-events-none absolute inset-10 rounded-full border-2 border-[#E65A0B]/45 animate-water-ripple"
                    />
                  )}
                  <FlowerGrowthCanvas
                    step={displayedGardenStep}
                    totalSteps={CURATED_TASKS.length}
                    replayTrigger={growthReplayKey}
                    showHint
                    className="w-full h-60 sm:h-72"
                    ariaLabel={`3D plant at ${displayedGardenStageMeta.en} stage`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setGardenPreviewStep(null);
                      setGrowthReplayKey((k) => k + 1);
                    }}
                    title={lang === "my" ? "ကြီးထွားပုံ ပြန်ကြည့်ရန်" : "Replay growth"}
                    className="absolute top-1 right-1 p-2 rounded-full bg-white/85 hover:bg-white text-heading shadow-sm transition inline-flex items-center gap-1.5 text-[11px] font-semibold btn-tactile"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {lang === "my" ? "ပြန်ကြည့်" : "Replay"}
                    </span>
                  </button>
                </div>

                {/* Interactive 3D Stage Scrubber */}
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  {GROWTH_STAGES.map((st) => {
                    const active = displayedGardenStep === st.step;
                    const isEarned = st.step <= completedSkills.length;
                    return (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() =>
                          setGardenPreviewStep(
                            st.step === completedSkills.length ? null : st.step
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition btn-tactile ${
                          active
                            ? "bg-[#123955] text-white shadow-sm"
                            : isEarned
                            ? "bg-white/90 text-heading border border-[#E2A878]"
                            : "bg-white/60 text-[#7A5E4B] border border-[#EEDBC6] hover:bg-white"
                        }`}
                      >
                        {lang === "my" ? st.my : st.en}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <NiNiAvatar
                    pose={progressPercent === 100 ? "celebrate" : "sprout"}
                    size="sm"
                    alt="NiNi"
                    className="shrink-0"
                  />
                  <div className="space-y-0.5">
                    <p className="font-serif text-base font-semibold text-heading">
                      Online Shop Seed
                    </p>
                    <p className="text-xs text-[#5C4435] leading-relaxed">
                      {lang === "my" ? niniNote.my : niniNote.en}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="h-2.5 rounded-full bg-white/85 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-action transition-all duration-700"
                      style={{ width: `${Math.max(12, progressPercent)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-heading tabular">
                    <span>
                      {completedSkills.length} of {CURATED_TASKS.length} watered
                    </span>
                    <span>{profile.uninterruptedBlockMinutes} min blocks</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab("profile")}
                  className="w-full py-2.5 rounded-full bg-white text-heading font-semibold text-xs shadow-sm hover:bg-[#FFFDF9] btn-tactile flex items-center justify-center gap-2"
                >
                  <BookMarked className="w-4 h-4 text-brand-link" />
                  <span className="tabular">Open Bloom Book ({passport.length})</span>
                </button>
              </section>

              {/* Right Watering Path List (7 cols) */}
              <section className="lg:col-span-7 space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    {lang === "my"
                      ? "ရေလောင်းလေ့ကျင့်ခန်း ၄ ခု"
                      : "4 Watering Activities"}
                  </h2>
                  <span className="text-xs text-[#7A5E4B] tabular">
                    14 days · 15 min each
                  </span>
                </div>

                <div className="rounded-3xl bg-white border border-[#EEDBC6] shadow-card divide-y divide-[#F2E4D4] overflow-hidden">
                  {CURATED_TASKS.map((task) => {
                    const done = completedSkills.includes(task.skillId);
                    return (
                      <button
                        key={task.id}
                        onClick={() => setActiveTask(task)}
                        className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#FFFBF5] transition group"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                              done
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-highlight text-brand-link"
                            }`}
                          >
                            {done ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              <Droplets className="w-5 h-5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-semibold text-heading truncate">
                              {lang === "my" ? task.titleMy : task.title}
                            </p>
                            <p className="text-xs text-[#7A5E4B] mt-0.5 tabular">
                              {task.dayRange} · {task.durationMinutes} min
                              {!done ? " · Ready to water" : " · Verified"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`hidden sm:inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                              done
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-[#FFF1DF] text-brand-link"
                            }`}
                          >
                            {done ? "Completed" : "Practice"}
                          </span>
                          <ChevronRight className="w-4 h-4 text-[#8A6D5A] group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* ================= TAB 4: JOBS ================= */}
          {activeTab === "jobs" && (
            <div className="space-y-6 animate-view-enter">
              <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#EEDBC6]">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading">
                    {lang === "my" ? "အလုပ်အကိုင်များ" : "Job offers"}
                  </h1>
                  <p className="text-sm text-[#5C4435] mt-1">
                    {lang === "my"
                      ? "သင့် Bloom Book နှင့် ကိုက်ညီသော အွန်လိုင်းအလုပ်များ"
                      : "Flexible remote roles matched to your Bloom Book."}
                  </p>
                </div>
                <button
                  onClick={() => setShowEmployerModal(true)}
                  className="px-5 py-2.5 rounded-full bg-action text-white text-xs sm:text-sm font-semibold shadow-warm inline-flex items-center gap-1.5 hover:opacity-95 btn-tactile"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === "my" ? "အလုပ်တင်ရန်" : "Post a Job"}</span>
                </button>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1 flex items-center gap-2.5 rounded-2xl bg-white border border-[#EEDBC6] px-4 py-2.5 focus-within:border-[#AF400E] transition">
                  <Search className="w-4 h-4 text-brand-link shrink-0" />
                  <input
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder={
                      lang === "my" ? "အလုပ်ရှာရန်..." : "Search roles or businesses..."
                    }
                    className="w-full text-sm text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-0.5">
                  {(
                    [
                      { id: "all", en: "All", my: "အားလုံး" },
                      { id: "remote", en: "Remote", my: "အွန်လိုင်း" },
                      { id: "part_time", en: "Part-time", my: "အချိန်ပိုင်း" },
                      { id: "saved", en: "Saved", my: "သိမ်းထား" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setJobFilter(f.id)}
                      className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition btn-tactile ${
                        jobFilter === f.id
                          ? "bg-[#123955] text-white"
                          : "bg-white border border-[#EEDBC6] text-heading hover:bg-[#FFF1DF]"
                      }`}
                    >
                      {lang === "my" ? f.my : f.en}
                    </button>
                  ))}
                </div>
              </div>

              {filteredJobs.length === 0 ? (
                <div className="rounded-3xl bg-white border border-[#EEDBC6] p-10 text-center space-y-2">
                  <p className="font-serif text-lg font-semibold text-heading">
                    {lang === "my" ? "အလုပ်မတွေ့ရှိပါ" : "No matching jobs"}
                  </p>
                  <button
                    onClick={() => {
                      setJobFilter("all");
                      setJobSearch("");
                    }}
                    className="text-xs font-semibold text-brand-link hover:underline"
                  >
                    {lang === "my" ? "အားလုံးပြန်ကြည့်ရန်" : "Reset filters"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredJobs.map((job) => {
                    const match = computeSkillMatch(
                      completedSkills,
                      job.requiredSkillIds
                    );
                    const alreadyApplied = applications.some(
                      (a) => a.jobId === job.id
                    );
                    const reported = reportedJobIds.includes(job.id);
                    const saved = savedJobIds.includes(job.id);

                    return (
                      <article
                        key={job.id}
                        className="rounded-3xl bg-white p-6 border border-[#EEDBC6] shadow-card card-lift flex flex-col justify-between gap-5"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Zero-Fee Verified
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-brand-link tabular">
                                {match.coveragePercent}% match
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleSaveJob(job.id)}
                                aria-label="Save job"
                                className={`p-1.5 rounded-full transition btn-tactile ${
                                  saved
                                    ? "bg-[#FFF1DF] text-brand-link"
                                    : "text-[#8A6D5A] hover:bg-[#FFF8EE]"
                                }`}
                              >
                                <Bookmark
                                  className={`w-4 h-4 ${saved ? "fill-current" : ""}`}
                                />
                              </button>
                            </div>
                          </div>

                          <div>
                            <h2 className="font-serif text-lg font-semibold text-heading leading-snug">
                              {lang === "my" ? job.titleMy : job.title}
                            </h2>
                            <p className="text-xs text-[#7A5E4B] mt-1">
                              {job.employer} · {job.schedule}
                            </p>
                          </div>

                          {/* Interactive Skill Chips */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {job.requiredSkillIds.map((sid) => {
                              const hasSkill = match.matched.includes(sid);
                              return (
                                <button
                                  key={sid}
                                  type="button"
                                  onClick={() =>
                                    !hasSkill && handleOpenTaskBySkill(sid)
                                  }
                                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition ${
                                    hasSkill
                                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                      : "bg-[#FFF8EE] border-[#E8C8A9] text-brand-link hover:bg-[#FFF1DF]"
                                  }`}
                                >
                                  {hasSkill ? "✓ " : "+ "}
                                  {lang === "my"
                                    ? SKILL_LABELS[sid].my
                                    : SKILL_LABELS[sid].en}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[#F2E4D4] flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-heading tabular">
                              {job.statedPay.split("(")[0].trim()}
                            </p>
                            <p className="text-[11px] text-[#7A5E4B]">
                              {job.verificationLabel}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setReportedJobIds((p) => [...p, job.id]);
                                showToast(
                                  lang === "my"
                                    ? "စစ်ဆေးရန် တိုင်ကြားပြီးပါပြီ"
                                    : "Listing reported for review"
                                );
                              }}
                              disabled={reported}
                              title="Report listing"
                              className="p-2 rounded-full bg-[#FFF8EE] text-[#7A5E4B] hover:text-red-700 disabled:opacity-40 transition"
                            >
                              <Flag className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setApplyPreviewJob(job)}
                              disabled={alreadyApplied}
                              className={`px-5 py-2 rounded-full text-xs font-semibold transition btn-tactile ${
                                alreadyApplied
                                  ? "bg-emerald-100 text-emerald-900"
                                  : "bg-action text-white shadow-sm hover:opacity-95"
                              }`}
                            >
                              {alreadyApplied
                                ? "Applied"
                                : lang === "my"
                                ? "လျှောက်ရန်"
                                : "Apply"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 5: PROFILE & BLOOM BOOK ================= */}
          {activeTab === "profile" && (
            <div className="space-y-8 animate-view-enter">
              {/* Interactive Profile Header */}
              <div className="rounded-3xl bg-white p-6 border border-[#EEDBC6] shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <NiNiAvatar pose="heart" size="md" alt="NiNi" />
                  <div>
                    <h1 className="font-serif text-2xl font-semibold text-heading">
                      {authUser?.displayName ||
                        (lang === "my" ? profile.nameMy : profile.name)}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#7A5E4B] mt-0.5">
                      {lang === "my" ? profile.bioMy : profile.bio}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Live daily goal pills */}
                  <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFF8EE] border border-[#EEDBC6]">
                    {[30, 60, 90].map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => {
                          setProfile((p) => ({ ...p, dailyTotalMinutes: mins }));
                          showToast(`Daily rhythm set to ${mins}m`);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tabular transition ${
                          profile.dailyTotalMinutes === mins
                            ? "bg-[#123955] text-white"
                            : "text-[#7A5E4B] hover:text-heading"
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleCopyBloomLink}
                    className="text-xs font-semibold px-3.5 py-2 rounded-full bg-white border border-[#EEDBC6] text-heading hover:bg-[#FFF8EE] transition inline-flex items-center gap-1.5 btn-tactile"
                  >
                    <Share2 className="w-3.5 h-3.5 text-brand-link" />
                    <span>{lang === "my" ? "မျှဝေရန်" : "Share"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setProfile((p) => ({ ...p, paused: !p.paused }));
                      showToast(
                        !profile.paused
                          ? "Paused with zero penalty."
                          : "Welcome back!"
                      );
                    }}
                    className="text-xs font-semibold px-3.5 py-2 rounded-full bg-[#FFF1DF] text-heading hover:bg-[#FFE4C4] transition inline-flex items-center gap-1.5 btn-tactile"
                  >
                    {profile.paused ? (
                      <>
                        <PlayCircle className="w-4 h-4 text-emerald-700" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <PauseCircle className="w-4 h-4 text-brand-link" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Bloom Book Evidence Grid */}
              <section className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    Bloom Book
                  </h2>
                  <span className="text-xs text-[#7A5E4B]">
                    Verified practice portfolio
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {passport.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-3xl bg-white p-5 sm:p-6 border border-[#EEDBC6] shadow-card space-y-4 card-lift"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-lg font-semibold text-heading">
                            {lang === "my" ? entry.taskTitleMy : entry.taskTitle}
                          </h3>
                          <p className="text-xs text-[#7A5E4B]">
                            {SKILL_LABELS[entry.skillId][lang]} · {entry.assessedAt}
                          </p>
                        </div>
                        <span className="text-sm font-bold px-3 py-1 rounded-full bg-highlight text-heading tabular shrink-0">
                          {entry.score}/100
                        </span>
                      </div>

                      <blockquote className="text-sm text-heading italic leading-relaxed pl-3.5 border-l border-[#E2A878]">
                        &ldquo;{entry.submittedSample}&rdquo;
                      </blockquote>

                      <div className="pt-3 border-t border-[#F2E4D4] grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5">
                        {entry.rubric.map((r, idx) => {
                          const pct = Math.round(
                            (r.score / Math.max(1, r.max)) * 100
                          );
                          return (
                            <div key={idx} className="space-y-1">
                              <div className="flex items-center justify-between text-xs gap-2">
                                <span className="text-[#7A5E4B] truncate">
                                  {lang === "my" ? r.criterionMy : r.criterion}
                                </span>
                                <span className="font-semibold text-heading tabular shrink-0">
                                  {r.score}/{r.max}
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-[#F5E7D7] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-action"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* My Applications */}
              {applications.length > 0 && (
                <section className="space-y-3">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    {lang === "my" ? "လျှောက်ထားသော အလုပ်များ" : "My Applications"}
                  </h2>
                  <div className="rounded-3xl bg-white border border-[#EEDBC6] divide-y divide-[#F2E4D4] overflow-hidden">
                    {applications.map((app) => (
                      <div
                        key={app.id}
                        className="p-4 flex items-center justify-between text-sm"
                      >
                        <div>
                          <p className="font-semibold text-heading">
                            {app.jobTitle}
                          </p>
                          <p className="text-xs text-[#7A5E4B]">
                            {app.employer} · {app.submittedAt}
                          </p>
                        </div>
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 tabular">
                          {app.coveragePercent}% match
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>

        {/* MOBILE & TABLET FLOATING BOTTOM NAV (< lg) */}
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EEDBC6] shadow-nav px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-end justify-around"
        >
          <button
            onClick={() => setActiveTab("home")}
            className={`min-w-[48px] flex flex-col items-center gap-0.5 py-1 ${
              activeTab === "home" ? "text-brand-link" : "text-[#7A5E4B]"
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-semibold">
              {lang === "my" ? "ပင်မ" : "Home"}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("explore")}
            className={`min-w-[48px] flex flex-col items-center gap-0.5 py-1 ${
              activeTab === "explore" ? "text-brand-link" : "text-[#7A5E4B]"
            }`}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[11px] font-semibold">
              {lang === "my" ? "ရှာဖွေ" : "Explore"}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("grow")}
            className="flex flex-col items-center -mt-6 btn-tactile"
            aria-label="My Garden"
          >
            <div className="w-14 h-14 rounded-full bg-sunrise text-white shadow-warm flex items-center justify-center border-4 border-[#FFF8EE]">
              <Sprout className="w-6 h-6 stroke-[2.2]" />
            </div>
            <span
              className={`text-[11px] font-bold mt-0.5 ${
                activeTab === "grow" ? "text-brand-link" : "text-[#7A5E4B]"
              }`}
            >
              {lang === "my" ? "ဥယျာဉ်" : "Garden"}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("jobs")}
            className={`min-w-[48px] flex flex-col items-center gap-0.5 py-1 ${
              activeTab === "jobs" ? "text-brand-link" : "text-[#7A5E4B]"
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span className="text-[11px] font-semibold">
              {lang === "my" ? "အလုပ်" : "Jobs"}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`min-w-[48px] flex flex-col items-center gap-0.5 py-1 ${
              activeTab === "profile" ? "text-brand-link" : "text-[#7A5E4B]"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px] font-semibold">
              {lang === "my" ? "မှတ်တမ်း" : "Profile"}
            </span>
          </button>
        </nav>
      </div>

      {/* Modals */}
      {activeTask && (
        <PracticeLabModal
          task={activeTask}
          lang={lang}
          demoMode={demoMode}
          onClose={() => setActiveTask(null)}
          onAssessmentComplete={handleAssessmentComplete}
        />
      )}

      {showEmployerModal && (
        <EmployerPostModal
          lang={lang}
          demoMode={demoMode}
          onClose={() => setShowEmployerModal(false)}
          onJobPublished={handleJobPublished}
        />
      )}

      {showAuthModal && (
        <AuthModal
          lang={lang}
          onClose={() => {
            setShowAuthModal(false);
            setPendingPostCreation(false);
          }}
          onSuccess={(user) => {
            setAuthUser(user);
            setShowAuthModal(false);
            showToast(
              lang === "my"
                ? `ကြိုဆိုပါတယ် ${user.displayName}`
                : `Welcome, ${user.displayName}`
            );
            if (pendingPostCreation) {
              setPendingPostCreation(false);
              setShowPostCreationModal(true);
            }
          }}
        />
      )}

      {showPostCreationModal && authUser && (
        <PostCreationModal
          lang={lang}
          user={authUser}
          onClose={() => setShowPostCreationModal(false)}
          onCreated={(item) => {
            setCreations((prev) => [item, ...prev]);
            showToast(
              lang === "my"
                ? "Community တွင် တင်ပြီးပါပြီ"
                : "Published to Community"
            );
          }}
        />
      )}

      {/* Creation Detail Preview Modal */}
      {selectedCreation && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={(e) => e.target === e.currentTarget && setSelectedCreation(null)}
        >
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] p-6 shadow-2xl border border-[#EEDBC6] space-y-4 animate-view-enter">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFF1DF] text-brand-link">
                  {selectedCreation.tag}
                </span>
                <h3 className="font-serif text-xl font-semibold text-heading mt-1.5">
                  {lang === "my" ? selectedCreation.titleMy : selectedCreation.title}
                </h3>
                <p className="text-xs text-[#7A5E4B] mt-0.5">
                  {selectedCreation.creator}
                </p>
              </div>
              <button
                onClick={() => setSelectedCreation(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedCreation.caption && (
              <p className="text-sm text-[#5C4435] leading-relaxed">
                {selectedCreation.caption}
              </p>
            )}

            <div className="pt-3 border-t border-[#F2E4D4] flex items-center justify-between">
              <span className="text-base font-bold text-brand-link tabular">
                {selectedCreation.price}
              </span>
              <button
                onClick={() => toggleLike(selectedCreation.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition btn-tactile ${
                  likedIds.includes(selectedCreation.id)
                    ? "bg-[#E65A0B] text-white"
                    : "bg-[#FFF1DF] text-heading"
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    likedIds.includes(selectedCreation.id) ? "fill-current" : ""
                  }`}
                />
                <span>
                  {likedIds.includes(selectedCreation.id) ? "Liked" : "Like"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Consent & Portfolio Preview Modal */}
      {applyPreviewJob && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={(e) => e.target === e.currentTarget && setApplyPreviewJob(null)}
        >
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] p-6 shadow-2xl border border-[#EEDBC6] space-y-5 animate-view-enter">
            <div className="flex items-center gap-3">
              <NiNiAvatar pose="heart" size="sm" alt="NiNi" />
              <div>
                <h3 className="font-serif text-lg font-semibold text-heading">
                  Share Bloom Book
                </h3>
                <p className="text-xs text-[#7A5E4B]">{applyPreviewJob.title}</p>
              </div>
            </div>

            <div className="divide-y divide-[#F2E4D4] border-y border-[#F2E4D4]">
              {passport
                .filter((p) =>
                  applyPreviewJob.requiredSkillIds.includes(p.skillId)
                )
                .map((p) => (
                  <div key={p.id} className="py-3 text-xs space-y-1">
                    <div className="flex justify-between font-semibold text-heading">
                      <span>{SKILL_LABELS[p.skillId].en}</span>
                      <span className="text-brand-link tabular">{p.score}/100</span>
                    </div>
                    <p className="text-[#5C4435] italic line-clamp-2">
                      &ldquo;{p.submittedSample}&rdquo;
                    </p>
                  </div>
                ))}
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => setApplyPreviewJob(null)}
                className="flex-1 py-2.5 rounded-full bg-white border border-[#EEDBC6] text-xs font-semibold text-heading hover:bg-[#FFF8EE] transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSubmitApplication(applyPreviewJob)}
                className="flex-1 py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm hover:opacity-95 btn-tactile"
              >
                Confirm & Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
