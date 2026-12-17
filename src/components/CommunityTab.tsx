"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Bookmark,
  CakeSlice,
  Camera,
  Flower2,
  Heart,
  HeartHandshake,
  Palette,
  Pencil,
  Plus,
  Scissors,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CommunityCreation, Language, ReactionType } from "@/lib/types";

interface CommunityTabProps {
  lang: Language;
  currentUserId: string;
  currentAuthorName: string;
  creations: CommunityCreation[];
  userReactions: Record<string, ReactionType[]>;
  savedPostIds: string[];
  onCreatePost: () => void;
  onEditPost: (post: CommunityCreation) => void;
  onDeletePost: (postId: string) => void;
  onToggleReaction: (postId: string, type: ReactionType) => void;
  onToggleSavePost: (postId: string) => void;
  onOpenProfileSettings: (
    section?: "settings" | "passport" | "posts" | "saved" | "applications"
  ) => void;
}

const COMMUNITY_CATEGORIES = [
  { id: "all", en: "All", my: "အားလုံး" },
  { id: "Skill Win", en: "Skill Wins", my: "အောင်မြင်မှု" },
  { id: "Online Shop", en: "Online Shop", my: "အွန်လိုင်းဆိုင်" },
  { id: "Baking", en: "Baking", my: "မုန့်ဖုတ်" },
  { id: "Crafts", en: "Crafts", my: "လက်မှု" },
  { id: "Advice", en: "Advice", my: "အကြံဉာဏ်" },
  { id: "Art", en: "Art", my: "အနုပညာ" },
];

function getCategoryIcon(tag: string) {
  const t = tag.toLowerCase();
  if (t.includes("win")) return Award;
  if (t.includes("bak")) return CakeSlice;
  if (t.includes("craft")) return Scissors;
  if (t.includes("photo")) return Camera;
  if (t.includes("art")) return Palette;
  if (t.includes("advice")) return HeartHandshake;
  return ShoppingBag;
}

export function CommunityTab({
  lang,
  currentUserId,
  currentAuthorName,
  creations,
  userReactions,
  savedPostIds,
  onCreatePost,
  onEditPost,
  onDeletePost,
  onToggleReaction,
  onToggleSavePost,
  onOpenProfileSettings,
}: CommunityTabProps) {
  const [feedScope, setFeedScope] = useState<"all" | "mine" | "saved">("all");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isOwnedByCurrentUser = (item: CommunityCreation) => {
    if (item.userId && item.userId === currentUserId) return true;
    if (!item.userId && item.creator === currentAuthorName) return true;
    return false;
  };

  const myPostsCount = useMemo(
    () => creations.filter(isOwnedByCurrentUser).length,
    [creations, currentUserId, currentAuthorName]
  );

  const filteredPosts = useMemo(() => {
    return creations.filter((item) => {
      if (feedScope === "mine" && !isOwnedByCurrentUser(item)) return false;
      if (feedScope === "saved" && !savedPostIds.includes(item.id)) return false;
      if (
        activeCategory !== "all" &&
        !item.tag.toLowerCase().includes(activeCategory.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.creator.toLowerCase().includes(q) ||
          (item.caption || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    creations,
    feedScope,
    activeCategory,
    searchQuery,
    savedPostIds,
    currentUserId,
    currentAuthorName,
  ]);

  const initials = currentAuthorName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("") || "YN";

  return (
    <div className="space-y-6 animate-view-enter">
      {/* Header + Linked Profile Settings Card */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em]">
            {lang === "my" ? "အမျိုးသမီး Community" : "Women's Community"}
          </h1>
          <p className="text-sm text-[#6B5446] mt-1">
            {lang === "my"
              ? "သင့်လက်ရာများ၊ Skill အောင်မြင်မှုများကို မျှဝေပါ၊ တုံ့ပြန်အားပေးပါ၊ သိမ်းဆည်းပါ။"
              : "Share your skill wins, creations, and advice — edit or manage your posts, react, and save favorites."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Direct Link to Profile Settings */}
          <button
            type="button"
            onClick={() => onOpenProfileSettings("settings")}
            className="px-4 py-2.5 rounded-full bg-white border border-[#EFE2D2] hover:bg-[#FFF8EE] text-xs font-semibold text-heading inline-flex items-center gap-2 transition btn-tactile"
          >
            <span className="w-6 h-6 rounded-full bg-[#FFE3BA] text-heading text-[10px] font-bold flex items-center justify-center">
              {initials}
            </span>
            <span className="max-w-[120px] truncate">{currentAuthorName}</span>
            <Settings className="w-3.5 h-3.5 text-[#C84B0E]" />
          </button>

          <button
            type="button"
            onClick={onCreatePost}
            className="px-5 py-2.5 rounded-full bg-action text-white text-xs sm:text-sm font-semibold shadow-warm inline-flex items-center gap-1.5 hover:opacity-95 btn-tactile"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === "my" ? "ပို့စ်အသစ်တင်ရန်" : "New Post"}</span>
          </button>
        </div>
      </div>

      {/* Feed Scope Tabs + Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-2xl bg-[#FFEBD6] border border-[#F0D6BC] self-start">
          {(
            [
              { id: "all", en: `All Posts (${creations.length})`, my: `အားလုံး (${creations.length})` },
              { id: "mine", en: `My Posts (${myPostsCount})`, my: `ကျွန်မပို့စ် (${myPostsCount})` },
              { id: "saved", en: `Saved (${savedPostIds.length})`, my: `သိမ်းထား (${savedPostIds.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFeedScope(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                feedScope === tab.id
                  ? "bg-white text-heading shadow-sm"
                  : "text-[#8A4A1C] hover:text-heading"
              }`}
            >
              {lang === "my" ? tab.my : tab.en}
            </button>
          ))}
        </div>

        <div className="sm:w-72 flex items-center gap-2 rounded-full bg-white border border-[#EFE2D2] px-4 py-2 focus-within:border-[#E65A0B] transition">
          <Search className="w-4 h-4 text-[#8A6D5A] shrink-0" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === "my" ? "ပို့စ် သို့မဟုတ် အမည်ရှာရန်..." : "Search posts or makers..."
            }
            className="w-full text-xs text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
        {COMMUNITY_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition btn-tactile ${
                active
                  ? "bg-[#123955] text-white border-[#123955]"
                  : "bg-white border-[#EFE2D2] text-[#5C4435] hover:bg-[#FFF1DF]"
              }`}
            >
              {lang === "my" ? cat.my : cat.en}
            </button>
          );
        })}
      </div>

      {/* Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#EFE2D2] p-10 text-center space-y-3">
          <p className="font-serif text-xl font-semibold text-heading">
            {feedScope === "mine"
              ? lang === "my"
                ? "သင်တင်ထားသော ပို့စ်မရှိသေးပါ"
                : "You haven't posted yet"
              : feedScope === "saved"
              ? lang === "my"
                ? "သိမ်းဆည်းထားသော ပို့စ်မရှိသေးပါ"
                : "No saved posts yet"
              : lang === "my"
              ? "ပို့စ်မတွေ့ရှိပါ"
              : "No matching community posts"}
          </p>
          <p className="text-xs text-[#6B5446]">
            {feedScope === "saved"
              ? "Tap the bookmark icon on any post to save it to your profile."
              : "Share your first Skill Win, handmade product, or tip with the community!"}
          </p>
          {feedScope !== "saved" && (
            <button
              type="button"
              onClick={onCreatePost}
              className="px-5 py-2.5 rounded-full bg-action text-white text-xs font-semibold shadow-warm btn-tactile"
            >
              {lang === "my" ? "ပို့စ်အသစ်တင်ရန်" : "Create First Post"}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPosts.map((item) => {
            const Icon = getCategoryIcon(item.tag);
            const isOwner = isOwnedByCurrentUser(item);
            const saved = savedPostIds.includes(item.id);
            const myReacts = userReactions[item.id] ?? [];
            const baseReactions = item.reactions ?? {
              heart: 1,
              bloom: 0,
              spark: 0,
            };

            return (
              <article
                key={item.id}
                className="rounded-3xl bg-white border border-[#EFE2D2] shadow-card overflow-hidden flex flex-col justify-between card-lift"
              >
                <div>
                  {/* Warm Editorial Header Strip */}
                  <div className="h-32 bg-gradient-to-br from-[#FFF3D4] via-[#FFE6CC] to-[#FDEBD8] px-4 py-3 flex flex-col justify-between relative">
                    <div className="flex items-center justify-between gap-2 z-10">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/95 text-heading border border-[#F0D6BC]">
                        {item.tag}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {isOwner && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditPost(item)}
                              aria-label="Edit post"
                              title="Edit post"
                              className="w-8 h-8 rounded-full bg-white/95 text-heading hover:bg-[#123955] hover:text-white flex items-center justify-center transition btn-tactile"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteId(
                                  confirmDeleteId === item.id ? null : item.id
                                )
                              }
                              aria-label="Delete post"
                              title="Delete post"
                              className="w-8 h-8 rounded-full bg-white/95 text-red-700 hover:bg-red-600 hover:text-white flex items-center justify-center transition btn-tactile"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleSavePost(item.id)}
                          aria-label="Save post"
                          title={saved ? "Unsave post" : "Save to profile"}
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition btn-tactile ${
                            saved
                              ? "bg-[#E65A0B] text-white shadow-sm"
                              : "bg-white/95 text-[#7A5E4B] hover:text-[#E65A0B]"
                          }`}
                        >
                          <Bookmark
                            className={`w-4 h-4 ${saved ? "fill-current" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-end justify-between z-10">
                      <div className="w-12 h-12 rounded-2xl bg-white/95 border border-[#F0D6BC] flex items-center justify-center text-[#C84B0E] shadow-sm">
                        <Icon className="w-6 h-6 stroke-[1.7]" />
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/95 text-brand-link tabular">
                        {item.price}
                      </span>
                    </div>
                  </div>

                  {/* Inline Delete Confirmation */}
                  {confirmDeleteId === item.id && (
                    <div className="px-4 py-2.5 bg-red-50 border-b border-red-200 flex items-center justify-between gap-2 text-xs">
                      <span className="text-red-900 font-medium">
                        {lang === "my" ? "ဤပို့စ်ကို ဖျက်မလား?" : "Delete this post?"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded-full bg-white text-[#5C4435] border border-red-200 font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePost(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 rounded-full bg-red-600 text-white font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Post Content */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#7A5E4B]">
                      <button
                        type="button"
                        onClick={() =>
                          isOwner && onOpenProfileSettings("settings")
                        }
                        className={`font-semibold truncate ${
                          isOwner
                            ? "text-brand-link hover:underline"
                            : "text-[#6B5446] cursor-default"
                        }`}
                      >
                        {item.creator}
                        {isOwner ? " (You)" : ""}
                      </button>
                      <span className="shrink-0">{item.createdAt || "Recently"}</span>
                    </div>

                    <h3 className="font-serif text-lg font-semibold text-heading leading-snug">
                      {lang === "my" ? item.titleMy : item.title}
                    </h3>

                    {item.caption && (
                      <p className="text-xs text-[#5C4435] leading-relaxed line-clamp-3">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>

                {/* Multi-Reaction Bar (Heart, Bloom, Spark) */}
                <div className="px-5 py-3.5 border-t border-[#F2E4D4] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: "heart", icon: Heart, label: "Support" },
                        { id: "bloom", icon: Flower2, label: "Bloom" },
                        { id: "spark", icon: Sparkles, label: "Inspire" },
                      ] as const
                    ).map((r) => {
                      const RIcon = r.icon;
                      const active = myReacts.includes(r.id);
                      const count =
                        (baseReactions[r.id] ?? 0) + (active ? 1 : 0);
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => onToggleReaction(item.id, r.id)}
                          aria-label={r.label}
                          title={r.label}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition btn-tactile tabular ${
                            active
                              ? "bg-[#FFEBD6] border-[#E68A4C] text-[#C84B0E]"
                              : "bg-[#FFFDF9] border-[#EFE2D2] text-[#6B5446] hover:bg-[#FFF8EE]"
                          }`}
                        >
                          <RIcon
                            className={`w-3.5 h-3.5 ${
                              active && r.id === "heart" ? "fill-current" : ""
                            }`}
                          />
                          <span>{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProfileSettings("saved")}
                    className="text-[11px] font-semibold text-[#7A5E4B] hover:text-brand-link transition"
                  >
                    {saved ? (lang === "my" ? "သိမ်းပြီး" : "Saved") : ""}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
