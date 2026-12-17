"use client";

import React, { useState } from "react";
import {
  CakeSlice,
  Camera,
  Palette,
  Scissors,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { CommunityCreation, Language } from "@/lib/types";

interface PostCreationModalProps {
  lang: Language;
  user: { id: string; email: string; displayName: string };
  onClose: () => void;
  onCreated: (item: CommunityCreation) => void;
}

const CATEGORIES = [
  { id: "Baking", icon: CakeSlice, emoji: "🧁" },
  { id: "Online Shop", icon: ShoppingBag, emoji: "🛍️" },
  { id: "Crafts", icon: Scissors, emoji: "🧶" },
  { id: "Photo", icon: Camera, emoji: "📷" },
  { id: "Art", icon: Palette, emoji: "🎨" },
];

export function PostCreationModal({
  lang,
  user,
  onClose,
  onCreated,
}: PostCreationModalProps) {
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("Baking");
  const [price, setPrice] = useState("");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCat = CATEGORIES.find((c) => c.id === tag) ?? CATEGORIES[0];

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(lang === "my" ? "ခေါင်းစဉ်ထည့်ပါ။" : "Add a title.");
      return;
    }

    setLoading(true);
    setError(null);

    const id = `cr-${Date.now()}`;
    const newCreation: CommunityCreation = {
      id,
      userId: user.id,
      title: title.trim(),
      titleMy: title.trim(),
      creator: user.displayName,
      price: price.trim() || "Showcase",
      tag,
      caption: caption.trim(),
      emoji: selectedCat.emoji,
      isFromSupabase: false,
    };

    try {
      const supabase = getSupabaseClient();
      if (supabase && !user.id.startsWith("user-")) {
        const { error: insertErr } = await supabase.from("creations").insert({
          id,
          user_id: user.id,
          creator_name: user.displayName,
          title: newCreation.title,
          title_my: newCreation.titleMy,
          category: tag,
          price_or_tag: newCreation.price,
          caption: newCreation.caption,
          emoji: selectedCat.emoji,
        });
        if (insertErr) throw new Error(insertErr.message);
        newCreation.isFromSupabase = true;
      }

      onCreated(newCreation);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#EEDBC6] p-6 space-y-5 animate-view-enter">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-heading">
            {lang === "my" ? "လက်ရာမျှဝေရန်" : "Share Creation"}
          </h2>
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
            placeholder={lang === "my" ? "လက်ရာအမည်" : "Title"}
            className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
          />

          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={lang === "my" ? "ဈေးနှုန်း (ဥပမာ - 8,500 MMK)" : "Price (e.g. 8,500 MMK)"}
            className="w-full rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 text-sm text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#AF400E]"
          />

          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={lang === "my" ? "အတိုချုပ်မှတ်ချက် (ရွေးချယ်)" : "Short note (optional)"}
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
                : lang === "my"
                ? "တင်ရန်"
                : "Publish"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
