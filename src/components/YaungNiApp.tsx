"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookMarked,
  Briefcase,
  CakeSlice,
  Camera,
  CheckCircle2,
  ChevronRight,
  Compass,
  Droplets,
  Flag,
  Home,
  Laptop,
  LogIn,
  LogOut,
  Palette,
  PauseCircle,
  PlayCircle,
  Plus,
  RotateCcw,
  Scissors,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sprout,
  User,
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
  DeviceType,
  JobListing,
  Language,
  MicroTask,
  SkillId,
  SkillPassportEntry,
  SubmittedApplication,
  UserProfile,
} from "@/lib/types";
import { NiNiAvatar } from "./NiNiAvatar";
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
  { id: "shop", labelEn: "Online Shop", labelMy: "အွန်လိုင်းဆိုင်", icon: ShoppingBag },
  { id: "baking", labelEn: "Baking", labelMy: "မုန့်ဖုတ်", icon: CakeSlice },
  { id: "crafts", labelEn: "Crafts", labelMy: "လက်မှု", icon: Scissors },
  { id: "photo", labelEn: "Photo", labelMy: "ဓာတ်ပုံ", icon: Camera },
  { id: "art", labelEn: "Art", labelMy: "အနုပညာ", icon: Palette },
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
  const [demoMode, setDemoMode] = useState<boolean>(true);
  const [hasOnboarded, setHasOnboarded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabId>("home");

  const [profile, setProfile] = useState<UserProfile>(DEMO_MA_AYE_PROFILE);
  const [passport, setPassport] = useState<SkillPassportEntry[]>(
    INITIAL_PASSPORT_ENTRIES
  );
  const [jobs, setJobs] = useState<JobListing[]>(INITIAL_JOBS);
  const [creations, setCreations] = useState<CommunityCreation[]>(LATEST_CREATIONS);
  const [storageMode, setStorageMode] = useState<"supabase" | "local_seed">(
    "local_seed"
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
    en: "Four calm 15-minute blocks a day fit around family time.",
    my: "တစ်နေ့ ၁၅ မိနစ် × ၄ ကြိမ်ဖြင့် မိမိအားလပ်ချိန်အတိုင်း လေ့လာပါ။",
  });

  const [jobFilter, setJobFilter] = useState<"all" | "remote" | "part_time">(
    "all"
  );
  const [jobSearch, setJobSearch] = useState("");
  const [activeTask, setActiveTask] = useState<MicroTask | null>(null);
  const [showEmployerModal, setShowEmployerModal] = useState(false);
  const [applyPreviewJob, setApplyPreviewJob] = useState<JobListing | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [growthReplayKey, setGrowthReplayKey] = useState(0);

  useEffect(() => {
    const qDemo = searchParams.get("demo");
    if (qDemo === "1" || qDemo === "true") setDemoMode(true);
    else if (qDemo === "0" || qDemo === "false") setDemoMode(false);
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/jobs")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.jobs) && data.jobs.length > 0) setJobs(data.jobs);
        if (data.storage === "supabase") setStorageMode("supabase");
      })
      .catch(() => {});

    fetch("/api/creations")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.creations) && data.creations.length > 0) {
          setCreations(data.creations);
        }
        if (data.storage === "supabase") setStorageMode("supabase");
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
    setTimeout(() => setToast(null), 3200);
  };

  const completedSkills = profile.completedSkillIds;
  const progressPercent = Math.round(
    (completedSkills.length / CURATED_TASKS.length) * 100
  );
  const growthStage =
    completedSkills.length === 0
      ? lang === "my"
        ? "မျိုးစေ့"
        : "Seed"
      : completedSkills.length === 1
      ? lang === "my"
        ? "အညှောင့်ပေါက်"
        : "Sprout"
      : completedSkills.length === 2
      ? lang === "my"
        ? "အရွက်ထွက်"
        : "Leaves"
      : completedSkills.length < CURATED_TASKS.length
      ? lang === "my"
        ? "အဖူးပေါ်"
        : "Bud"
      : lang === "my"
      ? "ပွင့်လန်းပြီ"
      : "Full Bloom";

  const nextTask = useMemo(() => {
    return (
      CURATED_TASKS.find((t) => !completedSkills.includes(t.skillId)) ??
      CURATED_TASKS[0]
    );
  }, [completedSkills]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (jobFilter !== "all" && job.workType !== jobFilter) return false;
      if (jobSearch.trim()) {
        const q = jobSearch.toLowerCase();
        return (
          job.title.toLowerCase().includes(q) ||
          job.employer.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [jobs, jobFilter, jobSearch]);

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
      showToast(
        lang === "my"
          ? "Bloom Book တွင်သိမ်းပြီး — အလုပ်ကိုက်ညီမှု တိုးလာပြီ။"
          : "Plant watered. Bloom Book and job match updated."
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

  const handleSubmitSimulatedApplication = async (job: JobListing) => {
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
      isSimulated: true,
    };
    setApplications((prev) => [app, ...prev]);
    setApplyPreviewJob(null);
    showToast(
      lang === "my" ? "လျှောက်လွှာပေးပို့ပြီး (Demo)" : "Application sent (Demo)"
    );
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(app),
      });
    } catch {
      // Ignore offline error
    }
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

  // ==================== ONBOARDING (EDITORIAL SPLIT ON LAPTOP) ====================
  if (!hasOnboarded) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-4 sm:p-8 lg:p-12 bg-[radial-gradient(ellipse_at_top_right,#FFE8C8_0%,transparent_55%),#FFF8EE]">
        <div className="w-full max-w-5xl rounded-[32px] bg-white shadow-[0_24px_64px_-20px_rgba(18,57,85,0.16)] border border-[#EEDBC6] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Sunrise Story Panel */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#FFCA64]/35 via-[#FFE0C4]/65 to-[#A8C686]/35 p-8 sm:p-10 flex flex-col justify-between items-start text-left border-b lg:border-b-0 lg:border-r border-[#EEDBC6]">
            <img
              src="/images/logo.png"
              alt="YAUNG NI"
              className="h-12 w-auto object-contain"
            />

            <div className="my-8 flex flex-col items-start gap-5">
              <NiNiAvatar
                pose="wave"
                size="lg"
                alt="NiNi mascot"
                className="border-4 border-white shadow-warm"
              />
              <div className="space-y-2">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-heading leading-tight tracking-[-0.02em]">
                  {lang === "my"
                    ? "အမျိုးသမီးတိုင်းအတွက် အလင်းရောင်သစ်"
                    : "Every woman deserves a new dawn."}
                </h2>
                <p className="text-sm text-[#5C4435] leading-relaxed max-w-xs">
                  {lang === "my"
                    ? "တစ်နေ့ ၁၅ မိနစ်မှစတင်၍ လက်တွေ့သက်သေနှင့် အွန်လိုင်းအလုပ်များဆီသို့။"
                    : "Small moments at home, turned into real work samples and flexible remote jobs."}
                </p>
              </div>
            </div>

            <p className="text-xs font-medium text-[#7A5E4B]">
              Learn · Prove · Earn
            </p>
          </div>

          {/* Right Constraint Setup Panel */}
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-between space-y-8 bg-[#FFFDF9]">
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setDemoMode((d) => !d)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                  demoMode
                    ? "bg-[#FFF3D4] border-[#E8C589] text-[#7A4B00]"
                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                }`}
              >
                {demoMode ? "Demo Fallback" : "Live Gemini"}
              </button>
              <button
                onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
                className="text-xs font-semibold text-heading bg-white px-3.5 py-1.5 rounded-full border border-[#EEDBC6] hover:bg-[#FFF8EE] transition"
              >
                {lang === "en" ? "မြန်မာ" : "English"}
              </button>
            </div>

            <div className="space-y-6 max-w-md">
              <div className="space-y-2">
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em] leading-[1.15]">
                  {lang === "my"
                    ? "ဘယ်အရာကို စတင်ချင်လဲ?"
                    : "What would you love to try?"}
                </h1>
                <p className="text-sm text-[#5C4435] leading-relaxed">
                  {lang === "my"
                    ? "CV မလိုပါ — သင့်အားလပ်ချိန်နှင့် စက်ပစ္စည်းကိုသာ ရွေးချယ်ပါ။"
                    : "No CV needed. Choose the schedule that fits your home."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-heading block mb-1.5">
                    {lang === "my" ? "တစ်နေ့တာ အချိန်" : "Daily time"}
                  </label>
                  <select
                    value={profile.dailyTotalMinutes}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        dailyTotalMinutes: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm font-medium text-heading"
                  >
                    <option value={30}>30 minutes / day</option>
                    <option value={60}>60 minutes / day</option>
                    <option value={90}>90 minutes / day</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-heading block mb-1.5">
                    {lang === "my" ? "တစ်ကြိမ်ဆက်တိုက်အချိန်" : "Uninterrupted block"}
                  </label>
                  <select
                    value={profile.uninterruptedBlockMinutes}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        uninterruptedBlockMinutes: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm font-medium text-heading"
                  >
                    <option value={15}>15-minute blocks</option>
                    <option value={30}>30-minute blocks</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-heading block mb-1.5">
                  {lang === "my" ? "အသုံးပြုသည့် စက်ပစ္စည်း" : "Primary device"}
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(["smartphone", "laptop"] as DeviceType[]).map((dev) => {
                    const active = profile.device === dev;
                    return (
                      <button
                        key={dev}
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, device: dev }))}
                        className={`py-2.5 px-4 rounded-xl text-sm font-semibold border flex items-center justify-center gap-2 transition ${
                          active
                            ? "bg-highlight border-[#E2A878] text-heading shadow-sm"
                            : "bg-white border-[#EEDBC6] text-[#5C4435] hover:bg-[#FFF8EE]"
                        }`}
                      >
                        {dev === "smartphone" ? (
                          <Smartphone className="w-4 h-4 text-brand-link" />
                        ) : (
                          <Laptop className="w-4 h-4 text-brand-link" />
                        )}
                        <span>{dev === "smartphone" ? "Smartphone" : "Laptop"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={handleFinishOnboarding}
                className="px-7 py-3.5 rounded-full bg-action text-white font-semibold text-sm shadow-warm hover:opacity-95 transition inline-flex items-center justify-center gap-2"
              >
                <span>
                  {lang === "my"
                    ? "မအေး (Demo) အဖြစ် စတင်ရန်"
                    : "Start as Ma Aye (Demo)"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN RESPONSIVE WORKSPACE ====================
  return (
    <div className="min-h-dvh flex bg-[#FFF8EE]">
      {/* LAPTOP LEFT RAIL (lg+) */}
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
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active
                      ? "bg-[#FFF1DF] text-heading"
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
          <div className="pt-5 border-t border-[#F2E4D4] flex items-center gap-3 px-1">
            <NiNiAvatar pose="sprout" size="sm" alt="NiNi" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-heading truncate">
                {lang === "my" ? profile.nameMy : profile.name}
              </p>
              <p className="text-xs text-brand-link font-medium tabular">
                {growthStage} · {completedSkills.length}/{CURATED_TASKS.length}
              </p>
            </div>
          </div>
        </div>

        {/* Quiet Utility Footer */}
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
              <span>{lang === "my" ? "အကောင့်ဝင်ရန်" : "Sign In (Optional)"}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
              className="py-1.5 rounded-lg border border-[#EEDBC6] bg-white text-xs font-semibold text-heading hover:bg-[#FFF8EE] transition"
            >
              {lang === "en" ? "မြန်မာ" : "English"}
            </button>
            <button
              onClick={() => setDemoMode((d) => !d)}
              className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                demoMode
                  ? "bg-[#FFF3D4] text-[#7A4B00]"
                  : "bg-emerald-50 text-emerald-900"
              }`}
            >
              {demoMode ? "Demo" : "Live AI"}
            </button>
          </div>
          <p className="text-[11px] text-[#7A5E4B] text-center">
            {storageMode === "supabase" ? "Supabase Connected" : "Local Seed Mode"}
          </p>
        </div>
      </aside>

      {/* CONTENT COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* MOBILE & TABLET HEADER (< lg) */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3 bg-[#FFF8EE]/95 backdrop-blur border-b border-[#EEDBC6]">
          <button onClick={() => setActiveTab("home")} aria-label="Home">
            <img src="/images/logo.png" alt="YAUNG NI" className="h-9 w-auto" />
          </button>
          <div className="flex items-center gap-1.5">
            {authUser ? (
              <button
                onClick={handleSignOut}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-full bg-white border border-[#EEDBC6] text-heading flex items-center gap-1 max-w-[115px]"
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
            className="fixed top-5 right-5 z-50 rounded-2xl bg-[#123955] text-white text-xs font-medium px-4 py-3 shadow-xl flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#FFAC00] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* MAIN STAGE */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-6 lg:pt-10 pb-28 lg:pb-14 space-y-10">
          {/* ================= TAB 1: HOME ================= */}
          {activeTab === "home" && (
            <>
              {/* Asymmetric Editorial Hero Grid on Laptop */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Primary Active Seed Banner (7 cols) */}
                <div className="lg:col-span-7 rounded-3xl bg-highlight p-6 sm:p-8 border border-[#EBD1B5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="space-y-3 max-w-md">
                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading tracking-[-0.02em] leading-tight">
                      {lang === "my"
                        ? "Online Shop မျိုးစေ့"
                        : "Online Shop Seed"}
                    </h1>
                    <p className="text-sm text-[#5C4435] leading-relaxed">
                      {lang === "my"
                        ? `နောက်တစ်ဆင့် — ${nextTask.titleMy}`
                        : `Next up: ${nextTask.title} (${nextTask.durationMinutes} min)`}
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => setActiveTab("grow")}
                        className="px-5 py-2.5 rounded-full bg-action text-white text-xs sm:text-sm font-semibold shadow-warm inline-flex items-center gap-2 hover:opacity-95 transition"
                      >
                        <span>
                          {lang === "my" ? "ဆက်လက်စိုက်ပျိုးရန်" : "Continue growing"}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-semibold text-heading tabular">
                        {growthStage} · {completedSkills.length}/{CURATED_TASKS.length}
                      </span>
                    </div>
                  </div>
                  <FlowerGrowthCanvas
                    step={completedSkills.length}
                    totalSteps={CURATED_TASKS.length}
                    className="w-40 h-40 sm:w-48 sm:h-48 shrink-0 self-center"
                    ariaLabel={`Plant growth stage: ${growthStage}`}
                  />
                </div>

                {/* Right Companion Panel: Bloom Book & Next Job Match (5 cols) */}
                <div className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-7 border border-[#EEDBC6] shadow-card flex flex-col justify-between gap-5">
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-xl font-semibold text-heading">
                      {lang === "my" ? "သင့်တိုးတက်မှု" : "Your garden status"}
                    </h2>
                    <p className="text-sm text-[#5C4435]">
                      {lang === "my" ? niniNote.my : niniNote.en}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-heading tabular">
                      <span>{growthStage}</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F5E7D7] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-action transition-all duration-500"
                        style={{ width: `${Math.max(10, progressPercent)}%` }}
                      />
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
                      <span>{lang === "my" ? "အလုပ်များကြည့်ရန်" : "View matches"}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </section>

              {/* Categories Row */}
              <section className="space-y-4">
                <h2 className="font-serif text-xl font-semibold text-heading">
                  {lang === "my" ? "နယ်ပယ်များ" : "Browse categories"}
                </h2>
                <div className="grid grid-cols-5 sm:grid-cols-5 lg:grid-cols-5 gap-3 sm:gap-4 max-w-2xl">
                  {CATEGORIES.map((cat, idx) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setActiveTab(idx === 0 ? "grow" : "explore")}
                        className="group flex flex-col items-center gap-2 p-2 rounded-2xl hover:bg-white/70 transition"
                      >
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition ${
                            idx === 0
                              ? "bg-highlight border-[#E2A878] text-brand-link"
                              : "bg-white border-[#EEDBC6] text-[#7A5E4B] group-hover:border-[#E2A878] group-hover:text-brand-link"
                          }`}
                        >
                          <Icon className="w-6 h-6 stroke-[1.75]" />
                        </div>
                        <span className="text-xs font-semibold text-heading text-center">
                          {lang === "my" ? cat.labelMy : cat.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Community Creations Gallery (3-col on Laptop, 2-col on Tablet) */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-heading">
                      {lang === "my" ? "Community လက်ရာများ" : "Latest creations"}
                    </h2>
                  </div>
                  <button
                    onClick={handleRequestShareCreation}
                    className="px-4 py-2 rounded-full bg-action text-white text-xs font-semibold shadow-warm inline-flex items-center gap-1.5 hover:opacity-95 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === "my" ? "လက်ရာတင်ရန်" : "Share Creation"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {creations.map((item) => {
                    const Icon = getCreationIcon(item.tag);
                    return (
                      <article
                        key={item.id}
                        className="rounded-3xl bg-white border border-[#EEDBC6] shadow-card overflow-hidden card-lift flex flex-col"
                      >
                        <div className="h-36 bg-gradient-to-br from-[#FFF3D4] via-[#FFE2C9] to-[#FDEBD8] flex items-center justify-center relative">
                          <div className="w-16 h-16 rounded-2xl bg-white/90 border border-[#F0D6BC] flex items-center justify-center text-brand-link shadow-sm">
                            <Icon className="w-8 h-8 stroke-[1.6]" />
                          </div>
                          <span className="absolute top-3 right-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/90 text-heading">
                            {item.tag}
                          </span>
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
              </section>
            </>
          )}

          {/* ================= TAB 2: EXPLORE ================= */}
          {activeTab === "explore" && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EEDBC6]">
                <div className="flex items-center gap-4">
                  <NiNiAvatar pose="welcome" size="md" alt="NiNi" />
                  <div>
                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading">
                      {lang === "my" ? "မျိုးစေ့များ ရှာဖွေရန်" : "Plant a seed"}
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
                  <div className="space-y-2">
                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Active Track
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-heading">
                      Online Shop Assistant
                    </h2>
                    <p className="text-sm text-[#5C4435]">
                      4 micro-tasks · 15 min/day · Remote SME ready
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("grow")}
                    className="w-full py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm"
                  >
                    Open My Garden
                  </button>
                </div>

                {[
                  {
                    title: "Home Baking Storefront",
                    sub: "Phase 2 · Menu photography & pre-order flow",
                  },
                  {
                    title: "Basic Virtual Bookkeeping",
                    sub: "Phase 2 · Weekly income & order sheets",
                  },
                ].map((t, i) => (
                  <div
                    key={i}
                    className="rounded-3xl bg-white/70 p-6 border border-[#EEDBC6] flex flex-col justify-between gap-4 opacity-80"
                  >
                    <div className="space-y-2">
                      <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FFF1DF] text-[#7A5E4B]">
                        Planned
                      </span>
                      <h2 className="font-serif text-xl font-semibold text-heading">
                        {t.title}
                      </h2>
                      <p className="text-sm text-[#5C4435]">{t.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 3: MY GARDEN (MASTER-DETAIL ON LAPTOP) ================= */}
          {activeTab === "grow" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Sticky Plant Panel (5 cols) */}
              <section className="lg:col-span-5 lg:sticky lg:top-10 rounded-3xl bg-gradient-to-b from-[#FFCA64]/35 via-[#FFE0C4]/65 to-[#A8C686]/35 p-6 sm:p-7 border border-[#EBD1B5] space-y-6">
                <div className="flex items-center justify-between">
                  <h1 className="font-serif text-2xl font-semibold text-heading">
                    {lang === "my" ? "ကျွန်မ၏ ဥယျာဉ်" : "My Garden"}
                  </h1>
                  <span className="text-xs font-semibold text-brand-link bg-white/90 px-3 py-1 rounded-full">
                    {growthStage}
                  </span>
                </div>

                {/* Transparent 3D Seed-to-Flower Growth Stage */}
                <div className="relative flex flex-col items-center">
                  <FlowerGrowthCanvas
                    step={completedSkills.length}
                    totalSteps={CURATED_TASKS.length}
                    replayTrigger={growthReplayKey}
                    className="w-full h-56 sm:h-64"
                    ariaLabel={`3D plant at ${growthStage} stage (${completedSkills.length} of ${CURATED_TASKS.length} skills)`}
                  />
                  <button
                    type="button"
                    onClick={() => setGrowthReplayKey((k) => k + 1)}
                    title={lang === "my" ? "ကြီးထွားပုံ ပြန်ကြည့်ရန်" : "Replay growth animation"}
                    className="absolute top-1 right-1 p-2 rounded-full bg-white/80 hover:bg-white text-heading shadow-sm transition inline-flex items-center gap-1.5 text-[11px] font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {lang === "my" ? "ပြန်ကြည့်" : "Replay"}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <NiNiAvatar
                    pose={progressPercent === 100 ? "celebrate" : "sprout"}
                    size="sm"
                    alt="NiNi growing"
                    className="border-2 border-white shadow-sm shrink-0"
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
                      className="h-full rounded-full bg-action transition-all duration-500"
                      style={{ width: `${Math.max(12, progressPercent)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-heading tabular">
                    <span>
                      {completedSkills.length} of {CURATED_TASKS.length} watered
                    </span>
                    <span>
                      {profile.uninterruptedBlockMinutes}m · {profile.device}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab("profile")}
                  className="w-full py-2.5 rounded-full bg-white text-heading font-semibold text-xs shadow-sm hover:bg-[#FFFDF9] transition flex items-center justify-center gap-2"
                >
                  <BookMarked className="w-4 h-4 text-brand-link" />
                  <span className="tabular">Open Bloom Book ({passport.length})</span>
                </button>
              </section>

              {/* Right Clean Watering Path List (7 cols — no nested cards) */}
              <section className="lg:col-span-7 space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    {lang === "my"
                      ? "ရေလောင်းလေ့ကျင့်ခန်း ၄ ခု"
                      : "4 Watering Activities"}
                  </h2>
                  <span className="text-xs text-[#7A5E4B]">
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
                        className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#FFFBF5] transition"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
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
                              {!done ? " · Skill gap" : " · In Bloom Book"}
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
                          <ChevronRight className="w-4 h-4 text-[#8A6D5A]" />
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
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#EEDBC6]">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading">
                    {lang === "my" ? "အလုပ်အကိုင်များ" : "Job offers"}
                  </h1>
                  <p className="text-sm text-[#5C4435] mt-1">
                    {lang === "my"
                      ? "Online Shop မျိုးစေ့နှင့် ကိုက်ညီသော အွန်လိုင်းအလုပ်များ"
                      : "Remote SME micro-jobs matched to your Bloom Book."}
                  </p>
                </div>
                <button
                  onClick={() => setShowEmployerModal(true)}
                  className="px-5 py-2.5 rounded-full bg-action text-white text-xs sm:text-sm font-semibold shadow-warm inline-flex items-center gap-1.5 hover:opacity-95 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {lang === "my" ? "အလုပ်တင်ရန် (Employer)" : "Post Job (Employer)"}
                  </span>
                </button>
              </div>

              {/* Clean Single-Row Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex-1 flex items-center gap-2.5 rounded-2xl bg-white border border-[#EEDBC6] px-4 py-2.5">
                  <Search className="w-4 h-4 text-brand-link shrink-0" />
                  <input
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder={
                      lang === "my" ? "အလုပ်ရှာရန်..." : "Search remote jobs or SMEs..."
                    }
                    className="w-full text-sm text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
                  />
                </div>
                <div className="flex gap-2">
                  {(
                    [
                      { id: "all", en: "All", my: "အားလုံး" },
                      { id: "remote", en: "Remote", my: "အွန်လိုင်း" },
                      { id: "part_time", en: "Part-time", my: "အချိန်ပိုင်း" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setJobFilter(f.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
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

              {/* 2-Column Editorial Job Cards on Tablet/Laptop */}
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

                  return (
                    <article
                      key={job.id}
                      className="rounded-3xl bg-white p-6 border border-[#EEDBC6] shadow-card card-lift flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Screening Passed
                          </span>
                          <span className="text-xs font-bold text-brand-link tabular">
                            {match.coveragePercent}% match
                          </span>
                        </div>

                        <div>
                          <h2 className="font-serif text-lg font-semibold text-heading leading-snug">
                            {lang === "my" ? job.titleMy : job.title}
                          </h2>
                          <p className="text-xs text-[#7A5E4B] mt-1">
                            {job.employer} · {job.schedule}
                          </p>
                        </div>

                        {/* Direct Skill Chips (No nested card box) */}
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
                            Zero-Fee · Sample SME
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setReportedJobIds((p) => [...p, job.id]);
                              showToast("Flagged for review (Demo).");
                            }}
                            disabled={reported}
                            title="Report suspicious listing"
                            className="p-2 rounded-full bg-[#FFF8EE] text-[#7A5E4B] hover:text-red-700 disabled:opacity-40 transition"
                          >
                            <Flag className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setApplyPreviewJob(job)}
                            disabled={alreadyApplied}
                            className={`px-5 py-2 rounded-full text-xs font-semibold transition ${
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
            </div>
          )}

          {/* ================= TAB 5: PROFILE & BLOOM BOOK ================= */}
          {activeTab === "profile" && (
            <div className="space-y-8">
              {/* Clean Profile Header */}
              <div className="rounded-3xl bg-white p-6 border border-[#EEDBC6] shadow-card flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <NiNiAvatar pose="heart" size="md" alt="NiNi" />
                  <div>
                    <h1 className="font-serif text-2xl font-semibold text-heading">
                      {lang === "my" ? profile.nameMy : profile.name}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#7A5E4B] tabular">
                      {profile.dailyTotalMinutes}m/day · {profile.device} · Demo Profile
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setProfile((p) => ({ ...p, paused: !p.paused }));
                    showToast(
                      !profile.paused
                        ? "Paused with zero penalty."
                        : "Welcome back!"
                    );
                  }}
                  className="text-xs font-semibold px-4 py-2 rounded-full bg-[#FFF1DF] text-heading hover:bg-[#FFE4C4] transition inline-flex items-center gap-1.5"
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

              {/* Bloom Book Grid */}
              <section className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    Bloom Book
                  </h2>
                  <span className="text-xs text-[#7A5E4B]">
                    AI-assessed practice evidence
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {passport.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-3xl bg-white p-5 sm:p-6 border border-[#EEDBC6] shadow-card space-y-4"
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

                      <div className="pt-3 border-t border-[#F2E4D4] grid grid-cols-2 gap-x-4 gap-y-2">
                        {entry.rubric.map((r, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs gap-2"
                          >
                            <span className="text-[#7A5E4B] truncate">
                              {lang === "my" ? r.criterionMy : r.criterion}
                            </span>
                            <span className="font-semibold text-heading tabular shrink-0">
                              {r.score}/{r.max}
                            </span>
                          </div>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Applications */}
              {applications.length > 0 && (
                <section className="space-y-3">
                  <h2 className="font-serif text-xl font-semibold text-heading">
                    Simulated Applications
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
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-[#EEDBC6] shadow-nav px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-end justify-around"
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
            className="flex flex-col items-center -mt-6"
            aria-label="My Garden"
          >
            <div className="w-14 h-14 rounded-full bg-sunrise text-white shadow-warm flex items-center justify-center border-4 border-[#FFF8EE]">
              <Plus className="w-7 h-7 stroke-[2.5]" />
            </div>
            <span
              className={`text-[11px] font-bold mt-0.5 ${
                activeTab === "grow" ? "text-brand-link" : "text-[#7A5E4B]"
              }`}
            >
              {lang === "my" ? "စိုက်ပျိုး" : "Grow"}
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
                ? `ကြိုဆိုပါတယ် ${user.displayName}!`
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
                ? "Community တွင် တင်ပြီးပါပြီ!"
                : "Shared to Community Creations"
            );
          }}
        />
      )}

      {/* Consent & Portfolio Preview Modal */}
      {applyPreviewJob && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-[2px] p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] p-6 shadow-2xl border border-[#EEDBC6] space-y-5">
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
                onClick={() =>
                  handleSubmitSimulatedApplication(applyPreviewJob)
                }
                className="flex-1 py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm hover:opacity-95 transition"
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
