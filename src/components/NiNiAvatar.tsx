"use client";

import React, { useEffect, useRef, useState } from "react";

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
  size?: "sm" | "md" | "lg" | "xl";
  /** Enable glossy light sweep and twinkling sparkles (default: true) */
  shiny?: boolean;
  /** Enable interactive 3D pointer gaze lean (default: true) */
  interactive?: boolean;
  /** Optional click handler for interactive emotion reactions */
  onClick?: () => void;
  /** Optional hover enter/leave callbacks */
  onHoverChange?: (hovered: boolean) => void;
}

const SIZE_MAP: Record<"sm" | "md" | "lg" | "xl", string> = {
  sm: "w-14 h-14",
  md: "w-20 h-20",
  lg: "w-28 h-28",
  xl: "w-64 h-64 sm:w-80 sm:h-80",
};

function SparkleStar({
  size,
  style,
  className = "nini-sparkle",
}: {
  size: number;
  style: React.CSSProperties;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`${className} pointer-events-none absolute z-20 drop-shadow-[0_0_5px_rgba(255,196,46,0.85)]`}
      style={style}
    >
      <path
        d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z"
        fill="url(#nini-star-grad)"
      />
      <defs>
        <linearGradient id="nini-star-grad" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0%" stopColor="#FFF7C2" />
          <stop offset="55%" stopColor="#FFCA28" />
          <stop offset="100%" stopColor="#F68B1E" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function FloatingHeart({
  size,
  style,
}: {
  size: number;
  style: React.CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="nini-burst-float pointer-events-none absolute z-20 drop-shadow-[0_2px_6px_rgba(230,90,11,0.35)]"
      style={style}
    >
      <path
        d="M12 20.5C12 20.5 4 15.2 4 9.3C4 6.5 6.2 4.5 8.8 4.5C10.3 4.5 11.4 5.2 12 6.3C12.6 5.2 13.7 4.5 15.2 4.5C17.8 4.5 20 6.5 20 9.3C20 15.2 12 20.5 12 20.5Z"
        fill="#F66709"
      />
    </svg>
  );
}

export function NiNiAvatar({
  pose,
  alt = "NiNi mascot",
  className = "",
  size = "md",
  shiny = true,
  interactive = true,
  onClick,
  onHoverChange,
}: NiNiAvatarProps) {
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 35,
    active: false,
  });
  const [reactionTick, setReactionTick] = useState(0);
  const prevPoseRef = useRef<NiNiPose>(pose);

  // Trigger a crisp joyful spring & emotion burst whenever the pose changes
  useEffect(() => {
    if (prevPoseRef.current !== pose) {
      prevPoseRef.current = pose;
      setReactionTick((t) => t + 1);
    }
  }, [pose]);

  const imgSrc = `/images/nini/${pose}.png`;
  const isHero = size === "xl";

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 18;
    const rx = (0.5 - py) * 14;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handlePointerEnter = () => {
    if (onHoverChange) onHoverChange(true);
  };

  const handlePointerLeave = () => {
    if (interactive) {
      setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
    }
    if (onHoverChange) onHoverChange(false);
  };

  const handleClick = () => {
    setReactionTick((t) => t + 1);
    if (onClick) onClick();
  };

  const maskStyle: React.CSSProperties = {
    WebkitMaskImage: `url(${imgSrc})`,
    maskImage: `url(${imgSrc})`,
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={onClick ? handleClick : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick();
              }
            }
          : undefined
      }
      aria-label={onClick ? `${alt} — tap to interact` : undefined}
      className={`nini-3d-stage relative shrink-0 select-none flex items-center justify-center ${
        onClick ? "cursor-pointer focus:outline-none" : ""
      } ${SIZE_MAP[size]} ${className}`}
      style={{ background: "transparent" }}
    >
      {/* Interactive pointer-follow 3D gaze lean */}
      <div
        className="relative w-full h-full transition-transform duration-300 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: tilt.active
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale3d(1.04, 1.04, 1.04)`
            : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        }}
      >
        {/* Calm vertical breath (zero shaking/rocking) */}
        <div className="relative w-full h-full nini-calm-breath">
          {/* One-shot emotion transition pop when pose changes or tapped */}
          <div
            key={`${pose}-${reactionTick}`}
            className={`relative w-full h-full ${
              reactionTick > 0 ? "nini-emotion-pop" : ""
            }`}
            style={{
              filter: isHero
                ? "drop-shadow(0 18px 24px rgba(120, 62, 22, 0.22)) drop-shadow(0 4px 8px rgba(120, 62, 22, 0.12))"
                : "drop-shadow(0 8px 10px rgba(120, 62, 22, 0.2)) drop-shadow(0 2px 3px rgba(120, 62, 22, 0.12))",
            }}
          >
            <img
              src={imgSrc}
              alt={alt}
              draggable={false}
              className="w-full h-full object-contain pointer-events-none"
            />

            {/* Subtle glossy sheen masked strictly to NiNi's silhouette */}
            {shiny && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={maskStyle}
              >
                <div
                  className="nini-shine-beam absolute -inset-y-4 w-1/2"
                  style={{
                    background:
                      "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,248,220,0.34) 45%, rgba(255,255,255,0.72) 52%, rgba(255,232,165,0.22) 60%, rgba(255,255,255,0) 100%)",
                    mixBlendMode: "screen",
                  }}
                />
                <div
                  className="absolute inset-0 transition-opacity duration-200"
                  style={{
                    opacity: tilt.active ? 0.65 : 0.15,
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,252,235,0.68) 0%, rgba(255,214,130,0.2) 32%, rgba(255,255,255,0) 64%)`,
                    mixBlendMode: "soft-light",
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reactive floating emotion bursts on pose change / tap */}
      {reactionTick > 0 && pose === "heart" && (
        <React.Fragment key={`hearts-${reactionTick}`}>
          <FloatingHeart size={isHero ? 24 : 14} style={{ top: "14%", right: "14%" }} />
          <FloatingHeart
            size={isHero ? 18 : 11}
            style={{ top: "28%", left: "12%", animationDelay: "120ms" }}
          />
        </React.Fragment>
      )}

      {reactionTick > 0 && (pose === "celebrate" || pose === "wave" || pose === "sprout") && (
        <React.Fragment key={`burst-${reactionTick}`}>
          <SparkleStar
            size={isHero ? 24 : 13}
            className="nini-burst-float"
            style={{ top: "10%", right: "14%" }}
          />
          <SparkleStar
            size={isHero ? 18 : 10}
            className="nini-burst-float"
            style={{ top: "24%", left: "10%", animationDelay: "110ms" }}
          />
        </React.Fragment>
      )}
    </div>
  );
}
