"use client";

import React, { useState } from "react";
import {
  Award,
  CakeSlice,
  Camera,
  HeartHandshake,
  Palette,
  Scissors,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { useDialogA11y } from "@/lib/useDialogA11y";
import { CommunityCreation, Language } from "@/lib/types";

interface PostCreationModalProps {
  lang: Language;
  authorId: string;
  authorName: string;
  isSupabaseAuth: boolean;
  editingPost?: CommunityCreation | null;
  onClose: () => void;
  onSaved: (item: CommunityCreation, isEdit: boolean) => void;
}

const CATEGORIES = [
  { id: "Skill Win", icon: Award, emoji: "🌸" },
  { id: "Online Shop", icon: ShoppingBag, emoji: "🛍️" },
  { id: "Baking", icon: CakeSlice, emoji: "🧁" },
  { id: "Crafts", icon: Scissors, emoji: "🧶" },
  { id: "Advice", icon: HeartHandshake, emoji: "💛" },
  { id: "Photo", icon: Camera, emoji: "📷" },
  { id: "Art", icon: Palette, emoji: "🎨" },
];

export function PostCreationModal({
  lang,
  authorId,
  authorName,
  isSupabaseAuth,
  editingPost,
  onClose,
  onSaved,
}: PostCreationModalProps) {
  useDialogA11y(onClose);
  const isEdit = Boolean(editingPost);
  const [title, setTitle] = useState(editingPost?.title ?? "");
  const [tag, setTag] = useState(editingPost?.tag ?? "Skill Win");
  const [price, setPrice] = useState(editingPost?.price ?? "");
  const [caption, setCaption] = useState(editingPost?.caption ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCat = CATEGORIES.find((c) => c.id === tag) ?? CATEGORIES[0];

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(lang === "my" ? "ခေါင်းစဉ်ထည့်ပါ။" : "Add a post title.");
      return;
    }

    setLoading(true);
    setError(null);

    const id =
      editingPost?.id ??
      (typeof crypto !== "undefined" && "randomUUID" in crypto
        ? `cr-${crypto.randomUUID()}`
        : `cr-${Date.now()}`);
    const savedItem: CommunityCreation = {
      id,
      userId: editingPost?.userId ?? authorId,
      title: title.trim(),
      titleMy: title.trim(),
      creator: authorName,
      price: price.trim() || (tag === "Skill Win" ? "Skill Win" : "Community"),
      tag,
      caption: caption.trim(),
      emoji: selectedCat.emoji,
      createdAt: editingPost?.createdAt ?? "Just now",
      reactions: editingPost?.reactions ?? { heart: 1, bloom: 0, spark: 0 },
      isFromSupabase: editingPost?.isFromSupabase ?? false,
    };

    try {
      const supabase = getSupabaseClient();
      if (supabase && isSupabaseAuth) {
        if (isEdit) {
          const { error: updateErr } = await supabase
            .from("creations")
            .update({
              title: savedItem.title,
              title_my: savedItem.titleMy,
              category: tag,
              price_or_tag: savedItem.price,
              caption: savedItem.caption,
              emoji: selectedCat.emoji,
              creator_name: authorName,
            })
            .eq("id", id);
          if (updateErr) throw new Error(updateErr.message);
        } else {
          const { error: insertErr } = await supabase.from("creations").insert({
            id,
            user_id: authorId,
            creator_name: authorName,
            title: savedItem.title,
            title_my: savedItem.titleMy,
            category: tag,
            price_or_tag: savedItem.price,
            caption: savedItem.caption,
            emoji: selectedCat.emoji,
          });
          if (insertErr) throw new Error(insertErr.message);
        }
        savedItem.isFromSupabase = true;
      }

      onSaved(savedItem, isEdit);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save post.");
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
        aria-labelledby="post-creation-title"
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#EEDBC6] p-6 space-y-5 animate-view-enter"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="post-creation-title"
              className="font-serif text-xl font-semibold text-heading"
            >
              {isEdit
                ? lang === "my"
                  ? "ပို့စ်ပြင်ဆင်ရန်"
                  : "Edit Community Post"
                : lang === "my"
                ? "Community ပို့စ်တင်ရန်"
                : "New Community Post"}
            </h2>
            <p className="text-xs text-[#5C4435]">
              {lang === "my" ? "တင်သူ" : "Posting as"} · {authorName}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading hover:bg-[#FFE4C4] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handlePublish} className="space-y-3.5">
          {/* Category visual pills */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = tag === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTag(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    active
                      ? "bg-[#123955] text-white border-[#123955]"
                      : "bg-white text-[#5C4435] border-[#EEDBC6] hover:bg-[#FFF8EE]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.id}</span>
                </button>
              );
            })}
          </div>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              lang === "my"
                ? "ပို့စ်ခေါင်းစဉ် (ဥပမာ - ပထမဆုံးအော်ဒါရရှိပြီ)"
                : "Post title (e.g. Finished my first Caption check!)"
            }
            className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
          />

          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={
              lang === "my"
                ? "ဈေးနှုန်း သို့မဟုတ် Tag (ဥပမာ - 8,500 MMK / 92/100)"
                : "Price or badge tag (optional, e.g. 8,500 MMK or 92/100)"
            }
            className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
          />

          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={
              lang === "my"
                ? "သင့်အတွေ့အကြုံ၊ လက်ရာ သို့မဟုတ် အားပေးစကား မျှဝေပါ..."
                : "Share your progress, product details, or encouragement for other women..."
            }
            className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E] resize-none"
          />

          {error && (
            <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-action text-white text-sm font-semibold shadow-warm btn-tactile flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {loading
                ? "..."
                : isEdit
                ? lang === "my"
                  ? "ပြင်ဆင်မှု သိမ်းရန်"
                  : "Save Changes"
                : lang === "my"
                ? "Community တွင် တင်ရန်"
                : "Publish to Community"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
