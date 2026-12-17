"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Sparkles } from "lucide-react";
import type { NiNiPose } from "@/components/NiNiAvatar";

const NiNiMascotCanvas = dynamic(
  () =>
    import("@/components/NiNiMascotCanvas").then((m) => m.NiNiMascotCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-40 h-40 rounded-full bg-[#FFE4C2]/60 animate-pulse" />
      </div>
    ),
  }
);

const POSES: Array<{
  id: NiNiPose;
  label: string;
  caption: string;
}> = [
  { id: "wave", label: "Wave", caption: "Friendly dawn greeting with waving wing" },
  { id: "welcome", label: "Welcome", caption: "Open-wings warm welcome" },
  { id: "heart", label: "Heart", caption: "Peaceful hug with plush coral heart" },
  { id: "sprout", label: "Sprout", caption: "Seated tending a growing green sprout" },
  { id: "read", label: "Reading", caption: "Reading the golden sunrise skill book" },
  { id: "celebrate", label: "Celebrate", caption: "Joyful hop with golden sparkle star" },
];

export default function MascotPreviewPage() {
  const [pose, setPose] = useState<NiNiPose>("wave");
  const [resetKey, setResetKey] = useState(0);

  const activeInfo = POSES.find((p) => p.id === pose) ?? POSES[0];

  const cyclePose = () => {
    const idx = POSES.findIndex((p) => p.id === pose);
    setPose(POSES[(idx + 1) % POSES.length].id);
  };

  return (
    <main className="min-h-screen bg-[#FFF8F0] text-[#3B261A] px-5 py-6 sm:py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#EEDBC6] text-xs font-semibold text-[#5A3D2B] hover:bg-[#FFF3E3] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Yaung Ni</span>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFE8C8] text-[#B84A0E] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Three.js 3D Mascot Studio</span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Interactive 3D Stage */}
          <section className="md:col-span-7 space-y-3">
            <div className="relative w-full aspect-square max-h-[460px] rounded-[28px] bg-gradient-to-b from-[#FFE0B2] via-[#FFE6C2] to-[#FFF2D9] border border-[#F5DEC0] shadow-card overflow-hidden">
              <NiNiMascotCanvas
                key={resetKey}
                pose={pose}
                onTap={cyclePose}
                interactive
                showHint
                className="w-full h-full"
                ariaLabel={`3D Ni-Ni mascot in ${activeInfo.label} pose`}
              />
              <button
                type="button"
                onClick={() => setResetKey((k) => k + 1)}
                title="Reset camera angle"
                className="absolute top-3.5 right-3.5 p-2 rounded-xl bg-white/80 backdrop-blur-sm border border-[#EEDBC6] text-[#5A3D2B] hover:bg-white transition shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center">
              <h1 className="font-serif text-2xl font-semibold text-[#3B261A]">
                Ni-Ni — {activeInfo.label}
              </h1>
              <p className="text-sm text-[#6B5446] mt-0.5">{activeInfo.caption}</p>
            </div>
          </section>

          {/* Pose Picker + Original Brand Reference */}
          <section className="md:col-span-5 space-y-5">
            <div className="rounded-3xl bg-white border border-[#EEDBC6] p-5 shadow-sm space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#9A7458]">
                Select Animated Pose
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {POSES.map((item) => {
                  const active = item.id === pose;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPose(item.id)}
                      className={`px-3.5 py-2.5 rounded-2xl text-sm font-semibold border transition text-left ${
                        active
                          ? "bg-[#E65A0B] text-white border-[#E65A0B] shadow-sm"
                          : "bg-[#FFF9F2] text-[#5A3D2B] border-[#EEDBC6] hover:bg-[#FFEEDB]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-[#EEDBC6] p-5 shadow-sm flex items-center gap-4">
              <img
                src={`/images/nini/${pose}.png`}
                alt={`Original 2D Ni-Ni ${activeInfo.label} reference`}
                className="w-24 h-24 object-contain shrink-0 rounded-2xl bg-[#FFF6EA] p-2 border border-[#F5DEC0]"
              />
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#9A7458]">
                  2D Brand Reference
                </p>
                <p className="text-sm font-semibold text-[#3B261A]">
                  {activeInfo.label} Pose
                </p>
                <p className="text-xs text-[#6B5446] leading-relaxed">
                  Procedural Three.js plush felt model with smooth pose
                  morphing, natural blinking, cursor gaze, and 360° orbit.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
