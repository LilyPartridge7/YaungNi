"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CakeSlice,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  HeartHandshake,
  LayoutGrid,
  Scissors,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sprout,
  Video,
} from "lucide-react";
import { CURATED_TASKS, SKILL_TRACKS } from "@/lib/catalog";
import {
  Language,
  MicroTask,
  SkillId,
  SkillPassportEntry,
  SkillTrack,
} from "@/lib/types";
import { FlowerBloomCard } from "./FlowerBloomCard";
import { PracticeLabModal } from "./PracticeLabModal";

interface ExploreTabProps {
  lang: Language;
  demoMode: boolean;
  isLowEndDevice: boolean;
  waterRippleKey: number;
  completedSkills: SkillId[];
  passport: SkillPassportEntry[];
  selectedTrackView: string | null;
  activeTask: MicroTask | null;
  onSelectTrackView: (trackIdOrAll: string | null) => void;
  onStartTask: (task: MicroTask) => void;
  onCloseTask: () => void;
  onAssessmentComplete: (entry: SkillPassportEntry) => void;
  onOpenGarden: () => void;
}

function getTrackIcon(category: SkillTrack["category"]) {
  if (category === "Food Business") return CakeSlice;
  if (category === "Finance & Safety") return ShieldCheck;
  if (category === "Crafts") return Scissors;
  if (category === "Customer Care") return HeartHandshake;
  if (category === "Digital Office") return FileSpreadsheet;
  if (category === "Content & Video") return Video;
  return ShoppingBag;
}

export function ExploreTab({
  lang,
  demoMode,
  isLowEndDevice,
  waterRippleKey,
  completedSkills,
  passport,
  selectedTrackView,
  activeTask,
  onSelectTrackView,
  onStartTask,
  onCloseTask,
  onAssessmentComplete,
  onOpenGarden,
}: ExploreTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [skillsPageSearch, setSkillsPageSearch] = useState("");

  const categories = [
    { id: "All", en: "All Courses", my: "သင်တန်းအားလုံး" },
    { id: "Online Shop", en: "Online Shop", my: "အွန်လိုင်းဆိုင်" },
    { id: "Food Business", en: "Food Business", my: "မုန့်နှင့်အစားအစာ" },
    { id: "Finance & Safety", en: "Finance & Safety", my: "စာရင်းနှင့်လုံခြုံရေး" },
    { id: "Crafts", en: "Crafts", my: "လက်မှုပညာ" },
    { id: "Customer Care", en: "Customer Care", my: "ဖောက်သည်ဝန်ဆောင်မှု" },
    { id: "Digital Office", en: "Digital Office", my: "အွန်လိုင်းရုံးအကူ" },
    { id: "Content & Video", en: "Content & Video", my: "ဗီဒီယိုနှင့် Live" },
  ];

  const visibleTracks = useMemo(() => {
    return SKILL_TRACKS.filter((track) => {
      if (selectedCategory !== "All" && track.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const tasksInTrack = CURATED_TASKS.filter((t) => t.trackId === track.id);
        return (
          track.title.toLowerCase().includes(q) ||
          track.subtitle.toLowerCase().includes(q) ||
          tasksInTrack.some(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.microLesson.toLowerCase().includes(q)
          )
        );
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  const totalVerifiedCount = completedSkills.length;

  const openSkillsPage = (trackIdOrAll: string) => {
    onCloseTask();
    setSkillsPageSearch("");
    onSelectTrackView(trackIdOrAll);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // ==================== VIEW B: DEDICATED SKILLS PAGE (WITH BLOOMING FLOWER BESIDE IT) ====================
  if (selectedTrackView !== null) {
    const isAllSkillsView = selectedTrackView === "all";
    const activeTrack = isAllSkillsView
      ? null
      : SKILL_TRACKS.find((t) => t.id === selectedTrackView) ?? SKILL_TRACKS[0];

    const trackTasks = isAllSkillsView
      ? CURATED_TASKS
      : CURATED_TASKS.filter((t) => t.trackId === activeTrack?.id);

    const filteredTasks = skillsPageSearch.trim()
      ? trackTasks.filter((t) => {
          const q = skillsPageSearch.toLowerCase();
          return (
            t.title.toLowerCase().includes(q) ||
            t.titleMy.toLowerCase().includes(q) ||
            t.microLesson.toLowerCase().includes(q)
          );
        })
      : trackTasks;

    const doneInView = trackTasks.filter((t) =>
      completedSkills.includes(t.skillId)
    ).length;

    const nextPendingTask = trackTasks.find(
      (t) => !completedSkills.includes(t.skillId)
    );

    const flowerBadgeLabel = isAllSkillsView
      ? lang === "my"
        ? "Skill အားလုံး ဥယျာဉ်"
        : "All Skills Garden"
      : lang === "my"
      ? activeTrack!.titleMy
      : activeTrack!.title;

    return (
      <div className="space-y-6 animate-view-enter">
        {/* Top Back Bar & Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                onCloseTask();
                onSelectTrackView(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C84B0E] hover:text-[#9A380A] transition btn-tactile"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {lang === "my" ? "သင်တန်းအားလုံးသို့ ပြန်သွားရန်" : "Back to all courses"}
              </span>
            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {lang === "my" ? "စစ်ဆေးနိုင်ပြီ" : "Live Skill Checks"}
                </span>
                <span className="text-xs text-[#7A5E4B] tabular">
                  {doneInView} / {trackTasks.length}{" "}
                  {lang === "my" ? "ပြီးမြောက်" : "completed"}
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em] mt-1.5">
                {isAllSkillsView
                  ? lang === "my"
                    ? "လက်တွေ့ Skill သင်ခန်းစာများ အားလုံး"
                    : "All Practical Skills"
                  : lang === "my"
                  ? activeTrack!.titleMy
                  : activeTrack!.title}
              </h1>
              <p className="text-sm text-[#6B5446] mt-1">
                {isAllSkillsView
                  ? lang === "my"
                    ? "သင်ခန်းစာတစ်ခုပြီးမြောက်တိုင်း သင့်ဘေးရှိ ပန်းပင်လေး ကြီးထွားပွင့်လန်းလာမည်။"
                    : "Pick any skill below and watch your flower bloom right beside the lesson as you complete it."
                  : lang === "my"
                  ? activeTrack!.subtitleMy
                  : activeTrack!.subtitle}
              </p>
            </div>
          </div>

          {activeTrack?.isFlagship && (
            <button
              type="button"
              onClick={onOpenGarden}
              className="px-4 py-2.5 rounded-full bg-[#FFEBD6] text-[#B84309] text-xs font-semibold hover:bg-[#FFE0C2] transition inline-flex items-center gap-1.5 self-start md:self-auto btn-tactile"
            >
              <Sprout className="w-4 h-4" />
              <span>{lang === "my" ? "My Garden ဖွင့်ရန်" : "Open My Garden"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick Track Switcher Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => openSkillsPage("all")}
            className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5 btn-tactile ${
              isAllSkillsView
                ? "bg-action text-white border-transparent shadow-sm"
                : "bg-white border-[#EFE2D2] text-[#5C4435] hover:bg-[#FFF1DF]"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>
              {lang === "my"
                ? `Skill အားလုံး (${CURATED_TASKS.length})`
                : `All Skills (${CURATED_TASKS.length})`}
            </span>
          </button>

          {SKILL_TRACKS.map((track) => {
            const active = !isAllSkillsView && activeTrack?.id === track.id;
            const doneCount = track.skillIds.filter((id) =>
              completedSkills.includes(id)
            ).length;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => openSkillsPage(track.id)}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition btn-tactile ${
                  active
                    ? "bg-action text-white border-transparent shadow-sm"
                    : "bg-white border-[#EFE2D2] text-[#5C4435] hover:bg-[#FFF1DF]"
                }`}
              >
                {lang === "my" ? track.category : track.category} ({doneCount}/
                {track.skillIds.length})
              </button>
            );
          })}
        </div>

        {/* 2-COLUMN SIDE-BY-SIDE LAYOUT: BLOOMING FLOWER (LEFT) + ALL SKILLS OR ACTIVE LESSON (RIGHT) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Live 3D Blooming Flower (Sticky on Desktop so it stays visible beside the lesson!) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <FlowerBloomCard
              badgeLabel={flowerBadgeLabel}
              completedCount={doneInView}
              totalSteps={trackTasks.length}
              lang={lang}
              isLowEndDevice={isLowEndDevice}
              waterRippleKey={waterRippleKey}
              nextTaskTitle={
                nextPendingTask
                  ? lang === "my"
                    ? nextPendingTask.titleMy
                    : nextPendingTask.title
                  : undefined
              }
            />
          </div>

          {/* Right: Active Lesson Window (Inline, beside flower!) OR All Skills List */}
          <div className="lg:col-span-7">
            {activeTask ? (
              <PracticeLabModal
                key={activeTask.id}
                task={activeTask}
                lang={lang}
                demoMode={demoMode}
                inline
                onClose={onCloseTask}
                onAssessmentComplete={onAssessmentComplete}
              />
            ) : (
              <section className="rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F2E4D4]">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-heading">
                      {lang === "my" ? "သင်ခန်းစာများ" : "Skill Lessons"}
                    </h2>
                    <p className="text-xs text-[#6B5446] mt-0.5">
                      {lang === "my"
                        ? "သင်ခန်းစာတစ်ခုကို ရွေးချယ်ပြီး ဘေးရှိပန်းပင်လေး ပွင့်လန်းလာအောင် လေ့ကျင့်ပါ။"
                        : "Select any skill to open the lesson right beside your blooming flower."}
                    </p>
                  </div>

                  {trackTasks.length > 4 && (
                    <div className="sm:w-56 flex items-center gap-2 rounded-full bg-[#FFF9F1] border border-[#EFE2D2] px-3.5 py-2 focus-within:border-[#E65A0B] transition">
                      <Search className="w-3.5 h-3.5 text-[#8A6D5A] shrink-0" />
                      <input
                        value={skillsPageSearch}
                        onChange={(e) => setSkillsPageSearch(e.target.value)}
                        placeholder={
                          lang === "my" ? "Skill ရှာရန်..." : "Filter skills..."
                        }
                        className="w-full text-xs text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
                      />
                    </div>
                  )}
                </div>

                {filteredTasks.length === 0 ? (
                  <div className="rounded-2xl bg-[#FFFDF9] border border-[#EFE2D2] p-8 text-center space-y-2">
                    <p className="text-sm font-semibold text-heading">
                      {lang === "my"
                        ? "ရှာဖွေမှုနှင့် ကိုက်ညီသော သင်ခန်းစာ မတွေ့ပါ။"
                        : "No matching skills found."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSkillsPageSearch("")}
                      className="text-xs font-semibold text-[#C84B0E] hover:underline"
                    >
                      {lang === "my" ? "ရှာဖွေမှု ရှင်းရန်" : "Clear filter"}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {filteredTasks.map((task, idx) => {
                      const done = completedSkills.includes(task.skillId);
                      const passportEntry = passport.find(
                        (p) => p.skillId === task.skillId
                      );
                      const trackMeta = isAllSkillsView
                        ? SKILL_TRACKS.find((tr) => tr.id === task.trackId)
                        : null;

                      return (
                        <article
                          key={task.id}
                          className={`rounded-2xl p-4 sm:p-5 border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            done
                              ? "bg-emerald-50/40 border-emerald-200/80"
                              : "bg-[#FFFDF9] border-[#EFE2D2] hover:border-[#E68A4C] hover:bg-[#FFF9F1]"
                          }`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div
                              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                                done
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-[#FFF1DF] text-[#C84B0E]"
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="w-5 h-5" />
                              ) : (
                                <BookOpen className="w-5 h-5" />
                              )}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[11px] font-semibold text-[#7A5E4B] tabular">
                                  {String(idx + 1).padStart(2, "0")} · {task.dayRange}
                                </span>
                                {trackMeta && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FFEBD6] text-[#B84309]">
                                    {trackMeta.category}
                                  </span>
                                )}
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-[#EEDBC6] text-[#6B5446] inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {task.durationMinutes}m
                                </span>
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-[#EEDBC6] text-[#6B5446] inline-flex items-center gap-1">
                                  <Smartphone className="w-3 h-3" />
                                  {task.level}
                                </span>
                              </div>
                              <h3 className="font-serif text-lg font-semibold text-heading leading-snug">
                                {lang === "my" ? task.titleMy : task.title}
                              </h3>
                              <p className="text-xs text-[#5C4435] leading-relaxed">
                                {lang === "my"
                                  ? task.microLessonMy
                                  : task.microLesson}
                              </p>
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                            {passportEntry && (
                              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 tabular">
                                {passportEntry.score}/100 ✓
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => onStartTask(task)}
                              className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition btn-tactile ${
                                done
                                  ? "bg-white border border-[#EEDBC6] text-heading hover:bg-[#FFF1DF]"
                                  : "bg-action text-white shadow-sm hover:opacity-95"
                              }`}
                            >
                              <span>
                                {done
                                  ? lang === "my"
                                    ? "ပြန်လေ့ကျင့်"
                                    : "Review"
                                  : lang === "my"
                                  ? "Skill စစ်ဆေးရန်"
                                  : "Check Skill"}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW A: COURSES OVERVIEW PAGE ====================
  return (
    <div className="space-y-8 animate-view-enter">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em]">
            {lang === "my"
              ? "အမျိုးသမီးများအတွက် လက်တွေ့ Skill သင်တန်းများ"
              : "Explore skill courses"}
          </h1>
          <p className="text-sm text-[#6B5446] mt-1">
            {lang === "my"
              ? `သင်တန်း ${SKILL_TRACKS.length} ခု (လက်တွေ့သင်ခန်းစာ ${CURATED_TASKS.length} ခု) ထဲမှ ရွေးချယ်ပြီး ဘေးရှိပန်းပင်လေး ပွင့်လန်းလာအောင် လေ့ကျင့်ပါ။`
              : `Choose from ${SKILL_TRACKS.length} practical courses (${CURATED_TASKS.length} lessons), practice with NiNi, and watch your flower bloom beside every skill.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#EFE2D2] text-xs font-semibold text-heading">
            <Sparkles className="w-4 h-4 text-[#E65A0B]" />
            <span className="tabular">
              {totalVerifiedCount} / {CURATED_TASKS.length}{" "}
              {lang === "my" ? "Skill စစ်ဆေးပြီး" : "skills checked"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => openSkillsPage("all")}
            className="px-4 py-2 rounded-full bg-action text-white text-xs font-semibold shadow-warm hover:opacity-95 transition inline-flex items-center gap-1.5 btn-tactile"
          >
            <Sprout className="w-4 h-4" />
            <span>
              {lang === "my"
                ? `Skill အားလုံးကြည့်ရန် (${CURATED_TASKS.length})`
                : `View All Skills (${CURATED_TASKS.length})`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 flex-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold border transition btn-tactile ${
                  active
                    ? "bg-action text-white border-transparent shadow-sm"
                    : "bg-white border-[#EFE2D2] text-[#5C4435] hover:bg-[#FFF1DF]"
                }`}
              >
                {lang === "my" ? cat.my : cat.en}
              </button>
            );
          })}
        </div>

        <div className="sm:w-64 flex items-center gap-2 rounded-full bg-white border border-[#EFE2D2] px-4 py-2 focus-within:border-[#E65A0B] transition">
          <Search className="w-4 h-4 text-[#8A6D5A] shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === "my" ? "သင်ခန်းစာ ရှာရန်..." : "Search lessons..."
            }
            className="w-full text-xs text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
          />
        </div>
      </div>

      {/* Track Selector Grid — clicking any course opens its dedicated Skills + Flower page */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleTracks.map((track) => {
          const Icon = getTrackIcon(track.category);
          const doneCount = track.skillIds.filter((id) =>
            completedSkills.includes(id)
          ).length;
          const pct = Math.round(
            (doneCount / Math.max(1, track.skillIds.length)) * 100
          );

          return (
            <button
              key={track.id}
              type="button"
              onClick={() => openSkillsPage(track.id)}
              className="text-left rounded-3xl p-5 border bg-white border-[#EFE2D2] shadow-card hover:border-[#E68A4C] hover:bg-[#FFFBF5] transition card-lift btn-tactile flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF6EB] border border-[#F0D6BC] text-[#C84B0E] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#FFFDF9] text-[#6B5446] border border-[#EFE2D2]">
                    {track.sdgTag}
                  </span>
                </div>

                <div>
                  <h2 className="font-serif text-lg font-semibold text-heading leading-snug group-hover:text-[#C84B0E] transition">
                    {lang === "my" ? track.titleMy : track.title}
                  </h2>
                  <p className="text-xs text-[#6B5446] mt-1 line-clamp-2">
                    {lang === "my" ? track.subtitleMy : track.subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 w-full">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-heading tabular">
                    <span>
                      {doneCount}/{track.skillIds.length}{" "}
                      {lang === "my" ? "ပြီးမြောက်" : "checked"}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#F5E7D7] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-action transition-all duration-500"
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 text-xs font-semibold text-[#C84B0E]">
                  <span>
                    {lang === "my" ? "သင်ခန်းစာများ ဖွင့်ရန်" : "Open skills & flower"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Compact 3-Step How Skill Checking Works Banner */}
      <section className="rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-xl font-semibold text-heading">
            {lang === "my" ? "ဘယ်လိုစစ်ဆေးမလဲ" : "How skill checking works"}
          </h3>
          <span className="text-xs text-[#6B5446]">
            {lang === "my"
              ? "သင်ခန်းစာတိုင်းတွင် ဘေးရှိပန်းပင်လေး တိုက်ရိုက်ပွင့်လန်းမည်"
              : "Every course page shows your 3D flower blooming live beside each lesson"}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[#5C4435]">
          <div className="flex items-start gap-3 rounded-2xl bg-[#FFFDF9] border border-[#EFE2D2] p-4">
            <span className="font-bold text-[#D9480F] tabular">01</span>
            <span>
              {lang === "my"
                ? "၁၅ မိနစ်စာ လက်တွေ့သင်ခန်းစာကို ဖတ်ပြီး NiNi နှင့် လေ့ကျင့်ပါ။"
                : "Read the 15-minute micro-lesson and ask NiNi for guided coaching hints."}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-[#FFFDF9] border border-[#EFE2D2] p-4">
            <span className="font-bold text-[#D9480F] tabular">02</span>
            <span>
              {lang === "my"
                ? "ကိုယ်တိုင်စစ်ဆေးမှု (Submit Work) တွင် အဖြေတင်သွင်းပါ။"
                : "Switch to Submit Work and submit your own practical work sample."}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-2xl bg-[#FFFDF9] border border-[#EFE2D2] p-4">
            <span className="font-bold text-[#D9480F] tabular">03</span>
            <span>
              {lang === "my"
                ? "Rubric အမှတ်နှင့်အတူ ဘေးရှိပန်းပင်လေး ပွင့်လန်းလာပြီး Skill Passport တွင် သိမ်းဆည်းပါ။"
                : "Watch your flower bloom right beside the lesson and save verified evidence to your Skill Passport."}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
