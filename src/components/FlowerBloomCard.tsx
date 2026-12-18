"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { RotateCcw, Sparkles } from "lucide-react";
import { Language } from "@/lib/types";

const FlowerGrowthCanvas = dynamic(
  () => import("./FlowerGrowthCanvas").then((m) => m.FlowerGrowthCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-square w-48 h-48 animate-pulse rounded-3xl bg-[#F2E4D4]" />
    ),
  }
);

const STATIC_GROWTH_IMAGES = [
  "/images/growth/01-Seed.webp",
  "/images/growth/02-Sprout.webp",
  "/images/growth/03-Leaves.webp",
  "/images/growth/04-Bud.webp",
  "/images/growth/06-Full-Bloom.webp",
];

interface StageDot {
  step: number;
  en: string;
  my: string;
}

function buildStagesForTotal(totalSteps: number): StageDot[] {
  if (totalSteps <= 3) {
    return [
      { step: 0, en: "Seed", my: "မျိုးစေ့" },
      { step: 1, en: "Sprout", my: "အညှောင့်" },
      { step: 2, en: "Bud", my: "အဖူး" },
      { step: 3, en: "Bloom", my: "ပွင့်လန်း" },
    ];
  }
  if (totalSteps === 4) {
    return [
      { step: 0, en: "Seed", my: "မျိုးစေ့" },
      { step: 1, en: "Sprout", my: "အညှောင့်" },
      { step: 2, en: "Leaves", my: "အရွက်" },
      { step: 3, en: "Bud", my: "အဖူး" },
      { step: 4, en: "Bloom", my: "ပွင့်လန်း" },
    ];
  }
  // Larger collections (e.g., All Skills) map proportionally onto 5 milestone dots
  const q1 = Math.max(1, Math.round(totalSteps * 0.25));
  const q2 = Math.max(q1 + 1, Math.round(totalSteps * 0.5));
  const q3 = Math.max(q2 + 1, Math.round(totalSteps * 0.75));
  return [
    { step: 0, en: "Seed", my: "မျိုးစေ့" },
    { step: q1, en: "Sprout", my: "အညှောင့်" },
    { step: q2, en: "Leaves", my: "အရွက်" },
    { step: q3, en: "Bud", my: "အဖူး" },
    { step: totalSteps, en: "Bloom", my: "ပွင့်လန်း" },
  ];
}

export interface FlowerBloomCardProps {
  badgeLabel: string;
  completedCount: number;
  totalSteps: number;
  lang: Language;
  isLowEndDevice: boolean;
  waterRippleKey: number;
  nextTaskTitle?: string;
  completedMessageEn?: string;
  completedMessageMy?: string;
  className?: string;
}

export function FlowerBloomCard({
  badgeLabel,
  completedCount,
  totalSteps,
  lang,
  isLowEndDevice,
  waterRippleKey,
  nextTaskTitle,
  completedMessageEn,
  completedMessageMy,
  className = "",
}: FlowerBloomCardProps) {
  const [previewStep, setPreviewStep] = useState<number | null>(null);
  const [replayKey, setReplayKey] = useState<number>(0);

  // Reset preview whenever the user completes a new lesson or switches tracks
  useEffect(() => {
    setPreviewStep(null);
  }, [completedCount, totalSteps, badgeLabel, waterRippleKey]);

  const safeTotal = Math.max(1, totalSteps);
  const clampedCompleted = Math.max(0, Math.min(completedCount, safeTotal));
  const displayedStep =
    previewStep !== null ? Math.min(previewStep, safeTotal) : clampedCompleted;

  const stages = useMemo(() => buildStagesForTotal(safeTotal), [safeTotal]);

  // Active stage label for displayedStep
  const activeStageMeta = useMemo(() => {
    let matched = stages[0];
    for (const st of stages) {
      if (displayedStep >= st.step) {
        matched = st;
      }
    }
    return matched;
  }, [stages, displayedStep]);

  // Progress bar percentage along stepper dots
  const activeDotIndex = useMemo(() => {
    let idx = 0;
    stages.forEach((st, i) => {
      if (displayedStep >= st.step) idx = i;
    });
    return idx;
  }, [stages, displayedStep]);

  const staticImgIndex = Math.min(
    STATIC_GROWTH_IMAGES.length - 1,
    Math.round((displayedStep / safeTotal) * (STATIC_GROWTH_IMAGES.length - 1))
  );

  const isFullBloom = clampedCompleted >= safeTotal;

  return (
    <section
      className={`rounded-3xl bg-white p-6 sm:p-7 border border-[#EFE2D2] shadow-card space-y-6 ${className}`}
    >
      <div className="rounded-2xl bg-[#FFF6DF] border border-[#F2E4C8] p-5 sm:p-6 relative flex flex-col items-center justify-center overflow-hidden">
        <span className="absolute top-3.5 left-3.5 max-w-[65%] truncate text-xs font-semibold px-3 py-1 rounded-full bg-[#FFEBD6] text-[#B84309]">
          {badgeLabel}
        </span>
        <button
          type="button"
          onClick={() => {
            setPreviewStep(null);
            setReplayKey((k) => k + 1);
          }}
          className="absolute top-3.5 right-3.5 px-2.5 py-1.5 rounded-full bg-white/90 hover:bg-white text-heading text-[11px] font-semibold shadow-sm inline-flex items-center gap-1 btn-tactile z-10"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === "my" ? "ပြန်ကြည့်" : "Replay"}</span>
        </button>

        {waterRippleKey > 0 && (
          <span
            key={waterRippleKey}
            className="pointer-events-none absolute inset-12 rounded-full border-2 border-[#E65A0B]/45 animate-water-ripple"
          />
        )}

        {isLowEndDevice ? (
          <img
            src={STATIC_GROWTH_IMAGES[staticImgIndex]}
            alt={`Plant at ${activeStageMeta.en}`}
            width={256}
            height={256}
            loading="lazy"
            className="w-56 h-56 sm:w-64 sm:h-64 object-contain mt-4"
          />
        ) : (
          <FlowerGrowthCanvas
            step={displayedStep}
            totalSteps={safeTotal}
            replayTrigger={replayKey}
            showHint
            className="w-full h-60 sm:h-72 mt-4"
            ariaLabel={`3D plant at ${activeStageMeta.en}`}
          />
        )}
      </div>

      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-2">
          <h2 className="font-serif text-2xl font-semibold text-heading">
            {lang === "my" ? activeStageMeta.my : `${activeStageMeta.en}!`}
          </h2>
          {isFullBloom && previewStep === null && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              <Sparkles className="w-3 h-3" />
              <span>{lang === "my" ? "အပြည့်ပွင့်ပြီး" : "Full Bloom"}</span>
            </span>
          )}
        </div>
        <p className="text-xs text-[#6B5446] leading-relaxed">
          {isFullBloom
            ? lang === "my"
              ? completedMessageMy ??
                "အပင်အပြည့်အဝ ပွင့်လန်းသွားပါပြီ! ဤသင်တန်း၏ Skill အားလုံးကို Skill Passport တွင် သိမ်းဆည်းပြီးပါပြီ။"
              : completedMessageEn ??
                "Full Bloom reached! All skills in this garden are verified in your Skill Passport."
            : nextTaskTitle
            ? lang === "my"
              ? `"${nextTaskTitle}" ကိုပြီးမြောက်အောင် လေ့ကျင့်ပြီး အပင်ကို နောက်တစ်ဆင့် ကြီးထွားစေပါ။`
              : `Complete "${nextTaskTitle}" to grow your flower to the next stage.`
            : lang === "my"
            ? `သင်ခန်းစာ ${clampedCompleted}/${safeTotal} ခု ပြီးမြောက်ပြီးပါပြီ။`
            : `${clampedCompleted} of ${safeTotal} skills completed — keep growing!`}
        </p>
      </div>

      {/* Horizontal Connected Stepper Dots */}
      <div className="relative pt-2 pb-1 px-2">
        <div className="absolute top-[17px] left-6 right-6 h-[2px] bg-[#F0DFCE]" />
        <div
          className="absolute top-[17px] left-6 h-[2px] bg-[#E65A0B] transition-all duration-500"
          style={{
            width: `${(activeDotIndex / Math.max(1, stages.length - 1)) * 88}%`,
          }}
        />
        <div className="relative flex items-center justify-between">
          {stages.map((st, idx) => {
            const reached = idx <= activeDotIndex;
            const active = idx === activeDotIndex;
            return (
              <button
                key={`${st.en}-${st.step}`}
                type="button"
                onClick={() =>
                  setPreviewStep(st.step === clampedCompleted ? null : st.step)
                }
                className="flex flex-col items-center gap-1.5 group"
              >
                <span
                  className={`w-4 h-4 rounded-full border-2 transition ${
                    reached
                      ? "bg-[#E65A0B] border-[#E65A0B]"
                      : "bg-[#F3E5D5] border-[#F3E5D5] group-hover:border-[#E68A4C]"
                  } ${active ? "ring-4 ring-[#FFEBD6]" : ""}`}
                />
                <span
                  className={`text-[11px] font-semibold ${
                    active ? "text-[#C84B0E]" : "text-[#7A5E4B]"
                  }`}
                >
                  {lang === "my" ? st.my : st.en}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
