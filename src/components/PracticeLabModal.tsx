"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Language, MicroTask, SkillPassportEntry } from "@/lib/types";
import { postJson } from "@/lib/postJson";
import { useDialogA11y } from "@/lib/useDialogA11y";
import { NiNiAvatar } from "./NiNiAvatar";

interface PracticeLabModalProps {
  task: MicroTask;
  lang: Language;
  demoMode: boolean;
  inline?: boolean;
  onClose: () => void;
  onAssessmentComplete: (entry: SkillPassportEntry) => void;
}

export function PracticeLabModal({
  task,
  lang,
  demoMode,
  inline = false,
  onClose,
  onAssessmentComplete,
}: PracticeLabModalProps) {
  useDialogA11y(onClose, !inline);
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
      const data = await postJson<{
        hintEn: string;
        hintMy: string;
        checklist: string[];
        source: string;
      }>(
        "/api/mentor",
        {
          taskId: task.id,
          question: q,
          mode: "guided_practice",
        },
        demoMode
      );
      setMentorReply(data);
      if (!customQ) setQuestion("");
    } catch (e) {
      setMentorError(
        e instanceof Error ? e.message : "Could not reach NiNi Coach."
      );
    } finally {
      setMentorLoading(false);
    }
  };

  const submitAssessment = async () => {
    if (submission.trim().length < 10) {
      setEvalError(
        lang === "my"
          ? "အနည်းဆုံး စာကြောင်းတိုတစ်ကြောင်း ရေးပါ။"
          : "Write at least a short sentence."
      );
      return;
    }
    setEvalLoading(true);
    setEvalError(null);
    try {
      const data = await postJson<SkillPassportEntry>(
        "/api/evaluate",
        {
          taskId: task.id,
          submission,
        },
        demoMode
      );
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

  const cardContent = (
    <div
      role={inline ? "region" : "dialog"}
      aria-modal={inline ? undefined : "true"}
      aria-labelledby="practice-lab-title"
      className={
        inline
          ? "w-full rounded-3xl bg-[#FFFDF9] shadow-card border border-[#EEDBC6] animate-view-enter overflow-hidden"
          : "w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#EEDBC6] animate-view-enter"
      }
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-6 py-4 bg-[#FFFDF9]/95 backdrop-blur border-b border-[#F2E4D4]">
        <div className="flex items-center gap-3 min-w-0">
          {inline && (
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === "my" ? "သင်ခန်းစာစာရင်းသို့ ပြန်သွားရန်" : "Back to lessons"}
              className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading hover:bg-[#FFE4C4] transition shrink-0 btn-tactile"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0 pr-2">
            <h2
              id="practice-lab-title"
              className="font-serif text-lg sm:text-xl font-semibold text-heading leading-snug truncate"
            >
              {lang === "my" ? task.titleMy : task.title}
            </h2>
            <p className="text-xs text-[#5C4435] tabular">
              {task.dayRange} · {task.durationMinutes} min
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading hover:bg-[#FFE4C4] transition shrink-0 btn-tactile"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

        <div className="p-6 space-y-5">
          {/* Mode switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#FFF1DF]">
            <button
              onClick={() => setLabMode("guided")}
              className={`py-2 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                labMode === "guided"
                  ? "bg-white text-heading shadow-sm"
                  : "text-[#7A5E4B] hover:text-heading"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-brand-link" />
              <span>{lang === "my" ? "NiNi နှင့်လေ့ကျင့်" : "Practice"}</span>
            </button>
            <button
              onClick={() => setLabMode("assessment")}
              className={`py-2 px-3 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
                labMode === "assessment"
                  ? "bg-action text-white shadow-sm"
                  : "text-[#7A5E4B] hover:text-heading"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{lang === "my" ? "ကိုယ်တိုင်စစ်ဆေး" : "Submit Work"}</span>
            </button>
          </div>

          {/* Concise tip card */}
          <div className="rounded-2xl bg-highlight p-4 border border-[#EBD1B5]">
            <p className="text-sm text-heading leading-relaxed">
              {lang === "my" ? task.microLessonMy : task.microLesson}
            </p>
          </div>

          {/* GUIDED PRACTICE */}
          {labMode === "guided" && (
            <div className="space-y-3.5">
              <div className="flex items-start gap-3 rounded-2xl bg-white p-4 border border-[#EEDBC6]">
                <NiNiAvatar pose="read" size="sm" alt="NiNi" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-heading">NiNi Coach</p>
                  <p className="text-xs text-[#5C4435] mt-1 leading-relaxed">
                    {lang === "my" ? task.guidedPromptMy : task.guidedPrompt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    askNiNi(
                      lang === "my"
                        ? "ဘယ်လိုစရေးရမလဲ?"
                        : "How do I write a warm opening?"
                    )
                  }
                  className="text-xs px-3 py-1.5 rounded-full bg-white border border-[#EEDBC6] text-brand-link font-medium hover:bg-[#FFF8EE] transition"
                >
                  {lang === "my" ? "ဘယ်လိုစရေးရမလဲ?" : "How do I start?"}
                </button>
                <button
                  onClick={() =>
                    askNiNi(
                      lang === "my"
                        ? "ဘာအချက်တွေထည့်ရမလဲ?"
                        : "What key details should I include?"
                    )
                  }
                  className="text-xs px-3 py-1.5 rounded-full bg-white border border-[#EEDBC6] text-brand-link font-medium hover:bg-[#FFF8EE] transition"
                >
                  {lang === "my" ? "ဘာအချက်တွေထည့်ရမလဲ?" : "Key details?"}
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && askNiNi()}
                  placeholder={
                    lang === "my" ? "NiNi ကိုမေးပါ..." : "Ask NiNi..."
                  }
                  className="flex-1 rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
                />
                <button
                  onClick={() => askNiNi()}
                  disabled={mentorLoading}
                  aria-label="Send"
                  className="px-4 rounded-2xl bg-action text-white font-semibold text-sm flex items-center justify-center btn-tactile disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {mentorLoading && (
                <p className="text-xs text-brand-link animate-pulse">
                  {lang === "my" ? "NiNi စဉ်းစားနေသည်..." : "NiNi is thinking..."}
                </p>
              )}
              {mentorError && (
                <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
                  {mentorError}
                </p>
              )}

              {mentorReply && (
                <div className="rounded-2xl bg-white p-4 border border-[#EEDBC6] space-y-2.5 animate-view-enter">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-heading">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-brand-link" />
                      <span>NiNi</span>
                    </span>
                    {mentorReply.source === "demo_fallback" && !demoMode && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                        Offline mode — practice estimate
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-heading leading-relaxed">
                    {lang === "my" ? mentorReply.hintMy : mentorReply.hintEn}
                  </p>
                  <ul className="space-y-1 pt-1">
                    {mentorReply.checklist.map((item, i) => (
                      <li
                        key={i}
                        className="text-xs text-[#5C4435] flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E65A0B] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={() => setLabMode("assessment")}
                className="w-full py-3 rounded-full bg-action text-white font-semibold text-sm shadow-warm btn-tactile"
              >
                {lang === "my" ? "အဖြေရေးသားရန် →" : "Continue to Submit →"}
              </button>
            </div>
          )}

          {/* INDEPENDENT ASSESSMENT */}
          {labMode === "assessment" && !result && (
            <div className="space-y-3.5">
              <div className="rounded-2xl bg-white p-4 border border-[#EEDBC6] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-heading">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    {lang === "my" ? "လက်တွေ့မေးခွန်း" : "Your Task"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSubmission(task.sampleSubmission)}
                    className="text-xs font-semibold text-brand-link hover:underline underline-offset-2"
                  >
                    {lang === "my" ? "နမူနာပုံစံသုံးရန်" : "Use template"}
                  </button>
                </div>

                <p className="text-sm text-[#5C4435] leading-relaxed">
                  {lang === "my" ? task.assessmentPromptMy : task.assessmentPrompt}
                </p>

                <textarea
                  rows={4}
                  value={submission}
                  onChange={(e) => setSubmission(e.target.value)}
                  placeholder={
                    lang === "my"
                      ? "သင့်အဖြေကို ရေးသားပါ..."
                      : "Write your response..."
                  }
                  className="w-full rounded-2xl bg-[#FFF8EE] border border-[#E3CCB4] p-3.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E] resize-none"
                />
              </div>

              {evalError && (
                <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
                  {evalError}
                </p>
              )}

              <button
                onClick={submitAssessment}
                disabled={evalLoading}
                className="w-full py-3 rounded-full bg-action text-white font-semibold text-sm shadow-warm btn-tactile disabled:opacity-60"
              >
                {evalLoading
                  ? lang === "my"
                    ? "စစ်ဆေးနေသည်..."
                    : "Evaluating..."
                  : lang === "my"
                  ? "တင်သွင်းပြီး Skill Passport တွင်သိမ်းရန်"
                  : "Submit to Skill Passport"}
              </button>
            </div>
          )}

          {/* RESULT */}
          {result && (
            <div className="space-y-4 animate-view-enter">
              <div className="rounded-3xl bg-white p-5 border border-[#E2A878] shadow-warm space-y-4">
                <div className="flex items-center gap-3.5">
                  <NiNiAvatar
                    pose={result.passed ? "celebrate" : "heart"}
                    size="md"
                    alt="NiNi"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {result.passed
                          ? lang === "my"
                            ? "Skill Passport တွင်သိမ်းပြီး"
                            : "Saved to Skill Passport"
                          : "Keep Practicing"}
                      </span>
                      <span
                        className={`inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                          result.source === "gemini"
                            ? "bg-sky-50 text-sky-900 border-sky-200"
                            : "bg-amber-50 text-amber-900 border-amber-200"
                        }`}
                      >
                        {result.source === "gemini"
                          ? "AI-assessed practice evidence"
                          : !demoMode
                          ? "Offline mode — practice estimate"
                          : "Practice estimate (rule-based)"}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-heading mt-1 tabular">
                      {result.score} / 100
                    </h3>
                  </div>
                </div>

                <blockquote className="text-xs text-heading italic leading-relaxed pl-3 border-l border-[#E2A878]">
                  &ldquo;{result.submittedSample}&rdquo;
                </blockquote>

                <div className="space-y-2.5 pt-1">
                  {result.rubric.map((r, i) => {
                    const pct = Math.round((r.score / Math.max(1, r.max)) * 100);
                    return (
                      <div key={i} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#5C4435]">
                            {lang === "my" ? r.criterionMy : r.criterion}
                          </span>
                          <span className="font-semibold text-heading tabular">
                            {r.score}/{r.max}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#F5E7D7] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-action transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {r.reason && (
                          <p className="text-xs text-[#5C4435] leading-snug">
                            {r.reason}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-900">
                  <strong>Tip:</strong> {result.improvementTip}
                </div>

                {inline && result.passed && (
                  <div className="rounded-xl bg-[#FFF6DF] border border-[#F0CFA8] px-3.5 py-2.5 text-xs text-[#9A380A] flex items-center gap-2 font-medium">
                    <Sparkles className="w-4 h-4 text-[#E65A0B] shrink-0" />
                    <span>
                      {lang === "my"
                        ? "သင့်ဘေးက ပန်းပင်လေး ကြီးထွားပွင့်လန်းလာတာကို ကြည့်လိုက်ပါ!"
                        : "Look beside you — your flower just grew and bloomed!"}
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 rounded-full bg-action text-white font-semibold text-sm shadow-warm btn-tactile"
              >
                {inline
                  ? lang === "my"
                    ? "သင်ခန်းစာစာရင်းသို့ ပြန်သွားရန်"
                    : "Back to Lessons"
                  : lang === "my"
                  ? "ဆက်လုပ်ရန်"
                  : "Done"}
              </button>
            </div>
          )}
        </div>
      </div>
  );

  if (inline) {
    return cardContent;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {cardContent}
    </div>
  );
}
