"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookMarked,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Flag,
  Home,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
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
import {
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

type TabId = "home" | "explore" | "grow" | "jobs" | "profile";

const CATEGORIES = [
  { id: "shop", labelEn: "Online Shop", labelMy: "အွန်လိုင်းဆိုင်", emoji: "🛍️" },
  { id: "baking", labelEn: "Baking", labelMy: "မုန့်ဖုတ်", emoji: "🧁" },
  { id: "crafts", labelEn: "Crafts", labelMy: "လက်မှု", emoji: "🧶" },
  { id: "photo", labelEn: "Photo", labelMy: "ဓာတ်ပုံ", emoji: "📷" },
  { id: "art", labelEn: "Art", labelMy: "အနုပညာ", emoji: "🎨" },
];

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
  const [applications, setApplications] = useState<SubmittedApplication[]>([]);
  const [reportedJobIds, setReportedJobIds] = useState<string[]>([]);

  // Roadmap AI personalization state
  const [niniNote, setNiniNote] = useState<{
    greetingEn: string;
    greetingMy: string;
    pacingEn: string;
    pacingMy: string;
  }>({
    greetingEn:
      "Mingalabar! Four calm 15-minute blocks a day on your smartphone are plenty to build real beginner Online Shop skills—pause anytime family needs you.",
    greetingMy:
      "မင်္ဂလာပါ! တစ်နေ့ ၁၅ မိနစ်စာ အချိန်ပိုင်း ၄ ကြိမ်နဲ့ ဖုန်းမှတစ်ဆင့် အခြေခံ Online Shop ကျွမ်းကျင်မှုတွေကို စိတ်အေးလက်အေး လေ့လာနိုင်ပါတယ်။",
    pacingEn:
      "14 days × 15 mins (3.5 hours total) prepares you for beginner remote micro-tasks.",
    pacingMy:
      "၁၄ ရက် × ၁၅ မိနစ် (စုစုပေါင်း ၃ နာရီခွဲ) သည် အခြေခံအွန်လိုင်းအလုပ်ငယ်များအတွက် လက်တွေ့ပြင်ဆင်မှုဖြစ်ပါသည်။",
  });
  const [roadmapLoading, setRoadmapLoading] = useState(false);

  // Filters & modals
  const [jobFilter, setJobFilter] = useState<"all" | "remote" | "part_time">("all");
  const [jobSearch, setJobSearch] = useState("");
  const [activeTask, setActiveTask] = useState<MicroTask | null>(null);
  const [showEmployerModal, setShowEmployerModal] = useState(false);
  const [applyPreviewJob, setApplyPreviewJob] = useState<JobListing | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const qDemo = searchParams.get("demo");
    if (qDemo === "1" || qDemo === "true") {
      setDemoMode(true);
    } else if (qDemo === "0" || qDemo === "false") {
      setDemoMode(false);
    }
  }, [searchParams]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const completedSkills = profile.completedSkillIds;
  const progressPercent = Math.round(
    (completedSkills.length / CURATED_TASKS.length) * 100
  );
  const growthStage =
    completedSkills.length === 0
      ? lang === "my"
        ? "မျိုးစေ့ (Seed)"
        : "Seed"
      : completedSkills.length < CURATED_TASKS.length
      ? lang === "my"
        ? "အညှောင့်ပေါက် (Sprout)"
        : "Sprout"
      : lang === "my"
      ? "ပွင့်လန်းပြီ (Bloom)"
      : "Bloom";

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

  const handleFinishOnboarding = async () => {
    setHasOnboarded(true);
    setActiveTab("grow");
    setRoadmapLoading(true);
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
          greetingEn: data.niniGreetingEn,
          greetingMy: data.niniGreetingMy,
          pacingEn: data.pacingTipEn,
          pacingMy: data.pacingTipMy,
        });
      }
    } catch {
      // Keep calm default fallback
    } finally {
      setRoadmapLoading(false);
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
          ? "Skill Passport အသစ်ထည့်ပြီးပါပြီ! အလုပ်ကိုက်ညီမှု တိုးလာပါပြီ။"
          : "Added to Bloom Book! Your job requirement coverage just updated."
      );
    }
  };

  const handleOpenTaskBySkill = (skillId: SkillId) => {
    const task = CURATED_TASKS.find((t) => t.skillId === skillId);
    if (task) {
      setActiveTab("grow");
      setActiveTask(task);
    }
  };

  const handleSubmitSimulatedApplication = (job: JobListing) => {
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
      lang === "my"
        ? "Skill Passport ဖြင့် စမ်းသပ်လျှောက်လွှာ တင်သွင်းပြီးပါပြီ!"
        : "Simulated portfolio application submitted!"
    );
  };

  // ==================== ONBOARDING SCREEN ====================
  if (!hasOnboarded) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-0 sm:p-6">
        <div className="w-full sm:max-w-[410px] min-h-dvh sm:min-h-[780px] sm:rounded-[38px] bg-[#FFF8EE] sm:shadow-[0_24px_70px_rgba(18,57,85,0.16)] sm:border-[5px] sm:border-[#123955]/10 flex flex-col justify-between p-6 relative overflow-hidden">
          {/* Top utility bar */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setDemoMode((d) => !d)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                demoMode
                  ? "bg-amber-100 border-amber-300 text-amber-900"
                  : "bg-white border-orange-200 text-body"
              }`}
            >
              {demoMode ? "● Demo Fallback" : "● Live Gemini AI"}
            </button>
            <button
              onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
              className="text-xs font-semibold text-heading bg-white/90 px-3 py-1 rounded-full border border-orange-100 shadow-sm"
            >
              {lang === "en" ? "မြန်မာ" : "English"}
            </button>
          </div>

          {/* Center logo + sunrise garden + NiNi */}
          <div className="flex flex-col items-center text-center my-4 space-y-4">
            <img
              src="/images/logo.png"
              alt="YAUNG NI ရောင်နီ"
              className="h-14 w-auto object-contain"
            />

            {/* Warm sunrise illustration banner with NiNi */}
            <div className="w-full rounded-3xl bg-gradient-to-b from-[#FFCA64]/50 via-[#FFDAC0]/70 to-[#9DC08B]/55 p-5 border border-orange-200/70 relative overflow-hidden flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFF2CD] to-[#FFAC00] opacity-75 blur-[1px] absolute top-3 right-6" />
              <NiNiAvatar
                pose="wave"
                size="lg"
                alt="NiNi waving hello"
                className="relative z-10 border-2 border-white shadow-warm"
              />
              <p className="relative z-10 mt-2 text-xs font-semibold text-heading bg-white/85 px-3 py-1 rounded-full">
                {lang === "my"
                  ? "မင်္ဂလာပါ! ကျွန်မက NiNi ပါ 🌅"
                  : "Mingalabar! I'm NiNi, your learning buddy 🌅"}
              </p>
            </div>

            <div>
              <h1 className="font-serif text-[26px] font-bold text-heading leading-tight">
                {lang === "my"
                  ? "ဘယ်အရာကို စတင်လေ့လာချင်လဲ?"
                  : "What would you love to try?"}
              </h1>
              <p className="text-sm text-body mt-1.5 leading-relaxed">
                {lang === "my"
                  ? "CV မလိုအပ်ပါ — သင့်အားလပ်ချိန်နှင့်ကိုက်ညီသော ၁၅ မိနစ်စာ သင်ခန်းစာများဖြင့် စတင်ပါ။"
                  : "No CV needed. Turn short daily moments at home into real work samples and flexible remote opportunities."}
              </p>
            </div>

            {/* Life-Constraint Quick Selector */}
            <div className="w-full rounded-2xl bg-white p-4 border border-orange-100 shadow-card text-left space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-heading">
                  {lang === "my"
                    ? "သင့်တစ်နေ့တာ အချိန်အခြေအနေ"
                    : "Your Daily Life Constraints"}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-brand-link">
                  Demo: Ma Aye
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] text-body block mb-1">
                    {lang === "my" ? "တစ်နေ့စုစုပေါင်းအချိန်" : "Total daily time"}
                  </label>
                  <select
                    value={profile.dailyTotalMinutes}
                    onChange={(e) =>
                      setProfile((p) => ({
                        ...p,
                        dailyTotalMinutes: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-xl bg-[#FFF8EE] border border-orange-200 px-2.5 py-2 text-xs font-semibold text-heading"
                  >
                    <option value={30}>30 mins / day</option>
                    <option value={60}>60 mins / day</option>
                    <option value={90}>90 mins / day</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-body block mb-1">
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
                    className="w-full rounded-xl bg-[#FFF8EE] border border-orange-200 px-2.5 py-2 text-xs font-semibold text-heading"
                  >
                    <option value={15}>15-min blocks</option>
                    <option value={30}>30-min blocks</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {(["smartphone", "laptop"] as DeviceType[]).map((dev) => (
                  <button
                    key={dev}
                    type="button"
                    onClick={() => setProfile((p) => ({ ...p, device: dev }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition ${
                      profile.device === dev
                        ? "bg-highlight border-orange-300 text-heading"
                        : "bg-[#FFF8EE] border-orange-100 text-body"
                    }`}
                  >
                    {dev === "smartphone" ? "📱 Smartphone" : "💻 Laptop"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Sunrise CTA */}
          <div className="space-y-2">
            <button
              onClick={handleFinishOnboarding}
              className="w-full py-3.5 rounded-full bg-action text-white font-semibold text-sm shadow-warm active:scale-[0.99] transition"
            >
              {lang === "my"
                ? "မအေး (Demo) အဖြစ် စတင်စိုက်ပျိုးရန် →"
                : "Plant My First Seed (Demo: Ma Aye)"}
            </button>
            <p className="text-[10px] text-center text-body/80">
              Small Moments. Real Skills. New Opportunities. • SDG 5.b
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN APP SHELL ====================
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-0 sm:py-6 sm:px-4">
      {/* Subtle Desktop Stage Helper Bar (hidden on tiny phones) */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-[420px] mb-2.5 px-2 text-xs text-heading/80">
        <span className="font-semibold">
          YAUNG NI • APT × UIT Prototype
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDemoMode((d) => !d)}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
              demoMode
                ? "bg-amber-100 border-amber-300 text-amber-900"
                : "bg-emerald-100 border-emerald-300 text-emerald-900"
            }`}
          >
            {demoMode ? "Demo Fallback ON" : "Live Gemini API"}
          </button>
          <button
            onClick={() => setHasOnboarded(false)}
            className="text-[11px] underline text-brand-link"
          >
            Onboarding
          </button>
        </div>
      </div>

      {/* Mobile App Container */}
      <div className="w-full sm:max-w-[420px] min-h-dvh sm:min-h-[800px] sm:max-h-[860px] sm:rounded-[38px] bg-[#FFF8EE] sm:shadow-[0_24px_70px_rgba(18,57,85,0.16)] sm:border-[5px] sm:border-[#123955]/10 flex flex-col relative overflow-hidden">
        {/* Toast notification */}
        {toast && (
          <div className="absolute top-16 left-4 right-4 z-40 rounded-2xl bg-[#123955] text-white text-xs font-medium px-4 py-3 shadow-lg flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Top App Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-5 pt-4 pb-3 bg-[#FFF8EE]/95 backdrop-blur border-b border-orange-100/80">
          <button
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2"
          >
            <img
              src="/images/logo.png"
              alt="YAUNG NI"
              className="h-9 w-auto object-contain"
            />
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDemoMode((d) => !d)}
              className="sm:hidden text-[10px] font-semibold px-2 py-1 rounded-full bg-amber-100 text-amber-900"
            >
              {demoMode ? "Demo" : "Live"}
            </button>
            <button
              onClick={() => setLang((l) => (l === "en" ? "my" : "en"))}
              className="text-xs font-semibold text-heading bg-white px-3 py-1.5 rounded-full border border-orange-100 shadow-sm"
            >
              {lang === "en" ? "English ▾" : "မြန်မာ ▾"}
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto px-5 pt-4 pb-28 space-y-5">
          {/* ================= TAB 1: HOME ================= */}
          {activeTab === "home" && (
            <>
              {/* Search bar */}
              <div className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 rounded-2xl bg-white border border-orange-100 px-3.5 py-2.5 shadow-sm">
                  <Search className="w-4 h-4 text-brand-link" />
                  <input
                    placeholder={
                      lang === "my"
                        ? "သင်ခန်းစာ သို့မဟုတ် အလုပ်ရှာရန်..."
                        : "Search skills, seeds, or jobs..."
                    }
                    className="w-full text-xs text-heading bg-transparent focus:outline-none placeholder:text-body/60"
                    onFocus={() => setActiveTab("jobs")}
                  />
                </div>
              </div>

              {/* Active Seed Highlight Card (Matches Yaung-Ni-Preview-Warm.png) */}
              <div
                onClick={() => setActiveTab("grow")}
                className="cursor-pointer rounded-3xl bg-highlight p-4 border border-orange-200/80 shadow-warm flex items-center justify-between gap-3 active:scale-[0.99] transition"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-link">
                    {lang === "my" ? "လက်ရှိစိုက်ပျိုးနေသော မျိုးစေ့" : "Active Seed • 14-Day Track"}
                  </span>
                  <h2 className="font-serif text-lg font-bold text-heading leading-snug">
                    {lang === "my"
                      ? "Online Shop မျိုးစေ့"
                      : "Online Shop Seed"}
                  </h2>
                  <p className="text-xs text-body">
                    {completedSkills.length}/{CURATED_TASKS.length}{" "}
                    {lang === "my"
                      ? "ကျွမ်းကျင်မှု ပြီးမြောက်ပြီ"
                      : "skills in Bloom Book"}
                  </p>
                  <p className="text-xs font-bold text-brand-link pt-1">
                    {lang === "my" ? "ဆက်လက်စိုက်ပျိုးရန် →" : "Continue growing →"}
                  </p>
                </div>
                <NiNiAvatar pose="sprout" size="md" alt="NiNi with sprout" />
              </div>

              {/* Browse Categories */}
              <div>
                <h3 className="font-serif text-base font-bold text-heading mb-3">
                  {lang === "my" ? "နယ်ပယ်များ ရွေးချယ်ရန်" : "Browse categories"}
                </h3>
                <div className="grid grid-cols-5 gap-2">
                  {CATEGORIES.map((cat, idx) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveTab(idx === 0 ? "grow" : "explore")}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-lg border shadow-sm ${
                          idx === 0
                            ? "bg-highlight border-orange-300"
                            : "bg-white border-orange-100"
                        }`}
                      >
                        {cat.emoji}
                      </div>
                      <span className="text-[10px] font-semibold text-heading text-center leading-tight">
                        {lang === "my" ? cat.labelMy : cat.labelEn}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Latest Creations (Work Samples Showcase) */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="font-serif text-base font-bold text-heading">
                    {lang === "my" ? "လက်ရာနမူနာများ" : "Latest creations & samples"}
                  </h3>
                  <button
                    onClick={() => setActiveTab("profile")}
                    className="text-xs font-semibold text-brand-link"
                  >
                    {lang === "my" ? "Bloom Book ကြည့်ရန်" : "View Bloom Book"}
                  </button>
                </div>

                <div className="space-y-3">
                  {LATEST_CREATIONS.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-3xl bg-white p-3.5 border border-orange-100 shadow-card space-y-2.5"
                    >
                      <div className="h-28 rounded-2xl bg-gradient-to-br from-[#FFF2CD] via-[#FFDAC0] to-[#FFE8D6] flex items-center justify-center relative">
                        <span className="text-5xl">{item.emoji}</span>
                        <span className="absolute top-2.5 right-2.5 text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/90 text-heading">
                          {item.tag}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-1">
                        <div>
                          <p className="font-serif text-sm font-bold text-heading">
                            {lang === "my" ? item.titleMy : item.title}
                          </p>
                          <p className="text-[11px] text-body">{item.creator}</p>
                        </div>
                        <span className="text-xs font-bold text-brand-link">
                          {item.price}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 2: EXPLORE ================= */}
          {activeTab === "explore" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-3xl bg-highlight p-4 border border-orange-200">
                <NiNiAvatar pose="welcome" size="md" alt="NiNi welcoming" />
                <div>
                  <h2 className="font-serif text-lg font-bold text-heading">
                    {lang === "my"
                      ? "အမျိုးသမီးများအတွက် လမ်းကြောင်းများ"
                      : "Explore Beginner Tracks"}
                  </h2>
                  <p className="text-xs text-body mt-0.5">
                    {lang === "my"
                      ? "MVP တွင် Online Shop Assistant လမ်းကြောင်းကို အပြည့်အဝစမ်းသပ်နိုင်ပါသည်။"
                      : "Try the full demand-driven Online Shop track live; more tracks expand in Phase 2."}
                  </p>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-4 border-2 border-orange-200 shadow-card space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Active MVP Track
                  </span>
                  <span className="text-xs font-semibold text-brand-link">
                    14 days • 15 min/day
                  </span>
                </div>
                <h3 className="font-serif text-base font-bold text-heading">
                  SME Online Shop & Social Media Assistant
                </h3>
                <p className="text-xs text-body leading-relaxed">
                  4 practical skills mapped directly to remote SME shop-helper listings: customer replies, product captions, order notes, and daily sheet summaries.
                </p>
                <button
                  onClick={() => setActiveTab("grow")}
                  className="w-full mt-2 py-2.5 rounded-full bg-action text-white text-xs font-semibold"
                >
                  Open My Garden →
                </button>
              </div>

              {[
                {
                  title: "Home Bakery Digital Storefront (Phase 2)",
                  desc: "Menu photography, pre-order scheduling & local delivery setup.",
                },
                {
                  title: "Basic Virtual Bookkeeping (Phase 2)",
                  desc: "Invoice tracking, expense sheets & weekly SME summaries.",
                },
              ].map((t, i) => (
                <div
                  key={i}
                  className="rounded-3xl bg-white/75 p-4 border border-orange-100 space-y-1 opacity-80"
                >
                  <span className="text-[10px] font-semibold text-body uppercase">
                    Planned Phase 2 Track
                  </span>
                  <h3 className="font-serif text-sm font-bold text-heading">
                    {t.title}
                  </h3>
                  <p className="text-xs text-body">{t.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* ================= TAB 3: MY GARDEN (GROW) ================= */}
          {activeTab === "grow" && (
            <div className="space-y-4">
              {/* Sunrise Garden Progress Card (Matches My Garden in preview) */}
              <div className="rounded-3xl bg-gradient-to-b from-[#FFCA64]/45 via-[#FFDAC0]/65 to-[#A8C686]/50 p-4 border border-orange-200 relative overflow-hidden">
                <div className="flex items-center gap-3.5 relative z-10">
                  <NiNiAvatar
                    pose={progressPercent === 100 ? "celebrate" : "sprout"}
                    size="md"
                    alt="NiNi growing sprout"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-lg font-bold text-heading">
                        {lang === "my" ? "ကျွန်မ၏ ဥယျာဉ်" : "My Garden"}
                      </h2>
                      <span className="text-xs font-bold text-brand-link bg-white/85 px-2.5 py-0.5 rounded-full">
                        {growthStage}
                      </span>
                    </div>
                    <p className="text-xs text-heading/90 mt-1 leading-relaxed">
                      {roadmapLoading
                        ? "NiNi is personalizing your pacing..."
                        : lang === "my"
                        ? niniNote.greetingMy
                        : niniNote.greetingEn}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3.5 bg-white/80 rounded-full h-2.5 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-action transition-all duration-500"
                    style={{ width: `${Math.max(12, progressPercent)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-heading mt-1.5">
                  <span>
                    {completedSkills.length} / {CURATED_TASKS.length} skills demonstrated
                  </span>
                  <span>
                    {profile.uninterruptedBlockMinutes}-min blocks •{" "}
                    {profile.device}
                  </span>
                </div>
              </div>

              {/* Pacing honesty note */}
              <p className="text-[11px] text-body bg-white/80 border border-orange-100 rounded-2xl px-3.5 py-2.5 leading-relaxed">
                🌱 {lang === "my" ? niniNote.pacingMy : niniNote.pacingEn}
              </p>

              {/* Curated Demand-Driven Micro-Tasks */}
              <div className="space-y-2.5">
                <h3 className="font-serif text-base font-bold text-heading">
                  {lang === "my"
                    ? "၁၄ ရက်တာ လက်တွေ့သင်ခန်းစာများ"
                    : "Demand-Driven Micro-Tasks"}
                </h3>

                {CURATED_TASKS.map((task) => {
                  const done = completedSkills.includes(task.skillId);
                  return (
                    <button
                      key={task.id}
                      onClick={() => setActiveTask(task)}
                      className={`w-full text-left rounded-2xl p-3.5 border shadow-card flex items-center justify-between gap-3 transition active:scale-[0.99] ${
                        done
                          ? "bg-white border-emerald-200"
                          : "bg-white border-orange-200 ring-1 ring-orange-200/60"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            done
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-highlight text-brand-link"
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Sprout className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-brand-link uppercase">
                              {task.dayRange} • {task.durationMinutes}m
                            </span>
                            {!done && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-orange-100 text-brand-link">
                                {lang === "my" ? "လိုအပ်နေသော Skill" : "Skill Gap"}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-heading leading-snug">
                            {lang === "my" ? task.titleMy : task.title}
                          </p>
                          <p className="text-[11px] text-body">
                            {done
                              ? lang === "my"
                                ? "Bloom Book တွင် သိမ်းပြီး • ထပ်မံလေ့ကျင့်နိုင်သည်"
                                : "In Bloom Book • Tap to view or retry"
                              : lang === "my"
                              ? "NiNi နှင့်လေ့ကျင့်ပြီး ကိုယ်တိုင်စစ်ဆေးရန် →"
                              : "Tap for Guided Practice & Independent Check"}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-body/60 shrink-0" />
                    </button>
                  );
                })}
              </div>

              {/* Bloom Book Shortcut */}
              <button
                onClick={() => setActiveTab("profile")}
                className="w-full rounded-2xl bg-white p-3.5 border border-orange-100 shadow-card flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-brand-link flex items-center justify-center">
                    <BookMarked className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-heading">
                      {lang === "my"
                        ? "Bloom Book (Skill Passport)"
                        : "Bloom Book (Skill Passport)"}
                    </p>
                    <p className="text-[11px] text-body">
                      {passport.length}{" "}
                      {lang === "my"
                        ? "ခုသော လက်တွေ့သက်သေများ ကြည့်ရန်"
                        : "inspectable work samples ready"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-body/60" />
              </button>
            </div>
          )}

          {/* ================= TAB 4: JOBS (DUAL-ROLE MARKETPLACE) ================= */}
          {activeTab === "jobs" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-heading">
                  {lang === "my" ? "အလုပ်အကိုင် အခွင့်အလမ်းများ" : "Job offers"}
                </h2>
                <button
                  onClick={() => setShowEmployerModal(true)}
                  className="text-xs font-bold px-3 py-1.5 rounded-full bg-action text-white shadow-sm"
                >
                  + {lang === "my" ? "အလုပ်တင်ရန် (Employer)" : "Post Job (Employer)"}
                </button>
              </div>

              {/* Search & Filter Pills (Matches preview) */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 rounded-2xl bg-white border border-orange-100 px-3.5 py-2.5 shadow-sm">
                  <Search className="w-4 h-4 text-brand-link" />
                  <input
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder={
                      lang === "my"
                        ? "အလုပ် သို့မဟုတ် လုပ်ငန်းရှာရန်..."
                        : "Search remote SME jobs..."
                    }
                    className="w-full text-xs text-heading bg-transparent focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  {(
                    [
                      { id: "all", en: "All jobs", my: "အားလုံး" },
                      { id: "remote", en: "Remote", my: "အွန်လိုင်း" },
                      { id: "part_time", en: "Part-time", my: "အချိန်ပိုင်း" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setJobFilter(f.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                        jobFilter === f.id
                          ? "bg-action text-white shadow-sm"
                          : "bg-highlight text-heading"
                      }`}
                    >
                      {lang === "my" ? f.my : f.en}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs font-semibold text-heading">
                {lang === "my"
                  ? "သင့် Online Shop မျိုးစေ့နှင့် ကိုက်ညီသော အလုပ်များ (Sample Listings)"
                  : "Based on your Online Shop seed (Sample Remote SME Listings)"}
              </p>

              {/* Job Cards with Deterministic Requirement Coverage */}
              <div className="space-y-3">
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
                    <div
                      key={job.id}
                      className="rounded-3xl bg-white p-4 border border-orange-100 shadow-card space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 mb-1">
                            <ShieldCheck className="w-3 h-3" />
                            {job.screeningLabel}
                          </span>
                          <h3 className="font-serif text-base font-bold text-heading leading-snug">
                            {lang === "my" ? job.titleMy : job.title}
                          </h3>
                          <p className="text-[11px] text-body">
                            {job.employer} • {job.schedule}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-body leading-relaxed">
                        {job.duties}
                      </p>

                      {/* Deterministic Skill Requirement Coverage */}
                      <div className="rounded-2xl bg-[#FFF8EE] p-3 border border-orange-100 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-heading">
                            {lang === "my"
                              ? "လိုအပ်သော Skill ကိုက်ညီမှု"
                              : "Requirement Coverage"}
                          </span>
                          <span className="font-bold text-brand-link">
                            {match.matched.length}/{job.requiredSkillIds.length}{" "}
                            skills ({match.coveragePercent}%)
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {job.requiredSkillIds.map((sid) => {
                            const hasSkill = match.matched.includes(sid);
                            return (
                              <button
                                key={sid}
                                type="button"
                                onClick={() =>
                                  !hasSkill && handleOpenTaskBySkill(sid)
                                }
                                className={`text-[10px] font-semibold px-2 py-1 rounded-full border ${
                                  hasSkill
                                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                    : "bg-orange-50 border-orange-200 text-brand-link hover:bg-orange-100"
                                }`}
                              >
                                {hasSkill ? "✓ " : "+ Practice: "}
                                {lang === "my"
                                  ? SKILL_LABELS[sid].my
                                  : SKILL_LABELS[sid].en}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div>
                          <p className="text-xs font-bold text-brand-link">
                            {job.statedPay}
                          </p>
                          <p className="text-[10px] text-body/80">
                            {job.verificationLabel} • Zero-Fee Policy
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setReportedJobIds((p) => [...p, job.id]);
                              showToast(
                                "Listing flagged for human safety review (Demo)."
                              );
                            }}
                            disabled={reported}
                            title="Report suspicious listing"
                            className="p-2 rounded-full bg-orange-50 text-body hover:text-red-700 disabled:opacity-40"
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setApplyPreviewJob(job)}
                            disabled={alreadyApplied}
                            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                              alreadyApplied
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-action text-white shadow-sm"
                            }`}
                          >
                            {alreadyApplied
                              ? lang === "my"
                                ? "လျှောက်ပြီး ✓"
                                : "Applied ✓"
                              : lang === "my"
                              ? "Portfolio ဖြင့်လျှောက်ရန်"
                              : "Apply with Passport"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB 5: PROFILE & BLOOM BOOK ================= */}
          {activeTab === "profile" && (
            <div className="space-y-4">
              {/* Profile Card */}
              <div className="rounded-3xl bg-white p-4 border border-orange-100 shadow-card flex items-center gap-3.5">
                <NiNiAvatar pose="heart" size="md" alt="NiNi heart" />
                <div className="flex-1">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    Fictional Demo Profile
                  </span>
                  <h2 className="font-serif text-lg font-bold text-heading mt-0.5">
                    {lang === "my" ? profile.nameMy : profile.name}
                  </h2>
                  <p className="text-xs text-body leading-snug">
                    {lang === "my" ? profile.bioMy : profile.bio}
                  </p>
                </div>
              </div>

              {/* Caregiving-friendly Pause Without Penalty */}
              <div className="rounded-2xl bg-highlight p-3.5 border border-orange-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-heading">
                  <Clock className="w-4 h-4 text-brand-link shrink-0" />
                  <span>
                    {profile.dailyTotalMinutes}m/day ({profile.uninterruptedBlockMinutes}m blocks) •{" "}
                    <Smartphone className="w-3 h-3 inline" /> {profile.device}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setProfile((p) => ({ ...p, paused: !p.paused }));
                    showToast(
                      !profile.paused
                        ? "Learning paused with zero penalty—take care of yourself!"
                        : "Welcome back! Ready whenever you are."
                    );
                  }}
                  className="text-[11px] font-bold px-3 py-1 rounded-full bg-white text-heading border border-orange-200 flex items-center gap-1 shrink-0"
                >
                  {profile.paused ? (
                    <>
                      <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Resume
                    </>
                  ) : (
                    <>
                      <PauseCircle className="w-3.5 h-3.5 text-brand-link" />
                      Pause
                    </>
                  )}
                </button>
              </div>

              {/* Bloom Book (Evidence-Based Skill Passport) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold text-heading">
                    {lang === "my"
                      ? "Bloom Book (Skill Passport)"
                      : "Bloom Book (Skill Passport)"}
                  </h3>
                  <span className="text-[10px] font-semibold text-body">
                    AI-assessed practice evidence
                  </span>
                </div>

                {passport.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-3xl bg-white p-4 border border-orange-100 shadow-card space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-brand-link">
                          {SKILL_LABELS[entry.skillId][lang]}
                        </span>
                        <h4 className="font-serif text-sm font-bold text-heading">
                          {lang === "my" ? entry.taskTitleMy : entry.taskTitle}
                        </h4>
                      </div>
                      <span className="text-sm font-bold px-2.5 py-1 rounded-xl bg-highlight text-heading">
                        {entry.score}/100
                      </span>
                    </div>

                    <div className="rounded-xl bg-[#FFF8EE] p-3 text-xs text-heading italic border border-orange-100">
                      &ldquo;{entry.submittedSample}&rdquo;
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {entry.rubric.map((r, idx) => (
                        <div
                          key={idx}
                          className="text-[10px] bg-orange-50/60 rounded-lg px-2 py-1 flex justify-between"
                        >
                          <span className="text-body truncate pr-1">
                            {lang === "my" ? r.criterionMy : r.criterion}
                          </span>
                          <span className="font-bold text-heading">
                            {r.score}/{r.max}
                          </span>
                        </div>
                      ))}
                    </div>

                    <p className="text-[10px] text-body/80">
                      {entry.evidenceLabel} • {entry.assessedAt}
                    </p>
                  </div>
                ))}
              </div>

              {/* Submitted Simulated Applications */}
              {applications.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-serif text-base font-bold text-heading">
                    {lang === "my"
                      ? "တင်သွင်းပြီးသော စမ်းသပ်လျှောက်လွှာများ"
                      : "Simulated Applications Sent"}
                  </h3>
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-bold text-emerald-900">
                        <span>{app.jobTitle}</span>
                        <span>{app.coveragePercent}% skills</span>
                      </div>
                      <p className="text-emerald-800">
                        {app.employer} • Sent at {app.submittedAt} (Simulated Demo Application)
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Bottom Floating Navigation Bar (Matches Yaung-Ni-Preview-Warm.png) */}
        <nav className="sticky bottom-0 z-30 bg-white/95 backdrop-blur border-t border-orange-100 shadow-nav px-3 py-2 flex items-end justify-around">
          <button
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
              activeTab === "home" ? "text-brand-link" : "text-body/70"
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold">
              {lang === "my" ? "ပင်မ" : "Home"}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("explore")}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
              activeTab === "explore" ? "text-brand-link" : "text-body/70"
            }`}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[10px] font-semibold">
              {lang === "my" ? "ရှာဖွေ" : "Explore"}
            </span>
          </button>

          {/* Center Floating Sunrise '+' Grow Button */}
          <button
            onClick={() => setActiveTab("grow")}
            className="flex flex-col items-center -mt-6"
          >
            <div
              className={`w-14 h-14 rounded-full bg-sunrise text-white shadow-warm flex items-center justify-center border-4 border-[#FFF8EE] transition ${
                activeTab === "grow" ? "scale-105" : ""
              }`}
            >
              <Plus className="w-7 h-7 stroke-[2.5]" />
            </div>
            <span
              className={`text-[10px] font-bold mt-0.5 ${
                activeTab === "grow" ? "text-brand-link" : "text-body/70"
              }`}
            >
              {lang === "my" ? "စိုက်ပျိုး" : "Grow"}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("jobs")}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
              activeTab === "jobs" ? "text-brand-link" : "text-body/70"
            }`}
          >
            <Briefcase className="w-5 h-5" />
            <span className="text-[10px] font-semibold">
              {lang === "my" ? "အလုပ်" : "Jobs"}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
              activeTab === "profile" ? "text-brand-link" : "text-body/70"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-semibold">
              {lang === "my" ? "ပရိုဖိုင်" : "Profile"}
            </span>
          </button>
        </nav>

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
            onJobPublished={(newJob) => setJobs((prev) => [newJob, ...prev])}
          />
        )}

        {/* Consent & Portfolio Preview Sheet before Simulated Application */}
        {applyPreviewJob && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-[2px] p-0 sm:p-4">
            <div className="w-full max-w-[420px] rounded-t-3xl sm:rounded-3xl bg-[#FFF8EE] p-5 shadow-2xl border border-orange-100 space-y-4">
              <div className="flex items-center gap-3">
                <NiNiAvatar pose="heart" size="sm" alt="NiNi consent" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-brand-link">
                    Consent & Portfolio Preview
                  </span>
                  <h3 className="font-serif text-base font-bold text-heading">
                    {applyPreviewJob.title}
                  </h3>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-3.5 border border-orange-100 space-y-2 text-xs">
                <p className="font-bold text-heading">
                  Work samples you will share with {applyPreviewJob.employer}:
                </p>
                {passport
                  .filter((p) =>
                    applyPreviewJob.requiredSkillIds.includes(p.skillId)
                  )
                  .map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl bg-[#FFF8EE] p-2.5 border border-orange-100"
                    >
                      <div className="flex justify-between font-bold text-heading">
                        <span>{SKILL_LABELS[p.skillId].en}</span>
                        <span className="text-brand-link">{p.score}/100</span>
                      </div>
                      <p className="text-[11px] text-body italic mt-1 line-clamp-2">
                        &ldquo;{p.submittedSample}&rdquo;
                      </p>
                    </div>
                  ))}
                <p className="text-[10px] text-body/80 pt-1">
                  Note: Participating employers decide whether to accept portfolio-based applications. This prototype submits a simulated application—no personal ID is shared.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setApplyPreviewJob(null)}
                  className="flex-1 py-3 rounded-full bg-white border border-orange-200 text-xs font-bold text-heading"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    handleSubmitSimulatedApplication(applyPreviewJob)
                  }
                  className="flex-1 py-3 rounded-full bg-action text-white text-xs font-bold shadow-warm"
                >
                  Confirm & Apply (Simulated)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
