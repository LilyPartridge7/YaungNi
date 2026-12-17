"use client";

import React from "react";

export type NiNiPose =
  | "wave"
  | "welcome"
  | "heart"
  | "sprout"
  | "read"
  | "celebrate";

interface NiNiAvatarProps {
  pose: NiNiPose;
  alt?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: "w-14 h-14",
  md: "w-20 h-20",
  lg: "w-28 h-28",
};

export function NiNiAvatar({
  pose,
  alt = "NiNi mascot",
  className = "",
  size = "md",
}: NiNiAvatarProps) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-white/95 border border-orange-100 shadow-sm flex items-center justify-center ${SIZE_MAP[size]} ${className}`}
    >
      <img
        src={`/images/nini/${pose}.png`}
        alt={alt}
        className="w-full h-full object-contain p-1 mix-blend-multiply"
      />
    </div>
  );
}
