"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { CommunityCreation, Language } from "@/lib/types";

interface PostCreationModalProps {
  lang: Language;
  user: { id: string; email: string; displayName: string };
  onClose: () => void;
  onCreated: (item: CommunityCreation) => void;
}

const EMOJIS = ["🧁", "🍪", "🧶", "🛍️", "📷", "🎨", "🌿", "✨"];
const TAGS = ["Baking", "Online Shop", "Crafts", "Photo", "Art"];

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
  const [emoji, setEmoji] = useState("🧁");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillSample = () => {
    setTitle("Homemade Matcha Cookie Box");
    setTag("Baking");
    setPrice("8,500 MMK");
    setCaption("Freshly baked 6-piece box made at home in Yangon.");
    setEmoji("🍪");
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please add a title for your creation.");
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
      emoji,
      isFromSupabase: false,
    };

    try {
      const supabase = getSupabaseClient();
      if (supabase && !user.id.startsWith("demo-")) {
        const { error: insertErr } = await supabase.from("creations").insert({
          id,
          user_id: user.id,
          creator_name: user.displayName,
          title: newCreation.title,
          title_my: newCreation.titleMy,
          category: tag,
          price_or_tag: newCreation.price,
          caption: newCreation.caption,
          emoji,
        });
        if (insertErr) {
          throw new Error(insertErr.message);
        }
        newCreation.isFromSupabase = true;
      }

      onCreated(newCreation);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not publish creation. Check Supabase schema."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFF8EE] shadow-2xl border border-orange-100 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-link">
              Community Creations • {user.displayName}
            </span>
            <h2 className="font-serif text-lg font-bold text-heading">
              {lang === "my" ? "သင့်လက်ရာ မျှဝေရန်" : "Share Your Creation"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-heading shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={fillSample}
          className="text-[11px] font-semibold text-brand-link underline underline-offset-2"
        >
          ✨ Fill Sample Creation
        </button>

        <form onSubmit={handlePublish} className="space-y-3">
          {/* Emoji icon picker */}
          <div className="flex gap-1.5 flex-wrap">
            {EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border transition ${
                  emoji === em
                    ? "bg-highlight border-orange-400 scale-105"
                    : "bg-white border-orange-100"
                }`}
              >
                {em}
              </button>
            ))}
          </div>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === "my" ? "လက်ရာအမည်..." : "Creation title (e.g., Vanilla Cupcake Box)"}
            className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full rounded-2xl bg-white border border-orange-200 px-3 py-2.5 text-xs font-semibold text-heading"
            >
              {TAGS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price or tag (e.g., 8,500 MMK)"
              className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
            />
          </div>

          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Short 1-line note (optional)"
            className="w-full rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5 text-sm text-heading"
          />

          {error && (
            <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-action text-white text-sm font-bold shadow-warm flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {loading
              ? "Publishing..."
              : lang === "my"
              ? "Community တွင် တင်ရန်"
              : "Publish to Community"}
          </button>
        </form>
      </div>
    </div>
  );
}
