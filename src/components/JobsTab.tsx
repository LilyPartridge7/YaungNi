"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookMarked,
  Briefcase,
  Building2,
  CheckCircle2,
  Flag,
  Laptop,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { SKILL_LABELS, computeSkillMatch } from "@/lib/catalog";
import {
  AccountRole,
  JobListing,
  Language,
  SafetyCheckResult,
  SkillId,
  SkillPassportEntry,
  SubmittedApplication,
  UserProfile,
} from "@/lib/types";
import { NiNiAvatar } from "./NiNiAvatar";

export interface ScreeningLogEntry {
  id: string;
  title: string;
  employer: string;
  result: SafetyCheckResult;
  checkedAt: string;
}

interface JobsTabProps {
  lang: Language;
  currentUserId: string;
  accountRole?: AccountRole;
  profile: UserProfile;
  authorName: string;
  jobs: JobListing[];
  completedSkills: SkillId[];
  passport: SkillPassportEntry[];
  applications: SubmittedApplication[];
  savedJobIds: string[];
  reportedJobIds: string[];
  screeningLog: ScreeningLogEntry[];
  onToggleSaveJob: (jobId: string) => void;
  onReportJob: (jobId: string) => void;
  onOpenTaskBySkill: (skillId: SkillId) => void;
  onOpenEmployerModal: () => void;
  onOpenPassport: () => void;
  onSubmitApplication: (job: JobListing, introNote: string) => void;
}

export function JobsTab({
  lang,
  currentUserId,
  accountRole = "seeker",
  profile,
  authorName,
  jobs,
  completedSkills,
  passport,
  applications,
  savedJobIds,
  reportedJobIds,
  screeningLog,
  onToggleSaveJob,
  onReportJob,
  onOpenTaskBySkill,
  onOpenEmployerModal,
  onOpenPassport,
  onSubmitApplication,
}: JobsTabProps) {
  const [roleMode, setRoleMode] = useState<"seeker" | "employer">(accountRole);
  const [jobFilter, setJobFilter] = useState<
    "all" | "remote" | "part_time" | "saved" | "applied"
  >("all");
  const [jobSearch, setJobSearch] = useState("");
  const [viewingJobId, setViewingJobId] = useState<string | null>(null);
  const [applyingJob, setApplyingJob] = useState<JobListing | null>(null);
  const [introNote, setIntroNote] = useState(
    "I complete 15-minute daily remote tasks reliably on my smartphone and am excited to share my verified Skill Passport samples."
  );
  const [consentChecked, setConsentChecked] = useState(true);

  const openApplyFlow = (job: JobListing) => {
    setViewingJobId(job.id);
    setApplyingJob(job);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleOpenJobPage = (jobId: string) => {
    setViewingJobId(jobId);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    setRoleMode(accountRole);
    setJobFilter("all");
    setViewingJobId(null);
    setApplyingJob(null);
  }, [currentUserId, accountRole]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (jobFilter === "saved" && !savedJobIds.includes(job.id)) return false;
      if (
        jobFilter === "applied" &&
        !applications.some((a) => a.jobId === job.id)
      ) {
        return false;
      }
      if (
        (jobFilter === "remote" || jobFilter === "part_time") &&
        job.workType !== jobFilter
      ) {
        return false;
      }
      if (jobSearch.trim()) {
        const q = jobSearch.toLowerCase();
        return (
          job.title.toLowerCase().includes(q) ||
          job.employer.toLowerCase().includes(q) ||
          job.duties.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [jobs, jobFilter, jobSearch, savedJobIds, applications]);

  const viewingJob = viewingJobId
    ? jobs.find((j) => j.id === viewingJobId) ?? null
    : null;

  // ==================== 2-COLUMN APPLICATION REVIEW (17_Apply.png) ====================
  if (applyingJob) {
    const match = computeSkillMatch(
      completedSkills,
      applyingJob.requiredSkillIds
    );
    const matchedPassport = passport.filter((p) =>
      applyingJob.requiredSkillIds.includes(p.skillId)
    );

    return (
      <div className="space-y-6 animate-view-enter">
        <div className="flex items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setApplyingJob(null)}
              className="text-xs font-semibold text-brand-link inline-flex items-center gap-1 hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === "my" ? "အလုပ်စာရင်းသို့ပြန်သွားရန်" : "Back to jobs"}</span>
            </button>
            <h1 className="font-serif text-3xl font-semibold text-heading">
              {lang === "my" ? "အလုပ်လျှောက်လွှာ စစ်ဆေးရန်" : "Job application"}
            </h1>
            <p className="text-sm text-[#6B5446] mt-1">
              {lang === "my"
                ? "ပေးပို့မည့် သင့် Skill Passport အထောက်အထားများကို ကြိုတင်စစ်ဆေးပြီး ခွင့်ပြုချက်ပေးပါ။"
                : "Review your profile and Skill Passport evidence before sending."}
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#FFF1DF] text-brand-link">
            {match.matched.length} / {applyingJob.requiredSkillIds.length} skills ({match.coveragePercent}% coverage)
          </span>
        </div>

        {/* Mobile Quick Submit Bar — avoids scrolling all the way down on small screens */}
        <div className="lg:hidden rounded-2xl bg-white p-4 border border-[#EFE2D2] shadow-card flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-heading truncate">
              {lang === "my" ? applyingJob.titleMy : applyingJob.title}
            </p>
            <p className="text-[11px] text-[#6B5446] tabular">
              {match.matched.length}/{applyingJob.requiredSkillIds.length} skills ({match.coveragePercent}%)
            </p>
          </div>
          <button
            type="button"
            disabled={!consentChecked}
            onClick={() => {
              onSubmitApplication(applyingJob, introNote);
              setApplyingJob(null);
            }}
            className="shrink-0 px-4 py-2.5 rounded-xl bg-action text-white text-xs font-semibold shadow-warm hover:opacity-95 btn-tactile disabled:opacity-50"
          >
            {lang === "my" ? "လျှောက်လွှာတင်ရန်" : "Submit now"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Card: Applicant + Intro + Attached Skill Passport */}
          <div className="lg:col-span-8 rounded-3xl bg-white p-6 sm:p-8 border border-[#EFE2D2] shadow-card space-y-6">
            <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#F2E4D4]">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF1DF] text-[#C84B0E] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-heading text-sm">
                    {authorName}
                  </p>
                  <p className="text-xs text-[#6B5446]">
                    {applyingJob.title} · {applyingJob.employer}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Skill Passport Application
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-heading block">
                {lang === "my" ? "မိတ်ဆက်စာအကျဉ်း" : "Introduction"}
              </label>
              <textarea
                rows={3}
                value={introNote}
                onChange={(e) => setIntroNote(e.target.value)}
                className="w-full rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-4 text-sm text-heading focus:outline-none focus:border-[#E65A0B] resize-none"
              />
            </div>

            {/* Attached Skill Passport Samples */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-heading">
                  {lang === "my"
                    ? "ပူးတွဲပေးပို့မည့် Skill Passport အထောက်အထားများ"
                    : "Attached Skill Passport Work Samples"}
                </p>
                <span className="text-[11px] text-[#7A5E4B]">
                  AI-assessed practice evidence (not an accredited certificate)
                </span>
              </div>

              {matchedPassport.length === 0 ? (
                <div className="rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-4 text-xs text-[#6B5446]">
                  No matching Skill Passport samples yet — you can still submit
                  your application or practice a required skill first.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {matchedPassport.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-heading">
                            {SKILL_LABELS[entry.skillId][lang]}
                          </span>
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                              entry.source === "gemini"
                                ? "bg-sky-50 text-sky-900 border-sky-200"
                                : "bg-amber-50 text-amber-900 border-amber-200"
                            }`}
                          >
                            {entry.source === "gemini"
                              ? "AI-assessed"
                              : "Practice estimate"}
                          </span>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white text-brand-link border border-[#EEDBC6] tabular">
                          {entry.score}/100
                        </span>
                      </div>
                      <p className="text-xs text-[#5C4435] italic line-clamp-2">
                        &ldquo;{entry.submittedSample}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Explicit Consent Checkbox */}
            <label className="flex items-start gap-3 rounded-2xl bg-[#FFFDF9] border border-[#EEDBC6] p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 accent-[#D9480F] w-4 h-4 rounded"
              />
              <span className="text-xs text-[#5C4435] leading-relaxed">
                {lang === "my"
                  ? "ကျွန်မ၏ Skill Passport လက်တွေ့နမူနာများကို ဤအလုပ်ရှင်ထံ မျှဝေရန် သဘောတူပါသည်။ (အခမဲ့လျှောက်ထားမှု — ကြိုတင်ငွေ လုံးဝမပေးရပါ)"
                  : "I consent to share the selected Skill Passport work samples above with this employer. I understand YAUNG NI strictly prohibits upfront fees."}
              </span>
            </label>
          </div>

          {/* Right Card: Ready to Apply? (17_Apply.png) */}
          <div className="lg:col-span-4 rounded-3xl bg-white p-6 sm:p-8 border border-[#EFE2D2] shadow-card flex flex-col items-center text-center space-y-5">
            <NiNiAvatar pose="celebrate" size="lg" alt="NiNi cheering" />
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-heading">
                {lang === "my" ? "လျှောက်ထားရန် အသင့်ပဲလား?" : "Ready to apply?"}
              </h2>
              <p className="text-xs text-[#6B5446]">
                {match.matched.length} of {applyingJob.requiredSkillIds.length}{" "}
                required skills demonstrated
              </p>
            </div>

            <div className="w-full space-y-2.5 pt-1">
              <button
                type="button"
                disabled={!consentChecked}
                onClick={() => {
                  onSubmitApplication(applyingJob, introNote);
                  setApplyingJob(null);
                }}
                className="w-full py-3 rounded-2xl bg-action text-white text-sm font-semibold shadow-warm hover:opacity-95 btn-tactile disabled:opacity-50"
              >
                {lang === "my"
                  ? "လျှောက်လွှာတင်ရန်"
                  : "Submit application"}
              </button>
              <button
                type="button"
                onClick={() => setApplyingJob(null)}
                className="w-full py-3 rounded-2xl bg-[#FFEBD6] text-[#B84309] text-sm font-semibold hover:bg-[#FFE0C2] transition btn-tactile"
              >
                {lang === "my" ? "အလုပ်စာရင်းသို့ ပြန်သွားရန်" : "Back to jobs"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== DEDICATED JOB OFFER DETAIL PAGE ====================
  if (viewingJob && roleMode === "seeker") {
    const match = computeSkillMatch(
      completedSkills,
      viewingJob.requiredSkillIds
    );
    const alreadyApplied = applications.some((a) => a.jobId === viewingJob.id);
    const saved = savedJobIds.includes(viewingJob.id);
    const reported = reportedJobIds.includes(viewingJob.id);
    const nextGapSkill = match.missing[0];

    return (
      <div className="space-y-6 animate-view-enter">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => {
                setViewingJobId(null);
                if (typeof window !== "undefined") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="text-xs font-semibold text-brand-link inline-flex items-center gap-1.5 hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {lang === "my" ? "အလုပ်စာရင်းသို့ ပြန်သွားရန်" : "Back to jobs"}
              </span>
            </button>
            <h1 className="font-serif text-2xl sm:text-4xl font-semibold text-heading leading-tight tracking-[-0.02em]">
              {lang === "my" ? viewingJob.titleMy : viewingJob.title}
            </h1>
            <p className="text-sm text-[#6B5446] mt-1">
              {viewingJob.employer} · {viewingJob.schedule}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSaveJob(viewingJob.id)}
              aria-label="Save job"
              className={`px-3.5 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition btn-tactile ${
                saved
                  ? "bg-[#FFEBD6] border-[#E68A4C] text-[#C84B0E]"
                  : "bg-white border-[#EFE2D2] text-[#7A5E4B] hover:bg-[#FFF8EE]"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
              <span>
                {saved
                  ? lang === "my"
                    ? "သိမ်းပြီး"
                    : "Saved"
                  : lang === "my"
                  ? "သိမ်းရန်"
                  : "Save"}
              </span>
            </button>
            <button
              type="button"
              disabled={reported}
              onClick={() => onReportJob(viewingJob.id)}
              title="Report suspicious listing"
              className="p-2.5 rounded-full bg-white border border-[#EFE2D2] text-[#7A5E4B] hover:text-red-700 disabled:opacity-40 transition"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Full Job Offer Details */}
          <div className="lg:col-span-8 rounded-3xl bg-white p-6 sm:p-8 border border-[#EFE2D2] shadow-card space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{viewingJob.screeningLabel}</span>
              </span>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#FFF9F1] text-[#6B5446] border border-[#EEDBC6]">
                {viewingJob.verificationLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#FFEBD6] text-[#B84309] text-xs font-bold tabular">
                {viewingJob.statedPay}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF9F1] border border-[#EEDBC6] text-[#5C4435] text-xs font-medium">
                {viewingJob.deviceRequired === "smartphone" ? (
                  <Smartphone className="w-3.5 h-3.5 text-brand-link" />
                ) : (
                  <Laptop className="w-3.5 h-3.5 text-brand-link" />
                )}
                <span>
                  {viewingJob.deviceRequired === "smartphone"
                    ? "Smartphone-friendly"
                    : "Laptop recommended"}
                </span>
              </span>
              <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#FFF9F1] border border-[#EEDBC6] text-emerald-800 text-xs font-medium">
                Zero-Fee Policy
              </span>
            </div>

            {/* What you'll do */}
            <div className="space-y-2 pt-3 border-t border-[#F2E4D4]">
              <h2 className="text-sm font-bold text-heading">
                {lang === "my" ? "လုပ်ဆောင်ရမည့် တာဝန်များ" : "What you'll do"}
              </h2>
              <p className="text-sm text-[#5C4435] leading-relaxed">
                {viewingJob.duties}
              </p>
            </div>

            {/* Deterministic Skill-Gap Coverage */}
            <div className="rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-heading">
                    {lang === "my"
                      ? "Skill ကိုက်ညီမှု (Requirement Coverage)"
                      : "Deterministic Requirement Coverage"}
                  </p>
                  <p className="text-[11px] text-[#7A5E4B]">
                    {match.matched.length} of{" "}
                    {viewingJob.requiredSkillIds.length} required skills
                    demonstrated ({match.coveragePercent}% — not a hiring
                    probability)
                  </p>
                </div>
                <span className="text-sm font-bold text-brand-link tabular">
                  {match.coveragePercent}%
                </span>
              </div>

              <div className="h-2 rounded-full bg-[#F2E4D4] overflow-hidden">
                <div
                  className="h-full rounded-full bg-action transition-all duration-500"
                  style={{
                    width: `${Math.max(8, match.coveragePercent)}%`,
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {viewingJob.requiredSkillIds.map((sid) => {
                  const hasSkill = match.matched.includes(sid);
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => !hasSkill && onOpenTaskBySkill(sid)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                        hasSkill
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-white border-[#E68A4C] text-[#C84B0E] hover:bg-[#FFEBD6]"
                      }`}
                    >
                      {hasSkill ? "✓ " : "+ Practice: "}
                      {SKILL_LABELS[sid][lang]}
                    </button>
                  );
                })}
              </div>

              {nextGapSkill && (
                <button
                  type="button"
                  onClick={() => onOpenTaskBySkill(nextGapSkill)}
                  className="text-xs font-semibold text-brand-link hover:underline inline-flex items-center gap-1 pt-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {lang === "my"
                      ? `ကွာဟချက်ဖြည့်ရန် — ${SKILL_LABELS[nextGapSkill].my} လေ့ကျင့်ပါ →`
                      : `Close next skill gap: Practice ${SKILL_LABELS[nextGapSkill].en} →`}
                  </span>
                </button>
              )}
            </div>

            {/* Honest Safeguarding Disclosure */}
            <p className="text-[11px] text-[#7A5E4B] pt-3 border-t border-[#F2E4D4] leading-relaxed">
              <strong>Safeguarding Notice:</strong> Automated screening reduces
              exposure to suspicious listings; it does not guarantee job safety.
              Verification badges do not require uploading sensitive NRC/ID
              photos. In-person caregiving roles are deferred to Phase 2 pending
              safeguarding &amp; real eKYC.
            </p>
          </div>

          {/* Right: Apply & Skill Passport Action Card */}
          <aside className="lg:col-span-4 rounded-3xl bg-white p-6 border border-[#EFE2D2] shadow-card space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#7A5E4B]">
                {lang === "my" ? "သင့်အတွက် ကိုက်ညီမှု" : "Your Skill Coverage"}
              </p>
              <p className="font-serif text-3xl font-semibold text-heading tabular">
                {match.coveragePercent}%
              </p>
              <p className="text-xs text-[#6B5446]">
                {match.matched.length} of {viewingJob.requiredSkillIds.length}{" "}
                {lang === "my"
                  ? "လိုအပ်သော ကျွမ်းကျင်မှုများ ပြီးမြောက်ထား"
                  : "required skills verified"}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                disabled={alreadyApplied}
                onClick={() => openApplyFlow(viewingJob)}
                className={`w-full py-3.5 px-6 rounded-2xl text-sm font-semibold transition btn-tactile inline-flex items-center justify-center gap-2 ${
                  alreadyApplied
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-action text-white shadow-warm hover:opacity-95"
                }`}
              >
                {alreadyApplied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {lang === "my" ? "လျှောက်ထားပြီး" : "Application Sent"}
                    </span>
                  </>
                ) : (
                  <span>
                    {lang === "my"
                      ? "ဤအလုပ်လျှောက်ရန်"
                      : "Apply for this job"}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenPassport}
                className="w-full py-3 px-6 rounded-2xl bg-[#FFEBD6] text-[#B84309] text-sm font-semibold hover:bg-[#FFE0C2] transition btn-tactile inline-flex items-center justify-center gap-2"
              >
                <BookMarked className="w-4 h-4" />
                <span>
                  {lang === "my"
                    ? "Skill Passport ကြည့်ရန်"
                    : "View Skill Passport"}
                </span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-view-enter">
      {/* Header + Dual-Role Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em]">
            {lang === "my" ? "အလုပ်အကိုင် ရှာဖွေရန်" : "Find a job"}
          </h1>
          <p className="text-sm text-[#6B5446] mt-1">
            {lang === "my"
              ? "စိစစ်ထားသော အိမ်မှလုပ်ကိုင်နိုင်သည့် SME အချိန်ပိုင်းအလုပ်များ — အလုပ်ရှာဖွေသူနှင့် အလုပ်ရှင် နှစ်မျိုးလုံးပါဝင်နိုင်သည်။"
              : "Explore risk-screened remote SME micro-jobs matched to your Skill Passport — or switch to Women Employer Mode."}
          </p>
        </div>

        {/* Dual-Role Switcher (Feature 4) */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-[#FFEBD6] border border-[#F0D6BC] self-start md:self-auto">
          <button
            type="button"
            onClick={() => setRoleMode("seeker")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 ${
              roleMode === "seeker"
                ? "bg-white text-heading shadow-sm"
                : "text-[#8A4A1C] hover:text-heading"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>{lang === "my" ? "အလုပ်ရှာဖွေသူ" : "Job Seeker"}</span>
          </button>
          <button
            type="button"
            onClick={() => setRoleMode("employer")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition inline-flex items-center gap-1.5 ${
              roleMode === "employer"
                ? "bg-action text-white shadow-sm"
                : "text-[#8A4A1C] hover:text-heading"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>
              {lang === "my" ? "အမျိုးသမီး အလုပ်ရှင်" : "Women Employer Mode"}
            </span>
          </button>
        </div>
      </div>

      {/* ==================== WOMEN EMPLOYER MODE ==================== */}
      {roleMode === "employer" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Employer Action & Zero-Fee Screening Policy */}
          <div className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF1DF] text-[#C84B0E] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  SDG 5.5 · Women as Employers
                </span>
                <h2 className="font-serif text-xl font-semibold text-heading mt-1.5">
                  {lang === "my"
                    ? "အိမ်တွင်း SME အချိန်ပိုင်းအလုပ် ခေါ်ယူရန်"
                    : "Post a Flexible Remote Micro-Job"}
                </h2>
              </div>
            </div>

            <p className="text-sm text-[#6B5446] leading-relaxed">
              {lang === "my"
                ? "အလုပ်ခေါ်စာတိုင်းကို ကြိုတင်ငွေတောင်းခံမှု စည်းမျဉ်းစစ်ဆေးခြင်း + AI စိစစ်မှုတို့ဖြင့် အလိုအလျောက် စစ်ဆေးပါသည်။"
                : "Every listing passes through our deterministic upfront-fee rule engine and AI contextual risk screener before appearing to learners."}
            </p>

            <div className="space-y-2 rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-4 text-xs text-[#5C4435]">
              <p className="font-semibold text-heading">
                Two-Layer Screening Pipeline:
              </p>
              <p>
                1. <strong>Deterministic Rules:</strong> Auto-rejects deposits,
                registration fees, and PIN/OTP requests immediately.
              </p>
              <p>
                2. <strong>AI Contextual Flags:</strong> Holds vague or
                off-platform Telegram/WhatsApp pressure for review.
              </p>
              <p>
                3. <strong>Honest Label:</strong> Passing roles display{" "}
                <em>&ldquo;Screening Passed — No Flagged Issue Detected.&rdquo;</em>
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenEmployerModal}
              className="w-full py-3 rounded-2xl bg-action text-white text-sm font-semibold shadow-warm inline-flex items-center justify-center gap-2 hover:opacity-95 btn-tactile"
            >
              <Plus className="w-4 h-4" />
              <span>
                {lang === "my"
                  ? "အလုပ်ခေါ်စာတင်ရန် (စမ်းသပ်နမူနာများပါ)"
                  : "Post & Screen a Job Listing"}
              </span>
            </button>
          </div>

          {/* Right: Live Screening Log + Published Listings */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white p-6 border border-[#EFE2D2] shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-semibold text-heading">
                  {lang === "my"
                    ? "လတ်တလော စိစစ်မှုမှတ်တမ်း"
                    : "Live Risk Screening Log"}
                </h3>
                <span className="text-xs text-[#7A5E4B] tabular">
                  {screeningLog.length} checked
                </span>
              </div>

              {screeningLog.length === 0 ? (
                <div className="rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-6 text-center space-y-2">
                  <p className="text-sm text-[#5C4435]">
                    Click <strong>Post &amp; Screen a Job Listing</strong> and try
                    our 1-click <em>Upfront Deposit Scam</em> or{" "}
                    <em>Legitimate Women SME</em> presets to watch the screening
                    engine live.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {screeningLog.map((entry) => (
                    <div
                      key={entry.id}
                      className={`rounded-2xl p-4 border space-y-1.5 ${
                        entry.result.decision === "rejected"
                          ? "bg-red-50 border-red-200 text-red-900"
                          : entry.result.decision === "review_required"
                          ? "bg-amber-50 border-amber-200 text-amber-900"
                          : "bg-emerald-50 border-emerald-200 text-emerald-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          {entry.result.decision === "rejected" ? (
                            <ShieldAlert className="w-4 h-4 text-red-600" />
                          ) : entry.result.decision === "review_required" ? (
                            <AlertTriangle className="w-4 h-4 text-amber-600" />
                          ) : (
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          )}
                          <span>{entry.title}</span>
                        </span>
                        <span className="opacity-75">{entry.checkedAt}</span>
                      </div>
                      <p className="text-xs font-medium">
                        {lang === "my"
                          ? entry.result.statusLabelMy
                          : entry.result.statusLabel}
                      </p>
                      {entry.result.deterministicViolations.map((v, i) => (
                        <p key={i} className="text-xs opacity-90">
                          • {v}
                        </p>
                      ))}
                      {entry.result.aiContextualFlags.map((f, i) => (
                        <p key={i} className="text-xs opacity-90">
                          • {f}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-white p-6 border border-[#EFE2D2] shadow-card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-heading">
                  Active Screened Listings ({jobs.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setRoleMode("seeker")}
                  className="text-xs font-semibold text-brand-link inline-flex items-center gap-1 hover:underline"
                >
                  <span>View as Job Seeker</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="divide-y divide-[#F2E4D4]">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-heading truncate">
                        {lang === "my" ? job.titleMy : job.title}
                      </p>
                      <p className="text-xs text-[#7A5E4B] truncate">
                        {job.employer} · {job.statedPay}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Screening Passed
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== JOB SEEKER MASTER-DETAIL SPLIT (14_Jobs.png) ==================== */
        <>
          {/* Filter & Search Strip */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 flex items-center gap-2.5 rounded-full bg-white border border-[#EFE2D2] px-4 py-2.5 focus-within:border-[#E65A0B] transition">
              <Search className="w-4 h-4 text-[#8A6D5A] shrink-0" />
              <input
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder={
                  lang === "my"
                    ? "အလုပ် သို့မဟုတ် လုပ်ငန်းအမည် ရှာရန်..."
                    : "Search remote roles, duties, or SMEs..."
                }
                className="w-full text-sm text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              {(
                [
                  { id: "all", en: "All", my: "အားလုံး" },
                  { id: "remote", en: "Remote", my: "အွန်လိုင်း" },
                  { id: "part_time", en: "Part-time", my: "အချိန်ပိုင်း" },
                  { id: "saved", en: `Saved (${savedJobIds.length})`, my: `သိမ်းထား (${savedJobIds.length})` },
                  { id: "applied", en: `Applied (${applications.length})`, my: `လျှောက်ပြီး (${applications.length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setJobFilter(f.id)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition btn-tactile ${
                    jobFilter === f.id
                      ? "bg-action text-white shadow-sm"
                      : "bg-white border border-[#EFE2D2] text-[#5C4435] hover:bg-[#FFF1DF]"
                  }`}
                >
                  {lang === "my" ? f.my : f.en}
                </button>
              ))}
            </div>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#EFE2D2] p-12 text-center space-y-3">
              <p className="font-serif text-xl font-semibold text-heading">
                {lang === "my" ? "ကိုက်ညီသော အလုပ်မတွေ့ရှိပါ" : "No matching jobs"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setJobFilter("all");
                  setJobSearch("");
                }}
                className="px-4 py-2 rounded-full bg-[#FFEBD6] text-[#B84309] text-xs font-semibold"
              >
                {lang === "my" ? "အားလုံးပြန်ကြည့်ရန်" : "Reset filters"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="font-serif text-xl font-semibold text-heading">
                  {lang === "my" ? "ဖွင့်လှစ်ထားသော အလုပ်များ" : "Open positions"}
                </h2>
                <span className="text-xs text-[#7A5E4B] tabular">
                  {filteredJobs.length} {lang === "my" ? "အလုပ်" : "roles"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredJobs.map((job) => {
                  const match = computeSkillMatch(
                    completedSkills,
                    job.requiredSkillIds
                  );
                  const applied = applications.some((a) => a.jobId === job.id);
                  const saved = savedJobIds.includes(job.id);

                  return (
                    <article
                      key={job.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenJobPage(job.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleOpenJobPage(job.id);
                        }
                      }}
                      className="text-left rounded-3xl bg-white p-5 sm:p-6 border border-[#EFE2D2] hover:border-[#E68A4C] shadow-card transition cursor-pointer flex flex-col justify-between gap-4 card-lift"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-2xl bg-[#FFF1DF] border border-[#F0D6BC] text-[#C84B0E] flex items-center justify-center shrink-0">
                              <Briefcase className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-serif text-lg font-semibold text-heading leading-snug line-clamp-2">
                                {lang === "my" ? job.titleMy : job.title}
                              </h3>
                              <p className="text-xs text-[#6B5446] truncate mt-0.5">
                                {job.employer} ·{" "}
                                {job.workType === "remote"
                                  ? "Remote"
                                  : "Part-time"}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSaveJob(job.id);
                            }}
                            aria-label="Save job"
                            className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition btn-tactile ${
                              saved
                                ? "bg-[#FFEBD6] border-[#E68A4C] text-[#C84B0E]"
                                : "bg-[#FFFDF9] border-[#EFE2D2] text-[#7A5E4B] hover:bg-[#FFF8EE]"
                            }`}
                          >
                            <Bookmark
                              className={`w-3.5 h-3.5 ${
                                saved ? "fill-current" : ""
                              }`}
                            />
                          </button>
                        </div>

                        <p className="text-xs text-[#5C4435] line-clamp-2 leading-relaxed">
                          {job.duties}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Screening Passed</span>
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full tabular bg-[#FFF9F1] text-brand-link border border-[#EEDBC6]">
                            {match.coveragePercent}% match
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F2E4D4]">
                        <span className="text-xs font-bold text-heading tabular truncate">
                          {job.statedPay.split("(")[0].trim()}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {applied ? (
                            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>
                                {lang === "my" ? "လျှောက်ပြီး" : "Applied"}
                              </span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openApplyFlow(job);
                              }}
                              className="px-3.5 py-1.5 rounded-full bg-action text-white text-[11px] font-semibold shadow-sm hover:opacity-95 btn-tactile"
                            >
                              {lang === "my" ? "အမြန်လျှောက်ရန်" : "Quick apply"}
                            </button>
                          )}
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-link">
                            <span>{lang === "my" ? "အသေးစိတ်" : "Details"}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
