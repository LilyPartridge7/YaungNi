"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  CakeSlice,
  Camera,
  HeartHandshake,
  ImagePlus,
  Palette,
  Scissors,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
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
  { id: "Advice", my: "အကြံဉာဏ်တောင်း", icon: HeartHandshake, emoji: "💬" },
  { id: "Recommend", my: "အကြံပြုချက်", icon: Sparkles, emoji: "🌟" },
  { id: "Skill Win", my: "အောင်မြင်မှု", icon: Award, emoji: "🌸" },
  { id: "Online Shop", my: "အွန်လိုင်းဆိုင်", icon: ShoppingBag, emoji: "🛍️" },
  { id: "Baking", my: "မုန့်ဖုတ်", icon: CakeSlice, emoji: "🧁" },
  { id: "Crafts", my: "လက်မှု", icon: Scissors, emoji: "🧶" },
  { id: "Photo", my: "ဓာတ်ပုံ", icon: Camera, emoji: "📷" },
  { id: "Art", my: "အနုပညာ", icon: Palette, emoji: "🎨" },
];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PostCreationModal({
  lang,
  authorId,
  authorName,
  isSupabaseAuth,
  editingPost,
  onClose,
  onSaved,
}: PostCreationModalProps) {
  const isEdit = Boolean(editingPost);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState(editingPost?.title ?? "");
  const [tag, setTag] = useState(editingPost?.tag ?? "Skill Win");
  const [price, setPrice] = useState(editingPost?.price ?? "");
  const [caption, setCaption] = useState(editingPost?.caption ?? "");
  const [imageUrl, setImageUrl] = useState<string | undefined>(
    editingPost?.imageUrl
  );
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCat = CATEGORIES.find((c) => c.id === tag) ?? CATEGORIES[0];

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(
        lang === "my"
          ? "ဓာတ်ပုံဖိုင် (JPG/PNG/WebP) သာ ရွေးချယ်ပါ။"
          : "Please choose an image file (JPG, PNG, or WebP)."
      );
      return;
    }
    setError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file);
      setImageUrl(compressed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : lang === "my"
          ? "ဓာတ်ပုံထည့်၍ မရပါ။"
          : "Could not load photo."
      );
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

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
      creatorMy: authorName,
      price:
        price.trim() ||
        (tag === "Advice"
          ? "Seeking Advice"
          : tag === "Recommend"
          ? "Recommendation"
          : tag === "Skill Win"
          ? "Skill Win"
          : "Community"),
      priceMy:
        price.trim() ||
        (tag === "Advice"
          ? "အကြံဉာဏ်တောင်း"
          : tag === "Recommend"
          ? "အကြံပြုချက်"
          : tag === "Skill Win"
          ? "အောင်မြင်မှု"
          : "အသိုင်းအဝိုင်း"),
      tag,
      caption: caption.trim(),
      captionMy: caption.trim(),
      imageUrl,
      emoji: selectedCat.emoji,
      createdAt: editingPost?.createdAt ?? "Just now",
      createdAtMy: editingPost?.createdAtMy ?? "ယခုလေးတင်",
      reactions: editingPost?.reactions ?? { heart: 1, bloom: 0, spark: 0 },
      comments: editingPost?.comments ?? [],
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
    <div className="max-w-2xl mx-auto space-y-6 animate-view-enter">
      <div>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-semibold text-brand-link inline-flex items-center gap-1.5 hover:underline mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>
            {lang === "my"
              ? "Community သို့ ပြန်သွားရန်"
              : "Back to Community"}
          </span>
        </button>
        <h1
          id="post-creation-title"
          className="font-serif text-3xl sm:text-4xl font-semibold text-heading tracking-[-0.02em]"
        >
          {isEdit
            ? lang === "my"
              ? "ပို့စ်ပြင်ဆင်ရန်"
              : "Edit Community Post"
            : lang === "my"
            ? "Community ပို့စ်အသစ်တင်ရန်"
            : "New Community Post"}
        </h1>
        <p className="text-sm text-[#6B5446] mt-1">
          {lang === "my" ? "တင်သူ" : "Posting as"} · {authorName}
        </p>
      </div>

      <div className="rounded-3xl bg-white border border-[#EFE2D2] shadow-card p-6 sm:p-8 space-y-5">
        <form onSubmit={handlePublish} className="space-y-4">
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
                  <span>{lang === "my" ? cat.my : cat.id}</span>
                </button>
              );
            })}
          </div>

          {/* Photo Upload Section */}
          <div className="space-y-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
              id="community-post-photo-input"
            />

            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#E3CCB4] bg-[#FFF8EE]">
                <img
                  src={imageUrl}
                  alt={lang === "my" ? "ပို့စ်ဓာတ်ပုံ နမူနာ" : "Post photo preview"}
                  className="w-full h-44 object-cover"
                />
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-full bg-white/95 text-heading text-[11px] font-semibold shadow-sm hover:bg-white transition inline-flex items-center gap-1"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#C84B0E]" />
                    <span>{lang === "my" ? "ပြောင်းရန်" : "Change"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUrl(undefined)}
                    aria-label={lang === "my" ? "ဓာတ်ပုံဖယ်ရှားရန်" : "Remove photo"}
                    className="w-7 h-7 rounded-full bg-red-600/95 text-white flex items-center justify-center shadow-sm hover:bg-red-700 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="w-full rounded-2xl border-2 border-dashed border-[#E3CCB4] hover:border-[#E65A0B] bg-[#FFF9F1] hover:bg-[#FFF4E6] px-4 py-4 flex items-center justify-center gap-3 transition text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-[#EFE2D2] flex items-center justify-center text-[#C84B0E] shrink-0">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-heading">
                    {uploadingPhoto
                      ? lang === "my"
                        ? "ဓာတ်ပုံတင်နေပါသည်..."
                        : "Loading photo..."
                      : lang === "my"
                      ? "ဓာတ်ပုံထည့်ရန် (ရွေးချယ်နိုင်)"
                      : "Add a photo (optional)"}
                  </p>
                  <p className="text-[11px] text-[#7A5E4B]">
                    {lang === "my"
                      ? "သင့်လက်ရာ သို့မဟုတ် အောင်မြင်မှု ဓာတ်ပုံကို ရွေးချယ်ပါ"
                      : "Upload a photo of your handmade item or skill win"}
                  </p>
                </div>
              </button>
            )}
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
              tag === "Advice"
                ? lang === "my"
                  ? "ခေါင်းစဉ်တို (ရွေးချယ်နိုင် — ဥပမာ - ဈေးနှုန်းမေးခွန်း)"
                  : "Topic badge (optional, e.g. Pricing Question)"
                : tag === "Recommend"
                ? lang === "my"
                  ? "Recommend တံဆိပ် (ရွေးချယ်နိုင် — ဥပမာ - ဘူးဆိုင်အကြံပြု)"
                  : "Recommendation badge (optional, e.g. Yangon Packaging)"
                : lang === "my"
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
              tag === "Advice"
                ? lang === "my"
                  ? "သိချင်သော အကြံဉာဏ် သို့မဟုတ် ကြုံတွေ့နေရသော အခက်အခဲကို ရေးမေးပါ..."
                  : "Describe what advice or feedback you'd love from the community..."
                : tag === "Recommend"
                ? lang === "my"
                  ? "အခြားအမျိုးသမီးများအတွက် အသုံးဝင်မည့် ဆိုင်၊ App သို့မဟုတ် နည်းလမ်းကို မျှဝေပါ..."
                  : "Share a trusted supplier, free tool, or tip you recommend..."
                : lang === "my"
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

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="sm:w-40 py-3 rounded-full bg-[#FFEBD6] text-[#B84309] text-sm font-semibold hover:bg-[#FFE0C2] transition btn-tactile"
            >
              {lang === "my" ? "မလုပ်တော့ပါ" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={loading || uploadingPhoto}
              className="flex-1 py-3 rounded-full bg-action text-white text-sm font-semibold shadow-warm btn-tactile flex items-center justify-center gap-1.5 disabled:opacity-60"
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
          </div>
        </form>
      </div>
    </div>
  );
}
