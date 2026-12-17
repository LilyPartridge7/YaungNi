"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CakeSlice,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  HeartHandshake,
  Scissors,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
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
import { NiNiAvatar } from "./NiNiAvatar";

interface ExploreTabProps {
  lang: Language;
  completedSkills: SkillId[];
  passport: SkillPassportEntry[];
  onStartTask: (task: MicroTask) => void;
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
  completedSkills,
  passport,
  onStartTask,
  onOpenGarden,
}: ExploreTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    SKILL_TRACKS[0].id
  );
  const [searchQuery, setSearchQuery] = useState("");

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

  const activeTrack =
    visibleTracks.find((t) => t.id === selectedTrackId) ??
    visibleTracks[0] ??
    SKILL_TRACKS[0];

  const activeTrackTasks = useMemo(() => {
    return CURATED_TASKS.filter((t) => t.trackId === activeTrack.id);
  }, [activeTrack]);

  const totalVerifiedCount = completedSkills.length;

  return (
    <div className="space-y-8 animate-view-enter">
      {/* Header (02_Explore.png + 11_Choose_a_seed.png) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em]">
            {lang === "my"
              ? "အမျိုးသမီးများအတွက် လက်တွေ့ Skill သင်တန်းများ"
              : "Explore skill courses"}
          </h1>
          <p className="text-sm text-[#6B5446] mt-1">
            {lang === "my"
              ? `တစ်နေ့ ၁၅ မိနစ်စာ လေ့ကျင့်ပြီး Rubric ဖြင့် ကိုယ်တိုင်စစ်ဆေးနိုင်သော လက်တွေ့သင်ခန်းစာ ${CURATED_TASKS.length} ခု။`
              : `Choose from ${SKILL_TRACKS.length} practical courses (${CURATED_TASKS.length} lessons), practice with NiNi, and pass rubric skill checks for your Skill Passport.`}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#EFE2D2] text-xs font-semibold text-heading self-start md:self-auto">
          <Sparkles className="w-4 h-4 text-[#E65A0B]" />
          <span className="tabular">
            {totalVerifiedCount} / {CURATED_TASKS.length}{" "}
            {lang === "my" ? "Skill စစ်ဆေးပြီး" : "skills checked"}
          </span>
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

      {/* Track Selector Grid (11_Choose_a_seed.png) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleTracks.map((track) => {
          const Icon = getTrackIcon(track.category);
          const isSelected = activeTrack.id === track.id;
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
              onClick={() => setSelectedTrackId(track.id)}
              className={`text-left rounded-3xl p-5 border transition btn-tactile flex flex-col justify-between gap-4 ${
                isSelected
                  ? "bg-[#FFEBD6] border-[#E68A4C] shadow-sm"
                  : "bg-white border-[#EFE2D2] shadow-card hover:bg-[#FFFBF5]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#F0D6BC] text-[#C84B0E] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/90 text-[#6B5446] border border-[#EFE2D2]">
                    {track.sdgTag}
                  </span>
                </div>

                <div>
                  <h2 className="font-serif text-lg font-semibold text-heading leading-snug">
                    {lang === "my" ? track.titleMy : track.title}
                  </h2>
                  <p className="text-xs text-[#6B5446] mt-1 line-clamp-2">
                    {lang === "my" ? track.subtitleMy : track.subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 w-full">
                <div className="flex items-center justify-between text-[11px] font-semibold text-heading tabular">
                  <span>
                    {doneCount}/{track.skillIds.length}{" "}
                    {lang === "my" ? "ပြီးမြောက်" : "checked"}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/90 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-action transition-all duration-500"
                    style={{ width: `${Math.max(8, pct)}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Track Lessons + How Skill Checking Works (2-Column Split like 11_Choose_a_seed.png) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Real Interactive Skill Lessons (8 cols) */}
        <div className="lg:col-span-8 rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F2E4D4]">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {lang === "my" ? "စစ်ဆေးနိုင်ပြီ" : "Live Skill Checks"}
                </span>
                <span className="text-xs text-[#7A5E4B]">
                  {lang === "my"
                    ? activeTrack.durationLabelMy
                    : activeTrack.durationLabel}
                </span>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-heading mt-1.5">
                {lang === "my" ? activeTrack.titleMy : activeTrack.title}
              </h2>
            </div>

            {activeTrack.isFlagship && (
              <button
                type="button"
                onClick={onOpenGarden}
                className="px-4 py-2 rounded-full bg-[#FFEBD6] text-[#B84309] text-xs font-semibold hover:bg-[#FFE0C2] transition inline-flex items-center gap-1.5 btn-tactile"
              >
                <span>{lang === "my" ? "3D ဥယျာဉ်ကြည့်ရန်" : "Open 3D Garden"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-3.5">
            {activeTrackTasks.map((task, idx) => {
              const done = completedSkills.includes(task.skillId);
              const passportEntry = passport.find(
                (p) => p.skillId === task.skillId
              );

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
                        <span className="text-[11px] font-semibold text-[#7A5E4B]">
                          0{idx + 1} · {task.dayRange}
                        </span>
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
                        {lang === "my" ? task.microLessonMy : task.microLesson}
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
        </div>

        {/* Right: How Skill Checking Works Card (11_Choose_a_seed.png) */}
        <div className="lg:col-span-4 rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-5">
          <div className="flex justify-center">
            <NiNiAvatar pose="sprout" size="lg" alt="NiNi holding sprout" />
          </div>
          <h3 className="font-serif text-2xl font-semibold text-heading">
            {lang === "my" ? "ဘယ်လိုစစ်ဆေးမလဲ" : "How it works"}
          </h3>
          <ol className="space-y-3.5 text-sm text-[#5C4435]">
            <li className="flex items-start gap-3">
              <span className="font-bold text-[#D9480F] tabular">01</span>
              <span>
                {lang === "my"
                  ? "၁၅ မိနစ်စာ လက်တွေ့သင်ခန်းစာကို ဖတ်ပြီး NiNi နှင့် လေ့ကျင့်ပါ။"
                  : "Read the 15-minute micro-lesson and ask NiNi for guided coaching hints."}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-[#D9480F] tabular">02</span>
              <span>
                {lang === "my"
                  ? "ကိုယ်တိုင်စစ်ဆေးမှု (Independent Assessment) တွင် အဖြေတင်သွင်းပါ။"
                  : "Switch to Independent Assessment and submit your own practical work sample."}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold text-[#D9480F] tabular">03</span>
              <span>
                {lang === "my"
                  ? "Rubric အမှတ်နှင့် အထောက်အထားကို Skill Passport တွင် သိမ်းဆည်းပါ။"
                  : "Receive transparent rubric feedback and add verified evidence to your Skill Passport."}
              </span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
