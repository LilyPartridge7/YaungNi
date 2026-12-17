"use client";

import React, { useState } from "react";
import {
  Bookmark,
  BookMarked,
  Briefcase,
  Check,
  Clock,
  PauseCircle,
  Pencil,
  PlayCircle,
  Settings,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { SKILL_LABELS } from "@/lib/catalog";
import { useDialogA11y } from "@/lib/useDialogA11y";
import {
  CommunityCreation,
  Language,
  SkillPassportEntry,
  SubmittedApplication,
  UserProfile,
} from "@/lib/types";
import { NiNiAvatar } from "./NiNiAvatar";

interface ProfileSettingsModalProps {
  lang: Language;
  profile: UserProfile;
  authUser: { id: string; email: string; displayName: string } | null;
  passport: SkillPassportEntry[];
  myPosts: CommunityCreation[];
  savedPosts: CommunityCreation[];
  applications: SubmittedApplication[];
  initialSection?: "settings" | "passport" | "posts" | "saved" | "applications";
  onClose: () => void;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onCopyPassportLink: () => void;
  onEditPost: (post: CommunityCreation) => void;
  onDeletePost: (postId: string) => void;
  onToggleSavePost: (postId: string) => void;
}

export function ProfileSettingsModal({
  lang,
  profile,
  authUser,
  passport,
  myPosts,
  savedPosts,
  applications,
  initialSection = "settings",
  onClose,
  onUpdateProfile,
  onCopyPassportLink,
  onEditPost,
  onDeletePost,
  onToggleSavePost,
}: ProfileSettingsModalProps) {
  useDialogA11y(onClose);
  const [section, setSection] = useState<
    "settings" | "passport" | "posts" | "saved" | "applications"
  >(initialSection);
  const [nameInput, setNameInput] = useState(
    authUser?.displayName || profile.name
  );
  const [bioInput, setBioInput] = useState(profile.bio);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim() || profile.name;
    const cleanBio = bioInput.trim() || profile.bio;
    onUpdateProfile({
      name: cleanName,
      nameMy: cleanName,
      bio: cleanBio,
      bioMy: cleanBio,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-settings-title"
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#EEDBC6] animate-view-enter"
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 px-6 py-4 bg-[#FFFDF9]/95 backdrop-blur border-b border-[#F2E4D4] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <NiNiAvatar pose="heart" size="sm" alt="Profile avatar" />
            <div className="min-w-0">
              <h2
                id="profile-settings-title"
                className="font-serif text-xl font-semibold text-heading truncate"
              >
                {lang === "my"
                  ? "ပရိုဖိုင်နှင့် ဆက်တင်များ"
                  : "Profile & Settings"}
              </h2>
              <p className="text-xs text-[#5C4435] truncate">
                {profile.name} · {profile.dailyTotalMinutes}m/day ({profile.uninterruptedBlockMinutes}m blocks)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading hover:bg-[#FFE4C4] transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Navigation Pills */}
        <div className="px-6 pt-4 pb-2 flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: "settings", en: "Settings", my: "ဆက်တင်", icon: Settings },
              {
                id: "passport",
                en: `Skill Passport (${passport.length})`,
                my: `Skill Passport (${passport.length})`,
                icon: BookMarked,
              },
              {
                id: "posts",
                en: `My Posts (${myPosts.length})`,
                my: `ကျွန်မပို့စ် (${myPosts.length})`,
                icon: Pencil,
              },
              {
                id: "saved",
                en: `Saved (${savedPosts.length})`,
                my: `သိမ်းထား (${savedPosts.length})`,
                icon: Bookmark,
              },
              {
                id: "applications",
                en: `Applications (${applications.length})`,
                my: `လျှောက်လွှာ (${applications.length})`,
                icon: Briefcase,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition btn-tactile ${
                  active
                    ? "bg-[#123955] text-white border-[#123955]"
                    : "bg-white border-[#EEDBC6] text-[#5C4435] hover:bg-[#FFF8EE]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{lang === "my" ? tab.my : tab.en}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6 space-y-5">
          {/* 1. PROFILE SETTINGS */}
          {section === "settings" && (
            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="rounded-2xl bg-[#FFF8EE] border border-[#EEDBC6] p-4 space-y-3">
                <p className="text-xs font-semibold text-heading">
                  {lang === "my"
                    ? "Community နှင့် Skill Passport ပရိုဖိုင်အချက်အလက်"
                    : "Community & Skill Passport Identity"}
                </p>
                <div className="space-y-2.5">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-[#7A5E4B]">
                      {lang === "my" ? "ပြသမည့်အမည်" : "Display Name"}
                    </span>
                    <input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full rounded-xl bg-white border border-[#E3CCB4] px-3.5 py-2 text-sm text-heading focus:outline-none focus:border-[#AF400E]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-[#7A5E4B]">
                      {lang === "my" ? "မိတ်ဆက်စာ (Bio)" : "Short Bio"}
                    </span>
                    <input
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      className="w-full rounded-xl bg-white border border-[#E3CCB4] px-3.5 py-2 text-sm text-heading focus:outline-none focus:border-[#AF400E]"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-[#7A5E4B]">
                    {lang === "my"
                      ? "အမည်ပြောင်းလဲပါက Community ပို့စ်များတွင် ချက်ချင်းပြောင်းလဲမည်"
                      : "Updates your author name across your Community posts immediately"}
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-action text-white text-xs font-semibold shadow-sm inline-flex items-center gap-1.5 btn-tactile"
                  >
                    {savedNotice ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{lang === "my" ? "သိမ်းပြီး" : "Saved"}</span>
                      </>
                    ) : (
                      <span>{lang === "my" ? "သိမ်းရန်" : "Save Profile"}</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Life-Aware Rhythm Settings */}
              <div className="rounded-2xl bg-white border border-[#EEDBC6] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-heading inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brand-link" />
                    {lang === "my"
                      ? "နေ့စဉ်လေ့လာမှုအချိန် (မိသားစုတာဝန်နှင့် ကိုက်ညီအောင်)"
                      : "Life-Aware Daily Rhythm (Respects Caregiving & Rest)"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateProfile({ paused: !profile.paused })}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#FFF1DF] text-heading hover:bg-[#FFE4C4] inline-flex items-center gap-1.5"
                  >
                    {profile.paused ? (
                      <>
                        <PlayCircle className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{lang === "my" ? "ပြန်စရန်" : "Resume"}</span>
                      </>
                    ) : (
                      <>
                        <PauseCircle className="w-3.5 h-3.5 text-brand-link" />
                        <span>{lang === "my" ? "ခေတ္တနားရန်" : "Pause (0 Penalty)"}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-[#7A5E4B] font-medium">
                      {lang === "my" ? "တစ်နေ့တာစုစုပေါင်းအချိန်" : "Daily total time"}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[30, 60, 90].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => onUpdateProfile({ dailyTotalMinutes: mins })}
                          className={`py-2 rounded-xl text-xs font-semibold border transition tabular ${
                            profile.dailyTotalMinutes === mins
                              ? "bg-[#123955] text-white border-[#123955]"
                              : "bg-[#FFF8EE] text-heading border-[#EEDBC6]"
                          }`}
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-[#7A5E4B] font-medium">
                      {lang === "my" ? "တစ်ကြိမ်လေ့လာချိန်" : "Uninterrupted block"}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[15, 30].map((block) => (
                        <button
                          key={block}
                          type="button"
                          onClick={() =>
                            onUpdateProfile({ uninterruptedBlockMinutes: block })
                          }
                          className={`py-2 rounded-xl text-xs font-semibold border transition tabular ${
                            profile.uninterruptedBlockMinutes === block
                              ? "bg-[#123955] text-white border-[#123955]"
                              : "bg-[#FFF8EE] text-heading border-[#EEDBC6]"
                          }`}
                        >
                          {block} min
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* 2. SKILL PASSPORT */}
          {section === "passport" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-heading">
                    Evidence-Based Skill Passport
                  </h3>
                  <p className="text-xs text-[#7A5E4B]">
                    AI-assessed practice evidence (not an accredited certificate)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onCopyPassportLink}
                  className="text-xs font-semibold px-3.5 py-2 rounded-full bg-white border border-[#EEDBC6] text-heading hover:bg-[#FFF8EE] inline-flex items-center gap-1.5 btn-tactile"
                >
                  <Share2 className="w-3.5 h-3.5 text-brand-link" />
                  <span>{lang === "my" ? "မျှဝေရန်" : "Share Link"}</span>
                </button>
              </div>

              <div className="space-y-3">
                {passport.map((entry) => (
                  <article
                    key={entry.id}
                    className="rounded-2xl bg-white p-4 border border-[#EEDBC6] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-serif text-base font-semibold text-heading">
                          {lang === "my" ? entry.taskTitleMy : entry.taskTitle}
                        </h4>
                        <p className="text-xs text-[#5C4435]">
                          {SKILL_LABELS[entry.skillId][lang]} · {entry.assessedAt}
                        </p>
                        <span
                          className={`inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                            entry.source === "gemini"
                              ? "bg-sky-50 text-sky-900 border-sky-200"
                              : "bg-amber-50 text-amber-900 border-amber-200"
                          }`}
                        >
                          {entry.source === "gemini"
                            ? "AI-assessed practice evidence"
                            : "Practice estimate (rule-based)"}
                        </span>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-highlight text-heading tabular shrink-0">
                        {entry.score}/100
                      </span>
                    </div>
                    <blockquote className="text-xs text-heading italic pl-3 border-l-2 border-[#E2A878]">
                      &ldquo;{entry.submittedSample}&rdquo;
                    </blockquote>
                    {entry.rubric?.length > 0 && (
                      <div className="space-y-1.5 pt-1 border-t border-[#F2E4D4]">
                        {entry.rubric.map((r, idx) => (
                          <div key={idx} className="text-xs space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#5C4435]">
                                {lang === "my" ? r.criterionMy : r.criterion}
                              </span>
                              <span className="font-semibold text-heading tabular shrink-0">
                                {r.score}/{r.max}
                              </span>
                            </div>
                            {r.reason && (
                              <p className="text-xs text-[#5C4435] leading-snug">
                                {r.reason}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 3. MY COMMUNITY POSTS */}
          {section === "posts" && (
            <div className="space-y-3">
              {myPosts.length === 0 ? (
                <p className="text-sm text-[#7A5E4B] text-center py-8">
                  {lang === "my"
                    ? "သင်တင်ထားသော ပို့စ်မရှိသေးပါ။"
                    : "You haven't published any Community posts yet."}
                </p>
              ) : (
                myPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-2xl bg-white p-4 border border-[#EEDBC6] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FFF1DF] text-brand-link">
                        {post.tag}
                      </span>
                      <h4 className="font-serif text-base font-semibold text-heading truncate">
                        {lang === "my" ? post.titleMy : post.title}
                      </h4>
                      {post.caption && (
                        <p className="text-xs text-[#5C4435] line-clamp-2">
                          {post.caption}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditPost(post);
                        }}
                        aria-label="Edit post"
                        className="p-2 rounded-full bg-[#FFF8EE] text-heading hover:bg-[#FFF1DF]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePost(post.id)}
                        aria-label="Delete post"
                        className="p-2 rounded-full bg-red-50 text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 4. SAVED POSTS */}
          {section === "saved" && (
            <div className="space-y-3">
              {savedPosts.length === 0 ? (
                <p className="text-sm text-[#7A5E4B] text-center py-8">
                  {lang === "my"
                    ? "သိမ်းဆည်းထားသော ပို့စ်မရှိသေးပါ။"
                    : "No saved Community posts yet. Tap the bookmark icon on any post to save it here."}
                </p>
              ) : (
                savedPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-2xl bg-white p-4 border border-[#EEDBC6] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <span className="text-[11px] font-semibold text-[#7A5E4B]">
                        {post.creator} · {post.tag}
                      </span>
                      <h4 className="font-serif text-base font-semibold text-heading truncate">
                        {lang === "my" ? post.titleMy : post.title}
                      </h4>
                      {post.caption && (
                        <p className="text-xs text-[#5C4435] line-clamp-2">
                          {post.caption}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSavePost(post.id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#FFF1DF] text-brand-link shrink-0"
                    >
                      {lang === "my" ? "ဖယ်ရှား" : "Unsave"}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 5. MY APPLICATIONS */}
          {section === "applications" && (
            <div className="space-y-3">
              {applications.length === 0 ? (
                <p className="text-sm text-[#7A5E4B] text-center py-8">
                  {lang === "my"
                    ? "လျှောက်ထားသော အလုပ်မရှိသေးပါ။"
                    : "No portfolio applications submitted yet."}
                </p>
              ) : (
                applications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl bg-white p-4 border border-[#EEDBC6] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm text-heading">
                          {app.jobTitle}
                        </p>
                        {app.isSimulated && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                            Demo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C4435]">
                        {app.employer} · {app.submittedAt}
                        {app.isSimulated
                          ? " · Simulated — no real employer contacted"
                          : ""}
                      </p>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 tabular shrink-0">
                      {app.coveragePercent}% coverage
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
