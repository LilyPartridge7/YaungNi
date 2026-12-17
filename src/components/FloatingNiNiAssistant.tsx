"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { SKILL_LABELS } from "@/lib/catalog";
import { postJson } from "@/lib/postJson";
import {
  JobListing,
  Language,
  SkillId,
  SkillPassportEntry,
} from "@/lib/types";
import { NiNiAvatar, NiNiPose } from "./NiNiAvatar";

interface FloatingNiNiAssistantProps {
  lang: Language;
  demoMode: boolean;
  completedSkills: SkillId[];
  jobs: JobListing[];
  onSavePassportEntry: (entry: SkillPassportEntry) => void;
  onOpenJobs: () => void;
  onOpenTaskBySkill: (skillId: SkillId) => void;
  onOpenPassport: () => void;
}

type AssistantTab = "analyze" | "passport" | "lesson";

interface JobMatchItem {
  jobId: string;
  title: string;
  titleMy: string;
  employer: string;
  schedule: string;
  statedPay: string;
  coveragePercent: number;
  matchedSkills: SkillId[];
  missingSkills: SkillId[];
}

interface AnalyzeResult {
  summaryEn: string;
  summaryMy: string;
  strengths: string[];
  nextStepEn: string;
  nextStepMy: string;
  matches: JobMatchItem[];
  source: "gemini" | "demo_fallback";
}

interface LessonPlanDay {
  day: string;
  dayMy: string;
  titleEn: string;
  titleMy: string;
  duration: string;
  activityEn: string;
  activityMy: string;
  linkedSkillId?: SkillId;
}

interface LessonPlanResult {
  planTitleEn: string;
  planTitleMy: string;
  overviewEn: string;
  overviewMy: string;
  days: LessonPlanDay[];
  source: "gemini" | "demo_fallback";
}

const QA_SKILL_OPTIONS: Array<{
  skillId: SkillId;
  en: string;
  my: string;
  questions: Array<{ qEn: string; qMy: string; sampleEn: string; sampleMy: string }>;
}> = [
  {
    skillId: "skill-product-caption",
    en: "Product Caption",
    my: "ကုန်ပစ္စည်း Caption",
    questions: [
      {
        qEn: "What handmade product or shop item would you like to write a post for?",
        qMy: "ဘယ်လက်မှုပစ္စည်း သို့မဟုတ် ဆိုင်ကုန်ပစ္စည်းအတွက် ပို့စ်ရေးချင်ပါသလဲ?",
        sampleEn: "Homemade chocolate cookies (6 pieces for 5,000 MMK) for weekend tea time.",
        sampleMy: "စနေ-တနင်္ဂနွေ လက်ဖက်ရည်သောက်ချိန်အတွက် အိမ်လုပ်ချောကလက်ကွတ်ကီး (၆ ခု - ၅,၀၀၀ ကျပ်)။",
      },
      {
        qEn: "Write a short 2-line caption with the price and how customers can pre-order.",
        qMy: "ဈေးနှုန်းနှင့် ကြိုတင်မှာယူနည်းပါဝင်သော Caption တို ၂ ကြောင်း ရေးပြပါ။",
        sampleEn: "Freshly baked chocolate cookies made with love! 6 rich pieces for 5,000 MMK — DM us today for tomorrow's fresh Yangon delivery.",
        sampleMy: "လတ်လတ်ဆတ်ဆတ်ဖုတ်ထားတဲ့ ချောကလက်ကွတ်ကီး ၆ ခု ၅,၀၀၀ ကျပ်! ယနေ့ Messenger မှာ ကြိုမှာရင် မနက်ဖြန် ရန်ကုန်အရောက်ပို့ပေးပါမယ်။",
      },
      {
        qEn: "What extra detail builds buyer trust (e.g. delivery window or payment)?",
        qMy: "ဖောက်သည်ယုံကြည်မှုတိုးစေမည့် အချက်တစ်ခု ထပ်ဖြည့်ပြောပြပါ (ဥပမာ - ပို့ချိန် သို့မဟုတ် ငွေချေနည်း)။",
        sampleEn: "We accept Cash on Delivery or KBZPay and deliver between 2–5 PM with a handwritten care note.",
        sampleMy: "COD သို့မဟုတ် KBZPay လက်ခံပြီး နေ့လယ် ၂–၅ နာရီအတွင်း ပို့ဆောင်ပေးပါတယ်။",
      },
    ],
  },
  {
    skillId: "skill-customer-reply",
    en: "Customer Reply",
    my: "ဖောက်သည်ဖြေကြားခြင်း",
    questions: [
      {
        qEn: "A customer messages: 'How much is the vanilla cupcake box and can you deliver tomorrow?' How do you greet & answer the price?",
        qMy: "ဖောက်သည်က 'ဗနီလာကပ်ကိတ်ဘူး ဘယ်လောက်လဲ၊ မနက်ဖြန်ပို့နိုင်လား' မေးလာရင် ဘယ်လိုနှုတ်ဆက်ပြီး ဈေးဖြေမလဲ?",
        sampleEn: "Mingalabar! Thank you for messaging Thiri Bakes. Our 6-piece Vanilla Cupcake Box is 12,000 MMK.",
        sampleMy: "မင်္ဂလာပါရှင့်! Thiri Bakes ကို မေးမြန်းပေးလို့ ကျေးဇူးတင်ပါတယ်။ ဗနီလာကပ်ကိတ် ၆ လုံးဘူးက ၁၂,၀၀၀ ကျပ်ပါရှင့်။",
      },
      {
        qEn: "How will you share delivery timing clearly?",
        qMy: "ပို့ဆောင်ချိန်ကို ရှင်းလင်းစွာ ဘယ်လိုပြောပြမလဲ?",
        sampleEn: "We deliver across Yangon tomorrow afternoon from 2–5 PM with 2,000 MMK delivery fee.",
        sampleMy: "မနက်ဖြန် နေ့လယ် ၂–၅ နာရီအတွင်း ရန်ကုန်မြို့တွင်း ပို့ဆောင်ပေးနိုင်ပါတယ် (ပို့ခ ၂,၀၀၀ ကျပ်)။",
      },
      {
        qEn: "What polite closing question will you ask to confirm their order?",
        qMy: "အော်ဒါအတည်ပြုဖို့ ယဉ်ကျေးစွာ ဘယ်လိုမေးခွန်းထုတ်မလဲ?",
        sampleEn: "Would you like me to reserve 1 box for you? Just share your name, phone, and township!",
        sampleMy: "၁ ဘူး ကြိုတင်စာရင်းသွင်းပေးရမလားရှင့်? အမည်၊ ဖုန်းနံပါတ်နှင့် မြို့နယ်လေး ပို့ပေးရုံပါပဲ!",
      },
    ],
  },
  {
    skillId: "skill-menu-pricing",
    en: "Bakery / Shop Pricing",
    my: "ဈေးနှုန်းသတ်မှတ်ခြင်း",
    questions: [
      {
        qEn: "What product do you make and what are your rough ingredient + box costs?",
        qMy: "သင်ပြုလုပ်သော ပစ္စည်းနှင့် ကုန်ကြမ်း + ထုပ်ပိုးခ ကုန်ကျစရိတ်ကို ပြောပြပါ။",
        sampleEn: "4 homemade banana bread loaves: ingredients 16,000 MMK + boxes 2,000 MMK + gas 2,000 MMK = 20,000 MMK total.",
        sampleMy: "အိမ်လုပ်ငှက်ပျောကိတ် ၄ လုံး — ကုန်ကြမ်း ၁၆,၀၀၀ + ဘူးခ ၂,၀၀၀ + မီး/ဂတ်စ် ၂,၀၀၀ = စုစုပေါင်း ၂၀,၀၀၀ ကျပ်။",
      },
      {
        qEn: "What is your unit cost per item and fair selling price with margin?",
        qMy: "တစ်ခုချင်း ကုန်ကျစရိတ်နှင့် အမြတ်ပါ ရောင်းဈေးကို တွက်ပြပါ။",
        sampleEn: "Unit cost is 5,000 MMK per loaf. With a 40% margin (+2,000 MMK), fair selling price is 7,000 MMK per loaf.",
        sampleMy: "တစ်လုံးကုန်ကျစရိတ် ၅,၀၀၀ ကျပ်ဖြစ်ပြီး ၄၀% အမြတ် (၂,၀၀၀ ကျပ်) ပေါင်းပါက ရောင်းဈေး ၇,၀၀၀ ကျပ်ပါ။",
      },
      {
        qEn: "How will you separate shop profit from household spending?",
        qMy: "ဆိုင်အမြတ်ငွေနှင့် အိမ်သုံးငွေကို ဘယ်လိုခွဲခြားထိန်းသိမ်းမလဲ?",
        sampleEn: "I log all shop sales and expenses in a separate daily cashbook and record household drawings separately.",
        sampleMy: "ဆိုင်ဝင်ငွေ/ထွက်ငွေကို သီးသန့်စာအုပ်တွင် နေ့စဉ်မှတ်ပြီး အိမ်သုံးထုတ်ယူငွေကို ခွဲမှတ်ထားပါမယ်။",
      },
    ],
  },
];

const LESSON_GOAL_PRESETS = [
  { en: "SME Online Shop Assistant", my: "SME အွန်လိုင်းဆိုင်အကူ" },
  { en: "Home Bakery Storefront", my: "အိမ်တွင်းမုန့်ဆိုင်စတင်ခြင်း" },
  { en: "Handmade Crafts Business", my: "လက်မှုလက်ရာ စီးပွားရေး" },
  { en: "Product Photography (Phone)", my: "ဖုန်းဖြင့် ကုန်ပစ္စည်းဓာတ်ပုံ" },
];

export function FloatingNiNiAssistant({
  lang,
  demoMode,
  completedSkills,
  jobs,
  onSavePassportEntry,
  onOpenJobs,
  onOpenTaskBySkill,
  onOpenPassport,
}: FloatingNiNiAssistantProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AssistantTab>("analyze");

  // Feature 1: Analyze Skills & Match Jobs
  const [extraSkills, setExtraSkills] = useState("");
  const [analyzeLoading, setAnalyzeLoading] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analyzeResult, setAnalyzeResult] = useState<AnalyzeResult | null>(null);

  // Feature 2: Q&A Skill Passport Builder
  const [selectedQaSkillIdx, setSelectedQaSkillIdx] = useState(0);
  const [qaStep, setQaStep] = useState(0);
  const [qaAnswers, setQaAnswers] = useState<Array<{ q: string; a: string }>>([]);
  const [qaInput, setQaInput] = useState("");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);
  const [generatedPassport, setGeneratedPassport] =
    useState<SkillPassportEntry | null>(null);
  const [passportSaved, setPassportSaved] = useState(false);

  // Feature 3: Lesson Plan Generator
  const [lessonGoal, setLessonGoal] = useState(LESSON_GOAL_PRESETS[0].en);
  const [dailyMinutes, setDailyMinutes] = useState(15);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [lessonPlan, setLessonPlan] = useState<LessonPlanResult | null>(null);

  const currentQaTrack = QA_SKILL_OPTIONS[selectedQaSkillIdx];
  const currentQuestion = currentQaTrack.questions[qaStep];

  const mascotPose: NiNiPose =
    generatedPassport || analyzeResult || lessonPlan
      ? "celebrate"
      : activeTab === "lesson"
      ? "read"
      : activeTab === "passport"
      ? "sprout"
      : "wave";

  // 1. Run Skill Analysis & Job Matching
  const handleAnalyzeJobs = async () => {
    setAnalyzeLoading(true);
    setAnalyzeError(null);
    try {
      const data = await postJson<AnalyzeResult>(
        "/api/assistant",
        {
          mode: "analyze_jobs",
          completedSkills,
          extraSkills,
          jobs,
        },
        demoMode
      );
      setAnalyzeResult(data);
    } catch (err) {
      setAnalyzeError(
        err instanceof Error ? err.message : "Could not analyze skills."
      );
    } finally {
      setAnalyzeLoading(false);
    }
  };

  // 2. Q&A Chatbot Flow for Skill Passport
  const handleResetQa = (newIdx?: number) => {
    if (typeof newIdx === "number") setSelectedQaSkillIdx(newIdx);
    setQaStep(0);
    setQaAnswers([]);
    setQaInput("");
    setQaError(null);
    setGeneratedPassport(null);
    setPassportSaved(false);
  };

  const handleSubmitQaAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    const answer = qaInput.trim();
    if (!answer || !currentQuestion) return;

    const updatedAnswers = [
      ...qaAnswers,
      {
        q: lang === "my" ? currentQuestion.qMy : currentQuestion.qEn,
        a: answer,
      },
    ];
    setQaAnswers(updatedAnswers);
    setQaInput("");

    if (qaStep + 1 < currentQaTrack.questions.length) {
      setQaStep(qaStep + 1);
      return;
    }

    // Final question answered -> generate Skill Passport via AI
    setQaLoading(true);
    setQaError(null);
    try {
      const data = await postJson<{ entry: SkillPassportEntry }>(
        "/api/assistant",
        {
          mode: "passport_qa",
          skillId: currentQaTrack.skillId,
          answers: updatedAnswers,
        },
        demoMode
      );
      setGeneratedPassport(data.entry);
    } catch (err) {
      setQaError(
        err instanceof Error
          ? err.message
          : "Could not build Skill Passport entry."
      );
    } finally {
      setQaLoading(false);
    }
  };

  // 3. Generate Personalized Lesson Plan
  const handleCreateLessonPlan = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!lessonGoal.trim()) return;
    setLessonLoading(true);
    setLessonError(null);
    try {
      const data = await postJson<LessonPlanResult>(
        "/api/assistant",
        {
          mode: "lesson_plan",
          goal: lessonGoal.trim(),
          dailyMinutes,
        },
        demoMode
      );
      setLessonPlan(data);
    } catch (err) {
      setLessonError(
        err instanceof Error ? err.message : "Could not generate lesson plan."
      );
    } finally {
      setLessonLoading(false);
    }
  };

  return (
    <>
      {/* FLOATING MASCOT TRIGGER BUTTON */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open NiNi AI Assistant"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 group flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-white/95 backdrop-blur-md border-2 border-[#F0CFA8] shadow-[0_10px_30px_rgba(200,75,14,0.22)] hover:shadow-[0_14px_34px_rgba(200,75,14,0.3)] hover:-translate-y-0.5 transition btn-tactile"
        >
          <div className="relative w-11 h-11 rounded-full bg-gradient-to-b from-[#FFE6C2] to-[#FFD29D] flex items-center justify-center overflow-hidden border border-[#F0CFA8]">
            <img
              src="/images/nini/wave.png"
              alt="NiNi AI"
              className="w-10 h-10 object-contain"
            />
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#E65A0B] border-2 border-white flex items-center justify-center">
              <Sparkles className="w-2 h-2 text-white" />
            </span>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-heading leading-tight">
              {lang === "my" ? "NiNi AI အကူ" : "Ask NiNi AI"}
            </p>
            <p className="text-[10px] font-medium text-[#C84B0E] leading-tight">
              {lang === "my"
                ? "အလုပ် · Passport · သင်ခန်းစာ"
                : "Jobs · Passport · Lessons"}
            </p>
          </div>
        </button>
      )}

      {/* FLOATING AI ASSISTANT DRAWER/CARD */}
      {open && (
        <aside
          role="dialog"
          aria-label="NiNi AI Assistant"
          className="fixed bottom-20 lg:bottom-6 right-3 sm:right-6 z-50 w-[calc(100vw-1.5rem)] sm:w-[430px] max-h-[82dvh] rounded-3xl bg-[#FFFDF9] border border-[#EBCBA6] shadow-[0_20px_50px_rgba(18,57,85,0.22)] flex flex-col overflow-hidden animate-view-enter"
        >
          {/* Header with Mascot */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#FFEAD1] via-[#FFE0BC] to-[#FBD5A8] border-b border-[#EBCBA6] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-white/90 border border-[#F0D1B0] flex items-center justify-center shrink-0 overflow-hidden">
                <NiNiAvatar pose={mascotPose} size="sm" alt="NiNi AI Mascot" />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-base font-semibold text-heading leading-tight flex items-center gap-1.5">
                  <span>{lang === "my" ? "NiNi AI လမ်းညွှန်" : "NiNi AI Assistant"}</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#C84B0E]" />
                </h2>
                <p className="text-[11px] text-[#5C4435] truncate">
                  {lang === "my"
                    ? "ကျွမ်းကျင်မှုစစ်ဆေး · Passport · သင်ခန်းစာအစီအစဉ်"
                    : "Skill Match · Passport Q&A · Lesson Planner"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close NiNi AI Assistant"
              className="w-8 h-8 rounded-full bg-white/85 hover:bg-white text-heading flex items-center justify-center transition shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3 AI Feature Mode Tabs */}
          <div className="px-3 pt-2.5 pb-2 bg-[#FFF8EE] border-b border-[#EFE2D2] grid grid-cols-3 gap-1.5">
            {(
              [
                {
                  id: "analyze",
                  en: "Job Match",
                  my: "အလုပ်ကိုက်ညီမှု",
                  icon: Briefcase,
                },
                {
                  id: "passport",
                  en: "Passport Q&A",
                  my: "Passport Q&A",
                  icon: BookMarked,
                },
                {
                  id: "lesson",
                  en: "Lesson Plan",
                  my: "သင်ခန်းစာ",
                  icon: BookOpen,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition btn-tactile ${
                    active
                      ? "bg-[#123955] text-white shadow-sm"
                      : "bg-white text-[#5C4435] border border-[#EFE2D2] hover:bg-[#FFF4E6]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {lang === "my" ? tab.my : tab.en}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* ============ TAB 1: ANALYZE SKILLS & FIND MATCHING JOBS ============ */}
            {activeTab === "analyze" && (
              <div className="space-y-3.5">
                <div className="rounded-2xl bg-[#FFF8EE] border border-[#EFE2D2] p-3.5 space-y-2.5">
                  <p className="text-xs font-semibold text-heading">
                    {lang === "my"
                      ? `သင့်အတည်ပြုပြီး Skill များ (${completedSkills.length})`
                      : `Your verified skills (${completedSkills.length})`}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {completedSkills.length === 0 ? (
                      <span className="text-[11px] text-[#7A5E4B]">
                        {lang === "my"
                          ? "မရှိသေးပါ — အောက်တွင် သင့်ကျွမ်းကျင်မှု ထည့်ရေးနိုင်ပါသည်"
                          : "None yet — add your experience below"}
                      </span>
                    ) : (
                      completedSkills.map((id) => (
                        <span
                          key={id}
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200"
                        >
                          {SKILL_LABELS[id][lang]}
                        </span>
                      ))
                    )}
                  </div>

                  <input
                    value={extraSkills}
                    onChange={(e) => setExtraSkills(e.target.value)}
                    placeholder={
                      lang === "my"
                        ? "အခြားကျွမ်းကျင်မှု/စိတ်ဝင်စားမှု (ဥပမာ - မုန့်ဖုတ်၊ ဓာတ်ပုံ)"
                        : "Extra skills or interests (e.g. baking, photography)..."
                    }
                    className="w-full rounded-xl bg-white border border-[#E3CCB4] px-3 py-2 text-xs text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#E65A0B]"
                  />

                  <button
                    type="button"
                    onClick={handleAnalyzeJobs}
                    disabled={analyzeLoading}
                    className="w-full py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm inline-flex items-center justify-center gap-1.5 hover:opacity-95 btn-tactile disabled:opacity-60"
                  >
                    {analyzeLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {analyzeLoading
                        ? lang === "my"
                          ? "စိစစ်နေပါသည်..."
                          : "Analyzing skills..."
                        : lang === "my"
                        ? "ကျွမ်းကျင်မှုစိစစ်ပြီး အလုပ်ရှာရန်"
                        : "Analyze Skills & Find Matching Jobs"}
                    </span>
                  </button>
                </div>

                {analyzeError && (
                  <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
                    {analyzeError}
                  </p>
                )}

                {analyzeResult && (
                  <div className="space-y-3 animate-view-enter">
                    <div className="rounded-2xl bg-white border border-[#EEDBC6] p-3.5 space-y-2">
                      <p className="text-xs text-heading leading-relaxed">
                        {lang === "my"
                          ? analyzeResult.summaryMy
                          : analyzeResult.summaryEn}
                      </p>
                      <p className="text-[11px] font-semibold text-[#C84B0E] bg-[#FFF4E6] px-3 py-2 rounded-xl">
                        {lang === "my"
                          ? analyzeResult.nextStepMy
                          : analyzeResult.nextStepEn}
                      </p>
                    </div>

                    <div className="space-y-2">
                      {analyzeResult.matches.map((m) => (
                        <div
                          key={m.jobId}
                          className="rounded-2xl bg-white border border-[#EFE2D2] p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-heading truncate">
                                {lang === "my" ? m.titleMy : m.title}
                              </p>
                              <p className="text-[11px] text-[#6B5446] truncate">
                                {m.employer} · {m.statedPay}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFEBD6] text-[#B84309] tabular shrink-0">
                              {m.coveragePercent}%
                            </span>
                          </div>

                          <div className="h-1.5 rounded-full bg-[#F5E7D7] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-action"
                              style={{ width: `${Math.max(10, m.coveragePercent)}%` }}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            {m.missingSkills[0] ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpen(false);
                                  onOpenTaskBySkill(m.missingSkills[0]);
                                }}
                                className="text-[11px] font-semibold text-brand-link hover:underline"
                              >
                                {lang === "my"
                                  ? `+ ${SKILL_LABELS[m.missingSkills[0]].my} လေ့ကျင့်ရန်`
                                  : `+ Learn ${SKILL_LABELS[m.missingSkills[0]].en}`}
                              </button>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-700">
                                {lang === "my" ? "အပြည့်အဝ ကိုက်ညီသည်" : "100% ready!"}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setOpen(false);
                                onOpenJobs();
                              }}
                              className="text-[11px] font-semibold text-heading inline-flex items-center gap-1 hover:text-[#C84B0E]"
                            >
                              <span>{lang === "my" ? "အလုပ်ကြည့်ရန်" : "View job"}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ============ TAB 2: CREATE SKILL PASSPORT VIA AI CHATBOT Q&A ============ */}
            {activeTab === "passport" && (
              <div className="space-y-3.5">
                {/* Pick Skill Topic */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {QA_SKILL_OPTIONS.map((opt, idx) => (
                      <button
                        key={opt.skillId}
                        type="button"
                        onClick={() => handleResetQa(idx)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                          selectedQaSkillIdx === idx
                            ? "bg-[#123955] text-white border-[#123955]"
                            : "bg-white text-[#5C4435] border-[#EEDBC6] hover:bg-[#FFF8EE]"
                        }`}
                      >
                        {lang === "my" ? opt.my : opt.en}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleResetQa()}
                    title="Restart Q&A"
                    className="p-1.5 rounded-full bg-[#FFF1DF] text-[#B84309] hover:bg-[#FFE4C4] shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Chat Transcript */}
                <div className="space-y-2.5">
                  {qaAnswers.map((turn, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="rounded-2xl rounded-tl-sm bg-[#FFF4E6] border border-[#F0D6BC] px-3.5 py-2.5 text-xs text-heading max-w-[92%]">
                        <span className="font-bold text-[#C84B0E] mr-1">NiNi:</span>
                        {turn.q}
                      </div>
                      <div className="flex justify-end">
                        <div className="rounded-2xl rounded-br-sm bg-[#123955] text-white px-3.5 py-2 text-xs max-w-[88%]">
                          {turn.a}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Current Question Prompt */}
                  {!generatedPassport && !qaLoading && currentQuestion && (
                    <div className="space-y-2.5">
                      <div className="rounded-2xl rounded-tl-sm bg-[#FFF4E6] border border-[#F0D6BC] px-3.5 py-2.5 text-xs text-heading">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#C84B0E] mb-1">
                          {lang === "my"
                            ? `မေးခွန်း ${qaStep + 1} / ${currentQaTrack.questions.length}`
                            : `Question ${qaStep + 1} of ${currentQaTrack.questions.length}`}
                        </p>
                        <p className="leading-relaxed">
                          {lang === "my"
                            ? currentQuestion.qMy
                            : currentQuestion.qEn}
                        </p>
                      </div>

                      {/* 1-Click Sample Answer for Easy Demo */}
                      <button
                        type="button"
                        onClick={() =>
                          setQaInput(
                            lang === "my"
                              ? currentQuestion.sampleMy
                              : currentQuestion.sampleEn
                          )
                        }
                        className="text-[11px] font-semibold text-[#B84309] bg-white border border-[#EEDBC6] hover:bg-[#FFF8EE] px-3 py-1.5 rounded-full transition"
                      >
                        ✨{" "}
                        {lang === "my"
                          ? "နမူနာအဖြေ ထည့်ရန်"
                          : "Use sample answer"}
                      </button>

                      <form
                        onSubmit={handleSubmitQaAnswer}
                        className="flex items-end gap-2"
                      >
                        <textarea
                          rows={2}
                          value={qaInput}
                          onChange={(e) => setQaInput(e.target.value)}
                          placeholder={
                            lang === "my"
                              ? "သင့်အဖြေကို ရေးပါ..."
                              : "Type your answer..."
                          }
                          className="flex-1 rounded-2xl bg-white border border-[#E3CCB4] px-3 py-2 text-xs text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#E65A0B] resize-none"
                        />
                        <button
                          type="submit"
                          disabled={!qaInput.trim()}
                          aria-label="Send answer"
                          className="w-9 h-9 rounded-full bg-action text-white flex items-center justify-center shrink-0 disabled:opacity-45 btn-tactile"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  )}

                  {qaLoading && (
                    <div className="rounded-2xl bg-[#FFF8EE] border border-[#EFE2D2] p-4 flex items-center justify-center gap-2 text-xs font-semibold text-heading">
                      <Loader2 className="w-4 h-4 animate-spin text-[#C84B0E]" />
                      <span>
                        {lang === "my"
                          ? "Skill Passport အမှတ်စစ်ဆေးနေပါသည်..."
                          : "Grading Q&A & building Skill Passport..."}
                      </span>
                    </div>
                  )}

                  {qaError && (
                    <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
                      {qaError}
                    </p>
                  )}

                  {/* Generated Skill Passport Preview + 1-Click Save */}
                  {generatedPassport && (
                    <div className="rounded-2xl bg-white border-2 border-[#E68A4C] p-4 space-y-3 animate-view-enter">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            {lang === "my"
                              ? "Skill Passport အဆင်သင့်ဖြစ်ပါပြီ"
                              : "Skill Passport Entry Ready"}
                          </span>
                          <h3 className="font-serif text-base font-semibold text-heading">
                            {lang === "my"
                              ? generatedPassport.taskTitleMy
                              : generatedPassport.taskTitle}
                          </h3>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFEBD6] text-[#B84309] tabular shrink-0">
                          {generatedPassport.score}/100
                        </span>
                      </div>

                      <blockquote className="text-xs italic text-[#5C4435] pl-3 border-l-2 border-[#E2A878]">
                        &ldquo;{generatedPassport.submittedSample}&rdquo;
                      </blockquote>

                      <div className="space-y-1 pt-1 border-t border-[#F2E4D4]">
                        {generatedPassport.rubric.map((r, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between text-[11px]"
                          >
                            <span className="text-[#5C4435]">
                              {lang === "my" ? r.criterionMy : r.criterion}
                            </span>
                            <span className="font-bold text-heading tabular">
                              {r.score}/{r.max}
                            </span>
                          </div>
                        ))}
                      </div>

                      {passportSaved ? (
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            onOpenPassport();
                          }}
                          className="w-full py-2.5 rounded-full bg-emerald-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {lang === "my"
                              ? "Skill Passport တွင် ကြည့်ရှုရန်"
                              : "Saved! View Skill Passport"}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onSavePassportEntry(generatedPassport);
                            setPassportSaved(true);
                          }}
                          className="w-full py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm inline-flex items-center justify-center gap-1.5 btn-tactile"
                        >
                          <BookMarked className="w-4 h-4" />
                          <span>
                            {lang === "my"
                              ? "ကျွန်မ၏ Skill Passport တွင် သိမ်းရန်"
                              : "Save to My Skill Passport"}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============ TAB 3: CREATE PERSONALIZED LESSON PLAN ============ */}
            {activeTab === "lesson" && (
              <div className="space-y-3.5">
                <form
                  onSubmit={handleCreateLessonPlan}
                  className="rounded-2xl bg-[#FFF8EE] border border-[#EFE2D2] p-3.5 space-y-3"
                >
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-heading block">
                      {lang === "my"
                        ? "သင်ယူလိုသော ပန်းတိုင်"
                        : "What would you like to learn?"}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {LESSON_GOAL_PRESETS.map((g) => (
                        <button
                          key={g.en}
                          type="button"
                          onClick={() =>
                            setLessonGoal(lang === "my" ? g.my : g.en)
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                            lessonGoal === g.en || lessonGoal === g.my
                              ? "bg-[#123955] text-white border-[#123955]"
                              : "bg-white text-[#5C4435] border-[#EEDBC6] hover:bg-[#FFF4E6]"
                          }`}
                        >
                          {lang === "my" ? g.my : g.en}
                        </button>
                      ))}
                    </div>
                    <input
                      value={lessonGoal}
                      onChange={(e) => setLessonGoal(e.target.value)}
                      placeholder={
                        lang === "my"
                          ? "သို့မဟုတ် သင်ယူလိုသည်ကို ရိုက်ထည့်ပါ..."
                          : "Or type any custom skill goal..."
                      }
                      className="w-full rounded-xl bg-white border border-[#E3CCB4] px-3 py-2 text-xs text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#E65A0B]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#5C4435]">
                      {lang === "my" ? "တစ်နေ့တာအချိန်" : "Daily pace"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[15, 30, 60].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setDailyMinutes(m)}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold border tabular transition ${
                            dailyMinutes === m
                              ? "bg-[#FFEBD6] border-[#E68A4C] text-[#B84309]"
                              : "bg-white border-[#EFE2D2] text-[#6B5446]"
                          }`}
                        >
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={lessonLoading || !lessonGoal.trim()}
                    className="w-full py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm inline-flex items-center justify-center gap-1.5 hover:opacity-95 btn-tactile disabled:opacity-60"
                  >
                    {lessonLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {lessonLoading
                        ? lang === "my"
                          ? "သင်ခန်းစာအစီအစဉ် ရေးဆွဲနေပါသည်..."
                          : "Creating lesson plan..."
                        : lang === "my"
                        ? "AI သင်ခန်းစာအစီအစဉ် ဖန်တီးရန်"
                        : "Create AI Lesson Plan"}
                    </span>
                  </button>
                </form>

                {lessonError && (
                  <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
                    {lessonError}
                  </p>
                )}

                {lessonPlan && (
                  <div className="space-y-2.5 animate-view-enter">
                    <div className="rounded-2xl bg-white border border-[#EEDBC6] p-3.5 space-y-1">
                      <h3 className="font-serif text-base font-semibold text-heading">
                        {lang === "my"
                          ? lessonPlan.planTitleMy
                          : lessonPlan.planTitleEn}
                      </h3>
                      <p className="text-xs text-[#6B5446] leading-relaxed">
                        {lang === "my"
                          ? lessonPlan.overviewMy
                          : lessonPlan.overviewEn}
                      </p>
                    </div>

                    <div className="space-y-2">
                      {lessonPlan.days.map((d, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl bg-white border border-[#EFE2D2] p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFEBD6] text-[#B84309]">
                              {lang === "my" ? d.dayMy : d.day} · {d.duration}
                            </span>
                            {d.linkedSkillId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpen(false);
                                  onOpenTaskBySkill(d.linkedSkillId!);
                                }}
                                className="text-[11px] font-semibold text-brand-link hover:underline inline-flex items-center gap-0.5"
                              >
                                <span>
                                  {lang === "my" ? "လေ့ကျင့်ရန်" : "Practice"}
                                </span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-xs font-bold text-heading">
                            {lang === "my" ? d.titleMy : d.titleEn}
                          </p>
                          <p className="text-[11px] text-[#5C4435] leading-relaxed">
                            {lang === "my" ? d.activityMy : d.activityEn}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
