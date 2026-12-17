"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  Bookmark,
  CakeSlice,
  Camera,
  Heart,
  HeartHandshake,
  Mail,
  MessageCircle,
  Palette,
  Pencil,
  Plus,
  Scissors,
  Search,
  Send,
  Settings,
  ShoppingBag,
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
  onAddComment: (postId: string, text: string) => void;
  onSendMessage: (creatorName: string) => void;
  onOpenProfileSettings: (
    section?: "settings" | "passport" | "posts" | "saved" | "applications"
  ) => void;
}

const COMMUNITY_CATEGORIES = [
  { id: "all", en: "All", my: "အားလုံး" },
  { id: "Advice", en: "Ask Advice", my: "အကြံဉာဏ်တောင်း" },
  { id: "Recommend", en: "Recommendations", my: "အကြံပြုချက်" },
  { id: "Skill Win", en: "Skill Wins", my: "အောင်မြင်မှု" },
  { id: "Baking", en: "Baking", my: "မုန့်ဖုတ်" },
  { id: "Crafts", en: "Crafts", my: "လက်မှု" },
  { id: "Online Shop", en: "Online Shop", my: "အွန်လိုင်းဆိုင်" },
  { id: "Art", en: "Art", my: "အနုပညာ" },
  { id: "Plants", en: "Plants", my: "အပင်" },
  { id: "Photo", en: "Photo", my: "ဓာတ်ပုံ" },
];

function getLocalizedTag(tag: string, lang: Language): string {
  if (lang !== "my") return tag;
  const match = COMMUNITY_CATEGORIES.find(
    (c) => c.id.toLowerCase() === tag.toLowerCase()
  );
  return match ? match.my : tag;
}

function getCategoryIcon(tag: string) {
  const t = tag.toLowerCase();
  if (t.includes("win")) return Award;
  if (t.includes("bak")) return CakeSlice;
  if (t.includes("craft")) return Scissors;
  if (t.includes("photo")) return Camera;
  if (t.includes("art")) return Palette;
  if (t.includes("advice") || t.includes("recommend")) return HeartHandshake;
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
  onAddComment,
  onSendMessage,
  onOpenProfileSettings,
}: CommunityTabProps) {
  const [feedScope, setFeedScope] = useState<"all" | "mine" | "saved">("all");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Dedicated page sub-views instead of inline dropdowns or popups
  const [activeSubView, setActiveSubView] = useState<
    | { type: "feed" }
    | { type: "comments"; postId: string }
    | { type: "message"; postId: string }
  >({ type: "feed" });
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>(
    {}
  );
  const [messageDraft, setMessageDraft] = useState("");
  const [sentMessages, setSentMessages] = useState<
    Record<string, Array<{ id: string; text: string; time: string }>>
  >({});

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const openCommentsPage = (postId: string) => {
    setActiveSubView({ type: "comments", postId });
    scrollToTop();
  };

  const openMessagePage = (postId: string) => {
    setMessageDraft("");
    setActiveSubView({ type: "message", postId });
    scrollToTop();
  };

  const backToFeed = () => {
    setActiveSubView({ type: "feed" });
    scrollToTop();
  };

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
      if (feedScope === "saved" && !savedPostIds.includes(item.id))
        return false;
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
          item.titleMy.toLowerCase().includes(q) ||
          item.creator.toLowerCase().includes(q) ||
          (item.creatorMy || "").toLowerCase().includes(q) ||
          (item.caption || "").toLowerCase().includes(q) ||
          (item.captionMy || "").toLowerCase().includes(q)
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

  const initials =
    currentAuthorName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("") || "YN";

  const handleCommentSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = (commentDrafts[postId] || "").trim();
    if (!text) return;
    onAddComment(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
  };

  const handleSendDirectMessage = (
    e: React.FormEvent,
    target: CommunityCreation
  ) => {
    e.preventDefault();
    if (!messageDraft.trim()) return;
    const creatorLabel =
      lang === "my" ? target.creatorMy || target.creator : target.creator;
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setSentMessages((prev) => ({
      ...prev,
      [target.id]: [
        ...(prev[target.id] ?? []),
        { id: `msg-${Date.now()}`, text: messageDraft.trim(), time },
      ],
    }));
    setMessageDraft("");
    onSendMessage(creatorLabel);
  };

  const quickMessagePresets =
    lang === "my"
      ? [
          "ဒါလေး မှာယူလို့ရသေးလားရှင့်?",
          "လက်ရာလေး အရမ်းသဘောကျပါတယ်! ဂုဏ်ယူပါတယ်ရှင့်။",
          "ရန်ကုန်ပို့ဆောင်ခ ဘယ်လောက်လဲရှင့်?",
        ]
      : [
          "Hi! Is this still available to order?",
          "Love your work — congratulations on your progress!",
          "How much is delivery within Yangon?",
        ];

  // ==================== DEDICATED POST DETAIL & COMMENTS PAGE ====================
  if (activeSubView.type === "comments") {
    const post = creations.find((c) => c.id === activeSubView.postId);
    if (!post) {
      return (
        <div className="space-y-4 animate-view-enter">
          <button
            type="button"
            onClick={backToFeed}
            className="text-xs font-semibold text-brand-link inline-flex items-center gap-1.5 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {lang === "my" ? "Community သို့ ပြန်သွားရန်" : "Back to Community"}
            </span>
          </button>
          <div className="rounded-3xl bg-white border border-[#EFE2D2] p-10 text-center">
            <p className="font-serif text-xl font-semibold text-heading">
              {lang === "my" ? "ပို့စ်မတွေ့ရှိပါ" : "Post not found"}
            </p>
          </div>
        </div>
      );
    }

    const Icon = getCategoryIcon(post.tag);
    const isOwner = isOwnedByCurrentUser(post);
    const saved = savedPostIds.includes(post.id);
    const myReacts = userReactions[post.id] ?? [];
    const liked = myReacts.includes("heart");
    const likeCount = (post.reactions?.heart ?? 1) + (liked ? 1 : 0);
    const comments = post.comments ?? [];
    const displayCaption =
      lang === "my" ? post.captionMy || post.caption : post.caption;
    const displayCreator =
      lang === "my" ? post.creatorMy || post.creator : post.creator;
    const displayPrice =
      lang === "my" ? post.priceMy || post.price : post.price;
    const displayTime =
      lang === "my"
        ? post.createdAtMy || post.createdAt || "မကြာသေးမီ"
        : post.createdAt || "Recently";

    return (
      <div className="space-y-6 animate-view-enter">
        <div className="flex items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={backToFeed}
              className="text-xs font-semibold text-brand-link inline-flex items-center gap-1.5 hover:underline mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {lang === "my"
                  ? "Community သို့ ပြန်သွားရန်"
                  : "Back to Community"}
              </span>
            </button>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading tracking-[-0.02em]">
              {lang === "my" ? post.titleMy : post.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B5446] mt-1">
              {displayCreator}
              {isOwner ? (lang === "my" ? " (သင်)" : " (You)") : ""} ·{" "}
              {displayTime}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Full Post Card */}
          <article className="lg:col-span-6 rounded-3xl bg-white border border-[#EFE2D2] shadow-card overflow-hidden">
            <div
              className={`${
                post.imageUrl ? "h-64 sm:h-72" : "h-40"
              } bg-gradient-to-br from-[#FFF3D4] via-[#FFE6CC] to-[#FDEBD8] px-5 py-4 flex flex-col justify-between relative overflow-hidden`}
            >
              {post.imageUrl && (
                <>
                  <img
                    src={post.imageUrl}
                    alt={lang === "my" ? post.titleMy : post.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35" />
                </>
              )}

              <div className="flex items-center justify-between gap-2 z-10">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/95 text-heading border border-[#F0D6BC]">
                  {getLocalizedTag(post.tag, lang)}
                </span>
                <div className="flex items-center gap-1.5">
                  {isOwner && (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditPost(post)}
                        aria-label="Edit post"
                        className="w-8 h-8 rounded-full bg-white/95 text-heading hover:bg-[#123955] hover:text-white flex items-center justify-center transition btn-tactile"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePost(post.id);
                          backToFeed();
                        }}
                        aria-label="Delete post"
                        className="w-8 h-8 rounded-full bg-white/95 text-red-700 hover:bg-red-600 hover:text-white flex items-center justify-center transition btn-tactile"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleSavePost(post.id)}
                    aria-label="Save post"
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
                {!post.imageUrl ? (
                  <div className="w-12 h-12 rounded-2xl bg-white/95 border border-[#F0D6BC] flex items-center justify-center text-[#C84B0E] shadow-sm">
                    <Icon className="w-6 h-6 stroke-[1.7]" />
                  </div>
                ) : (
                  <div />
                )}
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/95 text-brand-link tabular shadow-sm">
                  {displayPrice}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {displayCaption && (
                <p className="text-sm text-[#5C4435] leading-relaxed">
                  {displayCaption}
                </p>
              )}

              <div className="pt-3 border-t border-[#F2E4D4] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleReaction(post.id, "heart")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition btn-tactile tabular ${
                    liked
                      ? "bg-[#FFEBD6] border-[#E68A4C] text-[#C84B0E]"
                      : "bg-[#FFFDF9] border-[#EFE2D2] text-[#6B5446] hover:bg-[#FFF8EE]"
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${liked ? "fill-current" : ""}`}
                  />
                  <span>
                    {likeCount} {lang === "my" ? "ကြိုက်နှစ်သက်" : "Likes"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openMessagePage(post.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#FFF4E6] border border-[#F0D6BC] text-[#B84309] hover:bg-[#FFEBD6] transition btn-tactile"
                >
                  <Mail className="w-4 h-4" />
                  <span>
                    {lang === "my"
                      ? `${displayCreator} ထံ မက်ဆေ့ချ်ပို့ရန်`
                      : `Message ${displayCreator}`}
                  </span>
                </button>
              </div>
            </div>
          </article>

          {/* Right: Full Comments Discussion Panel */}
          <section className="lg:col-span-6 rounded-3xl bg-white border border-[#EFE2D2] shadow-card p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#F2E4D4] pb-3">
              <h2 className="font-serif text-xl font-semibold text-heading inline-flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#C84B0E]" />
                <span>
                  {lang === "my" ? "မှတ်ချက်များ" : "Comments"} (
                  {comments.length})
                </span>
              </h2>
            </div>

            {comments.length === 0 ? (
              <div className="rounded-2xl bg-[#FFF9F1] border border-[#EEDBC6] p-8 text-center">
                <p className="text-sm text-[#7A5E4B]">
                  {lang === "my"
                    ? "မှတ်ချက်မရှိသေးပါ — ပထမဆုံး အားပေးစကား ရေးသားလိုက်ပါ!"
                    : "No comments yet — be the first to cheer her on!"}
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {comments.map((cm) => (
                  <div
                    key={cm.id}
                    className="rounded-2xl bg-[#FFFBF5] border border-[#EFE2D2] px-4 py-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-heading">
                        {lang === "my" ? cm.authorMy || cm.author : cm.author}
                      </span>
                      <span className="text-[#8A6D5A]">
                        {lang === "my"
                          ? cm.createdAtMy || cm.createdAt
                          : cm.createdAt}
                      </span>
                    </div>
                    <p className="text-sm text-[#5C4435] leading-relaxed">
                      {lang === "my" ? cm.textMy || cm.text : cm.text}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => handleCommentSubmit(e, post.id)}
              className="pt-2 border-t border-[#F2E4D4] space-y-3"
            >
              <textarea
                rows={3}
                value={commentDrafts[post.id] ?? ""}
                onChange={(e) =>
                  setCommentDrafts((prev) => ({
                    ...prev,
                    [post.id]: e.target.value,
                  }))
                }
                placeholder={
                  lang === "my"
                    ? "အားပေးစကား သို့မဟုတ် အကြံပြုချက် မှတ်ချက်ရေးပါ..."
                    : "Write a supportive comment or advice..."
                }
                className="w-full rounded-2xl bg-[#FFFDF9] border border-[#E3CCB4] px-4 py-3 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#E65A0B] resize-none"
              />
              <button
                type="submit"
                disabled={!(commentDrafts[post.id] || "").trim()}
                className="w-full py-3 rounded-full bg-action text-white text-sm font-semibold shadow-warm btn-tactile flex items-center justify-center gap-2 disabled:opacity-45"
              >
                <Send className="w-4 h-4" />
                <span>
                  {lang === "my" ? "မှတ်ချက်ပေးပို့ရန်" : "Post Comment"}
                </span>
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

  // ==================== DEDICATED DIRECT MESSAGE PAGE ====================
  if (activeSubView.type === "message") {
    const target = creations.find((c) => c.id === activeSubView.postId);
    if (!target) {
      return (
        <div className="space-y-4 animate-view-enter">
          <button
            type="button"
            onClick={backToFeed}
            className="text-xs font-semibold text-brand-link inline-flex items-center gap-1.5 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {lang === "my" ? "Community သို့ ပြန်သွားရန်" : "Back to Community"}
            </span>
          </button>
        </div>
      );
    }

    const displayCreator =
      lang === "my" ? target.creatorMy || target.creator : target.creator;
    const displayPrice =
      lang === "my" ? target.priceMy || target.price : target.price;
    const thread = sentMessages[target.id] ?? [];

    return (
      <div className="space-y-6 animate-view-enter">
        <div>
          <button
            type="button"
            onClick={backToFeed}
            className="text-xs font-semibold text-brand-link inline-flex items-center gap-1.5 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>
              {lang === "my"
                ? "Community သို့ ပြန်သွားရန်"
                : "Back to Community"}
            </span>
          </button>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-heading tracking-[-0.02em]">
            {lang === "my" ? "မက်ဆေ့ချ်ပို့ရန်" : "Message"} · {displayCreator}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5446] mt-1">
            {lang === "my" ? target.titleMy : target.title}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Maker & Post Context Card */}
          <aside className="lg:col-span-4 rounded-3xl bg-white border border-[#EFE2D2] shadow-card overflow-hidden">
            {target.imageUrl && (
              <img
                src={target.imageUrl}
                alt={lang === "my" ? target.titleMy : target.title}
                className="w-full h-44 object-cover"
              />
            )}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FFF4E6] text-[#B84309] border border-[#F0D6BC]">
                  {getLocalizedTag(target.tag, lang)}
                </span>
                <span className="text-xs font-bold text-brand-link tabular">
                  {displayPrice}
                </span>
              </div>
              <h2 className="font-serif text-lg font-semibold text-heading">
                {lang === "my" ? target.titleMy : target.title}
              </h2>
              <p className="text-xs text-[#6B5446] leading-relaxed">
                {lang === "my"
                  ? target.captionMy || target.caption
                  : target.caption}
              </p>
              <button
                type="button"
                onClick={() => openCommentsPage(target.id)}
                className="w-full py-2.5 rounded-2xl bg-[#FFF8EE] border border-[#EFE2D2] text-xs font-semibold text-heading hover:bg-[#FFEBD6] transition btn-tactile inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#C84B0E]" />
                <span>
                  {lang === "my"
                    ? `မှတ်ချက်များကြည့်ရန် (${(target.comments ?? []).length})`
                    : `View Comments (${(target.comments ?? []).length})`}
                </span>
              </button>
            </div>
          </aside>

          {/* Right: Dedicated Message Thread & Composer */}
          <section className="lg:col-span-8 rounded-3xl bg-white border border-[#EFE2D2] shadow-card p-6 space-y-5">
            <div className="min-h-[200px] max-h-[360px] overflow-y-auto rounded-2xl bg-[#FFF8EE] border border-[#EFE2D2] p-4 space-y-3 flex flex-col justify-end">
              {thread.length === 0 ? (
                <div className="text-center py-8 space-y-1">
                  <Mail className="w-7 h-7 text-[#C84B0E] mx-auto opacity-75" />
                  <p className="text-sm font-semibold text-heading">
                    {lang === "my"
                      ? `${displayCreator} နှင့် စကားစပြောပါ`
                      : `Start a conversation with ${displayCreator}`}
                  </p>
                  <p className="text-xs text-[#7A5E4B]">
                    {lang === "my"
                      ? "အောက်ပါ အမြန်မေးခွန်းများကို နှိပ်၍ သို့မဟုတ် ကိုယ်တိုင်ရေးသား၍ ပေးပို့နိုင်ပါသည်။"
                      : "Pick a quick message below or write your own note."}
                  </p>
                </div>
              ) : (
                thread.map((m) => (
                  <div key={m.id} className="flex flex-col items-end gap-0.5">
                    <div className="rounded-2xl rounded-br-sm bg-[#123955] text-white text-sm px-4 py-2.5 max-w-[85%]">
                      {m.text}
                    </div>
                    <span className="text-[11px] text-[#8A6D5A]">{m.time}</span>
                  </div>
                ))
              )}
            </div>

            {/* 1-Click Quick Presets */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#7A5E4B]">
                {lang === "my" ? "အမြန်မေးမြန်းရန်" : "Quick message"}
              </p>
              <div className="flex flex-wrap gap-2">
                {quickMessagePresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMessageDraft(preset)}
                    className="text-left text-xs px-3.5 py-2 rounded-full bg-[#FFFDF9] border border-[#EEDBC6] text-[#5C4435] hover:bg-[#FFF4E6] transition btn-tactile"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => handleSendDirectMessage(e, target)}
              className="space-y-3"
            >
              <textarea
                rows={3}
                value={messageDraft}
                onChange={(e) => setMessageDraft(e.target.value)}
                placeholder={
                  lang === "my"
                    ? "မက်ဆေ့ချ်ရေးသားပါ..."
                    : "Write your message..."
                }
                className="w-full rounded-2xl bg-[#FFFDF9] border border-[#E3CCB4] px-4 py-3 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#E65A0B] resize-none"
              />
              <button
                type="submit"
                disabled={!messageDraft.trim()}
                className="w-full py-3 rounded-full bg-action text-white text-sm font-semibold shadow-warm btn-tactile flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>
                  {lang === "my" ? "မက်ဆေ့ချ်ပို့ရန်" : "Send Message"}
                </span>
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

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
              ? "လက်မှုလက်ရာ အရောင်းအဝယ်များအပြင် အကြံဉာဏ်တောင်းခြင်း၊ Recommend ပေးခြင်းနှင့် Skill အောင်မြင်မှုများကို မျှဝေဆွေးနွေးပါ။"
              : "Ask for advice, share trusted recommendations, celebrate skill wins, and showcase your handmade creations."}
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
              {
                id: "all",
                en: `All Posts (${creations.length})`,
                my: `အားလုံး (${creations.length})`,
              },
              {
                id: "mine",
                en: `My Posts (${myPostsCount})`,
                my: `ကျွန်မပို့စ် (${myPostsCount})`,
              },
              {
                id: "saved",
                en: `Saved (${savedPostIds.length})`,
                my: `သိမ်းထား (${savedPostIds.length})`,
              },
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
              lang === "my"
                ? "ပို့စ် သို့မဟုတ် အမည်ရှာရန်..."
                : "Search posts or makers..."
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
              ? lang === "my"
                ? "ပို့စ်တစ်ခုချင်းစီပေါ်ရှိ သိမ်းဆည်းရန် ခလုတ်ကိုနှိပ်ပြီး သိမ်းထားနိုင်ပါသည်။"
                : "Tap the bookmark icon on any post to save it to your profile."
              : lang === "my"
              ? "သင့်ပထမဆုံး Skill အောင်မြင်မှု သို့မဟုတ် လက်မှုလက်ရာကို မျှဝေလိုက်ပါ!"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
          {filteredPosts.map((item) => {
            const Icon = getCategoryIcon(item.tag);
            const isOwner = isOwnedByCurrentUser(item);
            const saved = savedPostIds.includes(item.id);
            const myReacts = userReactions[item.id] ?? [];
            const liked = myReacts.includes("heart");
            const likeCount =
              (item.reactions?.heart ?? 1) + (liked ? 1 : 0);
            const comments = item.comments ?? [];
            const displayCaption =
              lang === "my" ? item.captionMy || item.caption : item.caption;
            const displayCreator =
              lang === "my" ? item.creatorMy || item.creator : item.creator;
            const displayPrice =
              lang === "my" ? item.priceMy || item.price : item.price;
            const displayTime =
              lang === "my"
                ? item.createdAtMy || item.createdAt || "မကြာသေးမီ"
                : item.createdAt || "Recently";

            return (
              <article
                key={item.id}
                className="rounded-3xl bg-white border border-[#EFE2D2] shadow-card overflow-hidden flex flex-col justify-between card-lift"
              >
                <div>
                  {/* Photo Banner OR Warm Editorial Header Strip */}
                  <div
                    className={`${
                      item.imageUrl ? "h-48" : "h-32"
                    } bg-gradient-to-br from-[#FFF3D4] via-[#FFE6CC] to-[#FDEBD8] px-4 py-3 flex flex-col justify-between relative overflow-hidden`}
                  >
                    {item.imageUrl && (
                      <>
                        <img
                          src={item.imageUrl}
                          alt={lang === "my" ? item.titleMy : item.title}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35" />
                      </>
                    )}

                    <div className="flex items-center justify-between gap-2 z-10">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/95 text-heading border border-[#F0D6BC]">
                        {getLocalizedTag(item.tag, lang)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {isOwner && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditPost(item)}
                              aria-label="Edit post"
                              title={lang === "my" ? "ပြင်ဆင်ရန်" : "Edit post"}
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
                              title={lang === "my" ? "ဖျက်ရန်" : "Delete post"}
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
                          title={
                            saved
                              ? lang === "my"
                                ? "သိမ်းထားမှု ဖယ်ရှားရန်"
                                : "Unsave post"
                              : lang === "my"
                              ? "ပရိုဖိုင်တွင် သိမ်းရန်"
                              : "Save to profile"
                          }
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
                      {!item.imageUrl ? (
                        <div className="w-12 h-12 rounded-2xl bg-white/95 border border-[#F0D6BC] flex items-center justify-center text-[#C84B0E] shadow-sm">
                          <Icon className="w-6 h-6 stroke-[1.7]" />
                        </div>
                      ) : (
                        <div />
                      )}
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/95 text-brand-link tabular shadow-sm">
                        {displayPrice}
                      </span>
                    </div>
                  </div>

                  {/* Inline Delete Confirmation */}
                  {confirmDeleteId === item.id && (
                    <div className="px-4 py-2.5 bg-red-50 border-b border-red-200 flex items-center justify-between gap-2 text-xs">
                      <span className="text-red-900 font-medium">
                        {lang === "my"
                          ? "ဤပို့စ်ကို ဖျက်မလား?"
                          : "Delete this post?"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded-full bg-white text-[#5C4435] border border-red-200 font-semibold"
                        >
                          {lang === "my" ? "မဖျက်တော့ပါ" : "Cancel"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePost(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 rounded-full bg-red-600 text-white font-semibold"
                        >
                          {lang === "my" ? "ဖျက်မည်" : "Delete"}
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
                        {displayCreator}
                        {isOwner ? (lang === "my" ? " (သင်)" : " (You)") : ""}
                      </button>
                      <span className="shrink-0">{displayTime}</span>
                    </div>

                    <h3 className="font-serif text-lg font-semibold text-heading leading-snug">
                      {lang === "my" ? item.titleMy : item.title}
                    </h3>

                    {displayCaption && (
                      <p className="text-xs text-[#5C4435] leading-relaxed">
                        {displayCaption}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Bar: Like + Comment + Message */}
                <div className="px-4 py-3 border-t border-[#F2E4D4] flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleReaction(item.id, "heart")}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition btn-tactile tabular ${
                        liked
                          ? "bg-[#FFEBD6] border-[#E68A4C] text-[#C84B0E]"
                          : "bg-[#FFFDF9] border-[#EFE2D2] text-[#6B5446] hover:bg-[#FFF8EE]"
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`}
                      />
                      <span>{likeCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openCommentsPage(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition btn-tactile tabular bg-[#FFFDF9] border-[#EFE2D2] text-[#6B5446] hover:bg-[#FFF8EE]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>
                        {lang === "my" ? "မှတ်ချက်" : "Comment"} (
                        {comments.length})
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openMessagePage(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FFF4E6] border border-[#F0D6BC] text-[#B84309] hover:bg-[#FFEBD6] transition btn-tactile"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{lang === "my" ? "မက်ဆေ့ချ်" : "Message"}</span>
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
