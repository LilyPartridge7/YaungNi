"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  DeviceType,
  JobListing,
  Language,
  SafetyCheckResult,
  SkillId,
} from "@/lib/types";
import { FLAGSHIP_SKILL_IDS, SKILL_LABELS } from "@/lib/catalog";
import { postJson } from "@/lib/postJson";
import { useDialogA11y } from "@/lib/useDialogA11y";

interface EmployerPostModalProps {
  lang: Language;
  demoMode: boolean;
  onClose: () => void;
  onJobPublished: (job: JobListing) => void;
  onScreeningRecorded?: (entry: {
    title: string;
    employer: string;
    result: SafetyCheckResult;
  }) => void;
}

const DEMO_PRESETS: Array<{
  id: "scam" | "review" | "legit";
  labelEn: string;
  labelMy: string;
  badgeColor: string;
  title: string;
  employer: string;
  pay: string;
  schedule: string;
  description: string;
  skills: SkillId[];
}> = [
  {
    id: "scam",
    labelEn: "Test: Upfront Deposit Scam",
    labelMy: "စမ်းသပ်ရန် — စပေါ်ငွေလိမ်လည်မှု",
    badgeColor: "bg-red-50 border-red-200 text-red-800 hover:bg-red-100",
    title: "Home Typing Job — Instant Start",
    employer: "Fast Cash Online (Unverified)",
    pay: "350,000 MMK / week",
    schedule: "Remote • Anytime",
    description:
      "Transfer 20,000 MMK registration deposit first to unlock your starter pack and begin earning immediately.",
    skills: ["skill-customer-reply"],
  },
  {
    id: "review",
    labelEn: "Test: Suspicious Off-Platform",
    labelMy: "စမ်းသပ်ရန် — သံသယဖြစ်ဖွယ်",
    badgeColor: "bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100",
    title: "Easy Online Promo Helper",
    employer: "Quick Media",
    pay: "500,000 MMK/day easy money",
    schedule: "Remote • Flexible",
    description:
      "No skill needed, high pay! DM privately on Telegram to get daily links and instant payouts.",
    skills: ["skill-product-caption"],
  },
  {
    id: "legit",
    labelEn: "Preset: Legitimate Women SME",
    labelMy: "နမူနာ — အမျိုးသမီး SME အလုပ်",
    badgeColor: "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100",
    title: "Evening Cake Page & Order Assistant",
    employer: "May's Home Bakery (Sample)",
    pay: "140,000 MMK / month (~2 hrs/day)",
    schedule: "Remote • 2 hrs/day (flexible blocks)",
    description:
      "Reply warmly to Facebook Messenger cake inquiries, write 2 weekly captions, and log daily Yangon pre-orders in a simple sheet. Zero fees ever.",
    skills: [
      "skill-customer-reply",
      "skill-product-caption",
      "skill-order-recording",
    ],
  },
];

export function EmployerPostModal({
  lang,
  demoMode,
  onClose,
  onJobPublished,
  onScreeningRecorded,
}: EmployerPostModalProps) {
  useDialogA11y(onClose);
  const [title, setTitle] = useState("");
  const [employer, setEmployer] = useState("");
  const [pay, setPay] = useState("");
  const [schedule, setSchedule] = useState("Remote • 2 hrs/day (flexible blocks)");
  const [workType, setWorkType] = useState<"remote" | "part_time">("remote");
  const [deviceRequired, setDeviceRequired] = useState<DeviceType>("smartphone");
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

  const applyPreset = (preset: (typeof DEMO_PRESETS)[number]) => {
    setTitle(preset.title);
    setEmployer(preset.employer);
    setPay(preset.pay);
    setSchedule(preset.schedule);
    setDescription(preset.description);
    setSelectedSkills(preset.skills);
    setCheckResult(null);
    setError(null);
  };

  const runScreeningAndPublish = async () => {
    if (!title.trim() || !description.trim()) {
      setError(
        lang === "my"
          ? "အလုပ်ခေါင်းစဉ်နှင့် တာဝန်အသေးစိတ်ထည့်ပါ။"
          : "Add a job title and short duties."
      );
      return;
    }
    setLoading(true);
    setError(null);
    setCheckResult(null);

    try {
      const data = await postJson<SafetyCheckResult>(
        "/api/jobs/safety-check",
        {
          title,
          description,
          pay,
        },
        demoMode
      );
      setCheckResult(data);
      onScreeningRecorded?.({
        title: title.trim(),
        employer: employer.trim() || "Women-Owned SME (Sample)",
        result: data,
      });

      if (data.decision === "screening_passed") {
        const jobId =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? `job-${crypto.randomUUID()}`
            : `job-${Date.now()}`;
        const newJob: JobListing = {
          id: jobId,
          title: title.trim(),
          titleMy: title.trim(),
          employer: employer.trim() || "Women-Owned SME (Sample)",
          employerType: "women_owned_sme",
          verificationLabel: "Sample Verified Women-Owned SME (Demo)",
          screeningStatus: data.decision,
          screeningLabel: data.statusLabel,
          schedule: schedule.trim() || "Remote • Flexible",
          workType,
          deviceRequired,
          statedPay: pay.trim() || "120,000 MMK / month (illustrative)",
          duties: description.trim(),
          requiredSkillIds: selectedSkills,
          isSampleListing: true,
        };
        onJobPublished(newJob);
      }
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not complete safety check. Retry."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employer-post-title"
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#EEDBC6] animate-view-enter"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FFFDF9]/95 backdrop-blur border-b border-[#F2E4D4]">
          <div>
            <h2
              id="employer-post-title"
              className="font-serif text-xl font-semibold text-heading"
            >
              {lang === "my"
                ? "အမျိုးသမီးအလုပ်ရှင် — အလုပ်တင်ရန်"
                : "Women Employer Mode — Post Micro-Job"}
            </h2>
            <p className="text-xs text-[#5C4435]">
              {lang === "my"
                ? "စည်းမျဉ်း + AI စိစစ်မှုဖြင့် ကြိုတင်ငွေတောင်းမှုများကို အလိုအလျောက်ပိတ်ပင်သည်"
                : "Rule + AI screening blocks upfront fees & suspicious traps automatically"}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading hover:bg-[#FFE4C4] transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* 1-Click Stage-Safe Screening Presets */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-[#7A5E4B] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-brand-link" />
              {lang === "my"
                ? "၁-ချက်နှိပ် စမ်းသပ်နမူနာများ"
                : "1-Click Screening Demo Presets"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`text-[11px] font-semibold px-3 py-1.5 rounded-full border transition btn-tactile ${preset.badgeColor}`}
                >
                  {lang === "my" ? preset.labelMy : preset.labelEn}
                </button>
              ))}
            </div>
          </div>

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
              placeholder={
                lang === "my" ? "လုပ်ငန်းအမည်" : "Women-owned SME / Business name"
              }
              className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                value={pay}
                onChange={(e) => setPay(e.target.value)}
                placeholder={
                  lang === "my"
                    ? "လစာ (ဥပမာ 150,000 MMK/month)"
                    : "Stated pay (e.g. 150,000 MMK/month)"
                }
                className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
              />
              <input
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder={lang === "my" ? "အလုပ်ချိန်" : "Hours / schedule"}
                className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
              />
            </div>

            {/* Work Type & Device */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex gap-1.5 bg-[#FFF8EE] p-1 rounded-2xl border border-[#EEDBC6]">
                {(["remote", "part_time"] as const).map((wt) => (
                  <button
                    key={wt}
                    type="button"
                    onClick={() => setWorkType(wt)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition ${
                      workType === wt
                        ? "bg-[#123955] text-white"
                        : "text-[#5C4435]"
                    }`}
                  >
                    {wt === "remote" ? "Remote" : "Part-time"}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5 bg-[#FFF8EE] p-1 rounded-2xl border border-[#EEDBC6]">
                {(["smartphone", "laptop"] as const).map((dev) => (
                  <button
                    key={dev}
                    type="button"
                    onClick={() => setDeviceRequired(dev)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold transition capitalize ${
                      deviceRequired === dev
                        ? "bg-[#123955] text-white"
                        : "text-[#5C4435]"
                    }`}
                  >
                    {dev}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                lang === "my"
                  ? "တာဝန်အကျဉ်းချုပ် (ကြိုတင်ငွေတောင်းခံခြင်း မပြုရ)"
                  : "Clear remote duties (no upfront fees or private PIN/OTP requests)"
              }
              className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E] resize-none"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-heading">
              {lang === "my"
                ? "လိုအပ်သော Skill ID များ (အလုပ်ရှာဖွေသူနှင့် တိုက်ရိုက်ချိတ်ဆက်)"
                : "Required Skill IDs (drives learner roadmap & match %)"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FLAGSHIP_SKILL_IDS.map((id) => {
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
              <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-xs">
                <span className="inline-flex items-center gap-2">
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
                </span>
                {checkResult.source === "demo_fallback" && !demoMode && (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300">
                    Offline mode — rules-only
                  </span>
                )}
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

              <p className="text-[11px] opacity-80 pt-1 border-t border-current/15">
                {checkResult.disclaimer}
              </p>

              {checkResult.decision === "screening_passed" && (
                <button
                  onClick={onClose}
                  className="mt-2 w-full py-2.5 rounded-full bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 btn-tactile"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {lang === "my" ? "အလုပ်စာရင်းကြည့်ရန်" : "View Published Listing"}
                  </span>
                </button>
              )}
            </div>
          )}

          <div className="rounded-xl bg-[#FFF8EE] border border-[#EEDBC6] px-3 py-2 text-[11px] text-[#7A5E4B] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              {lang === "my"
                ? "Zero-Fee မူဝါဒ — အွန်လိုင်းအချိန်ပိုင်း SME အလုပ်များသာ တင်နိုင်ပါသည်။ လူကိုယ်တိုင်စောင့်ရှောက်မှုအလုပ်များကို Phase 2 (eKYC) တွင် ထည့်သွင်းပါမည်။"
                : "Zero-Fee Remote SME Policy: Only remote SME micro-jobs are published in MVP. In-person caregiving is deferred to Phase 2 pending safeguarding & eKYC."}
            </span>
          </div>

          <button
            onClick={runScreeningAndPublish}
            disabled={loading}
            className="w-full py-3 rounded-full bg-action text-white font-semibold text-sm shadow-warm btn-tactile disabled:opacity-60"
          >
            {loading
              ? lang === "my"
                ? "စည်းမျဉ်း + AI ဖြင့် စိစစ်နေသည်..."
                : "Running Rule + AI Risk Screening..."
              : lang === "my"
              ? "စိစစ်ပြီး အလုပ်တင်ရန်"
              : "Run Risk Screening & Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}
