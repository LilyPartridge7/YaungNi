"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, ShieldCheck, X } from "lucide-react";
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
  const [schedule, setSchedule] = useState("Remote • 2 hrs/day (flexible)");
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

  const fillScamPreset = () => {
    setCheckResult(null);
    setTitle("Easy Online Typing Job — Earn 500,000 MMK/week");
    setEmployer("QuickCash Agency (Unverified)");
    setPay("500,000 MMK / week");
    setSchedule("Remote • Flexible");
    setDescription(
      "No experience needed! Transfer a 20,000 MMK registration deposit via KBZPay and message our private Telegram to start immediately."
    );
  };

  const fillLegitPreset = () => {
    setCheckResult(null);
    setTitle("Part-Time Bakery Caption & Pre-Order Helper");
    setEmployer("May's Homemade Snacks (Women-Owned Sample SME)");
    setPay("130,000 MMK / month (illustrative • ~90 mins/day)");
    setSchedule("Remote • 90 mins/day (flexible blocks)");
    setDescription(
      "Help write 3 short Facebook posts per week for homemade snacks and reply to customer price inquiries politely. Zero upfront fees."
    );
  };

  const runScreeningAndPublish = async () => {
    if (!title.trim() || !description.trim()) {
      setError("Please fill in the job title and description.");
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
          employer: employer.trim() || "Women-Owned Sample Business",
          employerType: "women_owned_sme",
          verificationLabel: "Sample Women-Owned SME (Demo)",
          screeningStatus: "screening_passed",
          screeningLabel: data.statusLabel,
          schedule: schedule.trim() || "Remote • Flexible",
          workType: "remote",
          deviceRequired: "smartphone",
          statedPay: pay.trim() || "120,000 MMK / month (illustrative)",
          duties: description.trim(),
          requiredSkillIds: selectedSkills,
          isSampleListing: true,
        };
        onJobPublished(newJob);
      }
    } catch {
      setError("Could not complete risk screening. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-[430px] max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFF8EE] shadow-2xl border border-orange-100">
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#FFF8EE]/95 backdrop-blur border-b border-orange-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-link">
              {lang === "my" ? "အမျိုးသမီး အလုပ်ရှင်မုဒ်" : "Women Employer Mode"}
            </span>
            <h2 className="font-serif text-lg font-bold text-heading">
              {lang === "my"
                ? "အွန်လိုင်းအချိန်ပိုင်းအလုပ် တင်ရန်"
                : "Post a Remote Micro-Job"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-heading shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          {/* 1-click stage demo presets */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={fillScamPreset}
              className="text-[11px] font-semibold px-3 py-2 rounded-2xl bg-red-50 border border-red-200 text-red-800 hover:bg-red-100 text-left"
            >
              🚫 {lang === "my" ? "လိမ်လည်အလုပ် စမ်းတင်ရန်" : "Test Scam Post (Deposit)"}
            </button>
            <button
              type="button"
              onClick={fillLegitPreset}
              className="text-[11px] font-semibold px-3 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-left"
            >
              ✅ {lang === "my" ? "မုန့်ဆိုင်အလုပ် စမ်းတင်ရန်" : "Test Women-Owned SME"}
            </button>
          </div>

          <div className="space-y-2.5">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Job title (e.g., Part-Time Facebook Assistant)"
              className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
            />
            <input
              value={employer}
              onChange={(e) => setEmployer(e.target.value)}
              placeholder="Business / Employer name"
              className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={pay}
                onChange={(e) => setPay(e.target.value)}
                placeholder="Stated pay (MMK)"
                className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
              />
              <input
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Flexible hours"
                className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
              />
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Clear remote duties & expectations..."
              className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
            />
          </div>

          {/* Required Skill IDs */}
          <div>
            <p className="text-xs font-bold text-heading mb-1.5">
              {lang === "my"
                ? "လိုအပ်သော Skill များ ရွေးချယ်ပါ"
                : "Required Skills (Linked to Micro-Tasks)"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SKILL_LABELS) as SkillId[]).map((id) => {
                const active = selectedSkills.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSkill(id)}
                    className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition ${
                      active
                        ? "bg-heading text-white border-heading bg-[#123955]"
                        : "bg-white text-body border-orange-200"
                    }`}
                  >
                    {lang === "my" ? SKILL_LABELS[id].my : SKILL_LABELS[id].en}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-xl">
              {error}
            </p>
          )}

          {/* Screening Result Banner */}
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
              <div className="flex items-center gap-2 font-bold text-xs">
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
                  • <strong>Rule Block:</strong> {v}
                </p>
              ))}
              {checkResult.aiContextualFlags.map((f, i) => (
                <p key={i} className="text-xs leading-relaxed">
                  • <strong>AI Flag:</strong> {f}
                </p>
              ))}
              <p className="text-[10px] opacity-80 pt-1">
                {checkResult.disclaimer}
              </p>

              {checkResult.decision === "screening_passed" && (
                <button
                  onClick={onClose}
                  className="mt-2 w-full py-2.5 rounded-full bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Published to Jobs Feed — View Now
                </button>
              )}
            </div>
          )}

          <button
            onClick={runScreeningAndPublish}
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-action text-white font-semibold text-sm shadow-warm disabled:opacity-60"
          >
            {loading
              ? "Running Rule + AI Risk Screening..."
              : lang === "my"
              ? "လုံခြုံရေးစိစစ်ပြီး အလုပ်တင်ရန်"
              : "Run Risk Screening & Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}
