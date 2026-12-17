"use client";

import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Lock,
  Mic,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { Language, MicroTask, SkillPassportEntry } from "@/lib/types";
import { NiNiAvatar } from "./NiNiAvatar";

interface PracticeLabModalProps {
  task: MicroTask;
  lang: Language;
  demoMode: boolean;
  onClose: () => void;
  onAssessmentComplete: (entry: SkillPassportEntry) => void;
}

export function PracticeLabModal({
  task,
  lang,
  demoMode,
  onClose,
  onAssessmentComplete,
}: PracticeLabModalProps) {
  const [labMode, setLabMode] = useState<"guided" | "assessment">("guided");
  const [question, setQuestion] = useState("");
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState<string | null>(null);
  const [mentorReply, setMentorReply] = useState<{
    hintEn: string;
    hintMy: string;
    checklist: string[];
    source: string;
  } | null>(null);

  const [submission, setSubmission] = useState("");
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [result, setResult] = useState<SkillPassportEntry | null>(null);

  const askNiNi = async (customQ?: string) => {
    const q = (customQ ?? question).trim();
    if (!q) return;
    setMentorLoading(true);
    setMentorError(null);
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          question: q,
          mode: "guided_practice",
          demoMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Mentor error");
      setMentorReply(data);
      if (!customQ) setQuestion("");
    } catch (e) {
      setMentorError(
        e instanceof Error ? e.message : "Could not reach NiNi Mentor."
      );
    } finally {
      setMentorLoading(false);
    }
  };

  const submitAssessment = async () => {
    if (submission.trim().length < 10) {
      setEvalError(
        lang === "my"
          ? "ကျေးဇူးပြု၍ အနည်းဆုံး စာကြောင်းတိုတစ်ကြောင်း ရေးသားပါ။"
          : "Please write at least a short sentence before submitting."
      );
      return;
    }
    setEvalLoading(true);
    setEvalError(null);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          submission,
          demoMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation error");
      setResult(data);
      onAssessmentComplete(data);
    } catch (e) {
      setEvalError(
        e instanceof Error ? e.message : "Evaluation failed. Please retry."
      );
    } finally {
      setEvalLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-[430px] max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFF8EE] shadow-2xl border border-orange-100">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#FFF8EE]/95 backdrop-blur border-b border-orange-100">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-link">
              {task.dayRange} • {task.durationMinutes} min
            </span>
            <h2 className="font-serif text-lg font-bold text-heading leading-snug">
              {lang === "my" ? task.titleMy : task.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-heading shadow-sm hover:bg-orange-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Mode switcher: Guided Practice vs Independent Assessment */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-orange-100/70">
            <button
              onClick={() => setLabMode("guided")}
              className={`py-2 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                labMode === "guided"
                  ? "bg-white text-heading shadow-sm"
                  : "text-body hover:text-heading"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-brand-link" />
              {lang === "my" ? "၁။ NiNi နှင့် လေ့ကျင့်ရန်" : "1. Guided Practice"}
            </button>
            <button
              onClick={() => setLabMode("assessment")}
              className={`py-2 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                labMode === "assessment"
                  ? "bg-action text-white shadow-sm"
                  : "text-body hover:text-heading"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {lang === "my" ? "၂။ ကိုယ်တိုင်စစ်ဆေးရန်" : "2. Independent Check"}
            </button>
          </div>

          {/* Micro-lesson card */}
          <div className="rounded-2xl bg-highlight p-4 border border-orange-200/70">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-link mb-1">
              {lang === "my" ? "၁၅ မိနစ်စာ သင်ခန်းစာအနှစ်ချုပ်" : "15-Min Micro-Lesson"}
            </p>
            <p className="text-sm text-heading leading-relaxed">
              {lang === "my" ? task.microLessonMy : task.microLesson}
            </p>
          </div>

          {/* GUIDED PRACTICE MODE */}
          {labMode === "guided" && (
            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-card border border-orange-100">
                <NiNiAvatar pose="read" size="sm" alt="NiNi reading" />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-heading">
                      NiNi AI Mentor (Text)
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-orange-50 text-brand-link border border-orange-200">
                      <Mic className="w-2.5 h-2.5" />
                      {lang === "my" ? "အသံစနစ် (Phase 2)" : "Voice P1 Soon"}
                    </span>
                  </div>
                  <p className="text-xs text-body mt-1 leading-relaxed">
                    {lang === "my" ? task.guidedPromptMy : task.guidedPrompt}
                  </p>
                </div>
              </div>

              {/* 1-click quick question presets */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() =>
                    askNiNi(
                      lang === "my"
                        ? "ဆွဲဆောင်မှုရှိတဲ့ အစပျိုးစာကြောင်း ဘယ်လိုစရေးရမလဲ?"
                        : "How do I write a warm opening hook?"
                    )
                  }
                  className="text-[11px] px-3 py-1.5 rounded-full bg-white border border-orange-200 text-brand-link font-medium hover:bg-orange-50"
                >
                  {lang === "my"
                    ? "✨ ဘယ်လိုစရေးရမလဲ?"
                    : "✨ How do I start?"}
                </button>
                <button
                  onClick={() =>
                    askNiNi(
                      lang === "my"
                        ? "ဘာအချက်တွေ မဖြစ်မနေထည့်ရမလဲ?"
                        : "What must I include for a bakery customer?"
                    )
                  }
                  className="text-[11px] px-3 py-1.5 rounded-full bg-white border border-orange-200 text-brand-link font-medium hover:bg-orange-50"
                >
                  {lang === "my"
                    ? "📋 ဘာအချက်တွေထည့်ရမလဲ?"
                    : "📋 What must I include?"}
                </button>
              </div>

              {/* Ask NiNi input */}
              <div className="flex gap-2">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && askNiNi()}
                  placeholder={
                    lang === "my"
                      ? "NiNi ကို မေးခွန်းမေးပါ..."
                      : "Ask NiNi for a coaching hint..."
                  }
                  className="flex-1 rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading placeholder:text-body/60 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <button
                  onClick={() => askNiNi()}
                  disabled={mentorLoading}
                  className="px-4 rounded-2xl bg-action text-white font-semibold text-sm flex items-center justify-center disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {mentorLoading && (
                <p className="text-xs text-brand-link animate-pulse">
                  {lang === "my"
                    ? "NiNi စဉ်းစားနေပါတယ်..."
                    : "NiNi is preparing a coaching hint..."}
                </p>
              )}
              {mentorError && (
                <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-xl">
                  {mentorError}
                </p>
              )}

              {mentorReply && (
                <div className="rounded-2xl bg-white p-4 border border-orange-200 shadow-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-heading flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-brand-link" />
                      NiNi&apos;s Hint
                    </span>
                    <span className="text-[10px] text-body/70">
                      {mentorReply.source === "gemini" ? "Gemini AI" : "Demo Mode"}
                    </span>
                  </div>
                  <p className="text-sm text-heading leading-relaxed">
                    {lang === "my" ? mentorReply.hintMy : mentorReply.hintEn}
                  </p>
                  <ul className="space-y-1 pt-1">
                    {mentorReply.checklist.map((item, i) => (
                      <li
                        key={i}
                        className="text-xs text-body flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={() => setLabMode("assessment")}
                className="w-full py-3 rounded-full bg-action text-white font-semibold text-sm shadow-warm"
              >
                {lang === "my"
                  ? "ကိုယ်တိုင်စစ်ဆေးမှု (Independent Check) သို့သွားရန် →"
                  : "Ready for Independent Check →"}
              </button>
            </div>
          )}

          {/* INDEPENDENT ASSESSMENT MODE */}
          {labMode === "assessment" && !result && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
                <Lock className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                <span>
                  {lang === "my"
                    ? "ကိုယ်တိုင်စစ်ဆေးချိန်တွင် NiNi မှ အဖြေရေးပေးမည်မဟုတ်ပါ။ သင့်လက်တွေ့အဖြေကို Bloom Book တွင် ထည့်သွင်းပေးပါမည်။"
                    : "Independent Assessment: NiNi Mentor is paused so your Bloom Book Skill Passport shows your own work sample."}
                </span>
              </div>

              <div className="rounded-2xl bg-white p-4 border border-orange-100 shadow-card space-y-2">
                <p className="text-xs font-bold text-heading">
                  {lang === "my" ? "လက်တွေ့မေးခွန်း" : "Assessment Task"}
                </p>
                <p className="text-sm text-body leading-relaxed">
                  {lang === "my" ? task.assessmentPromptMy : task.assessmentPrompt}
                </p>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSubmission(task.sampleSubmission)}
                    className="text-[11px] font-semibold text-brand-link underline underline-offset-2 hover:text-heading"
                  >
                    {lang === "my"
                      ? "✨ စမ်းသပ်အဖြေ ထည့်သွင်းရန် (Stage Preset)"
                      : "✨ Fill Sample Submission (Stage Preset)"}
                  </button>
                </div>

                <textarea
                  rows={4}
                  value={submission}
                  onChange={(e) => setSubmission(e.target.value)}
                  placeholder={
                    lang === "my"
                      ? "သင့်လက်တွေ့အဖြေကို ဤနေရာတွင် ရေးသားပါ..."
                      : "Write your own practical response here..."
                  }
                  className="w-full rounded-2xl bg-[#FFF8EE] border border-orange-200 p-3 text-sm text-heading placeholder:text-body/55 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              {evalError && (
                <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-xl">
                  {evalError}
                </p>
              )}

              <button
                onClick={submitAssessment}
                disabled={evalLoading}
                className="w-full py-3.5 rounded-full bg-action text-white font-semibold text-sm shadow-warm disabled:opacity-60"
              >
                {evalLoading
                  ? lang === "my"
                    ? "စံနှုန်းဖြင့် စစ်ဆေးနေပါသည်..."
                    : "Evaluating against rubric..."
                  : lang === "my"
                  ? "အဖြေတင်သွင်းပြီး Bloom Book တွင်သိမ်းရန်"
                  : "Submit & Generate Skill Passport Card"}
              </button>
            </div>
          )}

          {/* RESULT: EVIDENCE-BASED SKILL PASSPORT CARD */}
          {result && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-white p-5 border-2 border-orange-200 shadow-warm space-y-3">
                <div className="flex items-center gap-3">
                  <NiNiAvatar
                    pose={result.passed ? "celebrate" : "heart"}
                    size="md"
                    alt="NiNi celebrating"
                  />
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-100 text-brand-link">
                      {result.passed
                        ? lang === "my"
                          ? "Bloom Book အသစ် ရရှိပြီ!"
                          : "Added to Bloom Book!"
                        : "Keep Practicing"}
                    </span>
                    <h3 className="font-serif text-xl font-bold text-heading mt-0.5">
                      {result.score} / 100
                    </h3>
                    <p className="text-[11px] text-body">
                      {result.evidenceLabel}
                    </p>
                  </div>
                </div>

                {/* Actual submitted sample */}
                <div className="rounded-2xl bg-[#FFF8EE] p-3 border border-orange-100">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-link mb-1">
                    {lang === "my"
                      ? "သင့်လက်တွေ့အဖြေ (အလုပ်ရှင်ကြည့်ရှုနိုင်သည်)"
                      : "Inspectable Work Sample"}
                  </p>
                  <p className="text-xs text-heading italic leading-relaxed">
                    &ldquo;{result.submittedSample}&rdquo;
                  </p>
                </div>

                {/* Rubric breakdown */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-heading">
                    {lang === "my" ? "အမှတ်ပေးစံနှုန်း (Rubric)" : "Transparent Rubric Breakdown"}
                  </p>
                  {result.rubric.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs py-1 border-b border-orange-50 last:border-0"
                    >
                      <span className="text-body">
                        {lang === "my" ? r.criterionMy : r.criterion}
                      </span>
                      <span className="font-bold text-heading">
                        {r.score}/{r.max}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
                  <strong>Tip:</strong> {result.improvementTip}
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 rounded-full bg-action text-white font-semibold text-sm shadow-warm"
              >
                {lang === "my"
                  ? "အလုပ်အကိုင်ကိုက်ညီမှု ပြန်ကြည့်ရန် →"
                  : "See Updated Job Match →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
