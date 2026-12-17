"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { JobListing, Language, SafetyCheckResult, SkillId } from "@/lib/types";
import { SKILL_LABELS } from "@/lib/catalog";

interface EmployerPostModalProps {
  lang: Language;
  demoMode: boolean;
  onClose: () => void;
  onJobPublished: (job: JobListing) => void;
}

export function EmployerPostModal({
  lang,
  demoMode,
  onClose,
  onJobPublished,
}: EmployerPostModalProps) {
  const [title, setTitle] = useState("");
  const [employer, setEmployer] = useState("");
  const [pay, setPay] = useState("");
  const [schedule, setSchedule] = useState("Remote • 2 hrs/day");
  const [description, setDescription] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<SkillId[]>([
    "skill-product-caption",
    "skill-customer-reply",
  ]);
  const [loading, setLoading] = useState(false);
  const [checkResult, setCheckResult] = useState<SafetyCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toggleSkill = (id: SkillId) => {
    setSelectedSkills((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((s) => s !== id)
          : prev
        : [...prev, id]
    );
  };

  const runScreeningAndPublish = async () => {
    if (!title.trim() || !description.trim()) {
      setError(
        lang === "my"
          ? "အလုပ်ခေါင်းစဉ်နှင့် အသေးစိတ်ထည့်ပါ။"
          : "Add a job title and short duties."
      );
      return;
    }
    setLoading(true);
    setError(null);
    setCheckResult(null);

    try {
      const res = await fetch("/api/jobs/safety-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          pay,
          demoMode,
        }),
      });
      const data: SafetyCheckResult = await res.json();
      if (!res.ok) throw new Error("Screening failed");
      setCheckResult(data);

      if (data.decision === "screening_passed") {
        const newJob: JobListing = {
          id: `job-${Date.now()}`,
          title: title.trim(),
          titleMy: title.trim(),
          employer: employer.trim() || "Women-Owned SME",
          employerType: "women_owned_sme",
          verificationLabel: "Women-Owned SME",
          screeningStatus: "screening_passed",
          screeningLabel: "Verified Zero-Fee",
          schedule: schedule.trim() || "Remote • Flexible",
          workType: "remote",
          deviceRequired: "smartphone",
          statedPay: pay.trim() || "120,000 MMK / month",
          duties: description.trim(),
          requiredSkillIds: selectedSkills,
          isSampleListing: false,
        };
        onJobPublished(newJob);
      }
    } catch {
      setError("Could not complete safety check. Retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#EEDBC6] animate-view-enter">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FFFDF9]/95 backdrop-blur border-b border-[#F2E4D4]">
          <h2 className="font-serif text-xl font-semibold text-heading">
            {lang === "my" ? "အလုပ်တင်ရန်" : "Post a Job"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading hover:bg-[#FFE4C4] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2.5">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === "my" ? "အလုပ်ခေါင်းစဉ်" : "Role title"}
              className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
            />
            <input
              value={employer}
              onChange={(e) => setEmployer(e.target.value)}
              placeholder={lang === "my" ? "လုပ်ငန်းအမည်" : "Business name"}
              className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                value={pay}
                onChange={(e) => setPay(e.target.value)}
                placeholder={lang === "my" ? "လစာ (MMK)" : "Pay (MMK)"}
                className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
              />
              <input
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder={lang === "my" ? "အချိန်" : "Schedule"}
                className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
              />
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={lang === "my" ? "တာဝန်အကျဉ်းချုပ်" : "Key duties"}
              className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E] resize-none"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-heading">
              {lang === "my" ? "လိုအပ်သော Skill များ" : "Skills"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SKILL_LABELS) as SkillId[]).map((id) => {
                const active = selectedSkills.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSkill(id)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
                      active
                        ? "bg-[#123955] text-white border-[#123955]"
                        : "bg-white text-[#5C4435] border-[#EEDBC6] hover:bg-[#FFF8EE]"
                    }`}
                  >
                    {lang === "my" ? SKILL_LABELS[id].my : SKILL_LABELS[id].en}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          {checkResult && (
            <div
              className={`rounded-2xl p-4 border space-y-2 ${
                checkResult.decision === "rejected"
                  ? "bg-red-50 border-red-200 text-red-900"
                  : checkResult.decision === "review_required"
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-900"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-xs">
                {checkResult.decision === "rejected" ? (
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                ) : checkResult.decision === "review_required" ? (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <span>
                  {lang === "my"
                    ? checkResult.statusLabelMy
                    : checkResult.statusLabel}
                </span>
              </div>

              {checkResult.deterministicViolations.map((v, i) => (
                <p key={i} className="text-xs leading-relaxed">
                  • {v}
                </p>
              ))}
              {checkResult.aiContextualFlags.map((f, i) => (
                <p key={i} className="text-xs leading-relaxed">
                  • {f}
                </p>
              ))}

              {checkResult.decision === "screening_passed" && (
                <button
                  onClick={onClose}
                  className="mt-2 w-full py-2.5 rounded-full bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 btn-tactile"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{lang === "my" ? "အလုပ်စာရင်းကြည့်ရန်" : "View Listing"}</span>
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#7A5E4B] pt-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              {lang === "my" ? "Zero-Fee စိစစ်မှု ပါဝင်သည်" : "Zero-Fee safety check included"}
            </span>
          </div>

          <button
            onClick={runScreeningAndPublish}
            disabled={loading}
            className="w-full py-3 rounded-full bg-action text-white font-semibold text-sm shadow-warm btn-tactile disabled:opacity-60"
          >
            {loading
              ? lang === "my"
                ? "စိစစ်နေသည်..."
                : "Checking..."
              : lang === "my"
              ? "စိစစ်ပြီး တင်ရန်"
              : "Publish Job"}
          </button>
        </div>
      </div>
    </div>
  );
}
