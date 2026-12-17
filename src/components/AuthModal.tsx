"use client";

import React, { useState } from "react";
import { Lock, Mail, User, X } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { Language } from "@/lib/types";
import { NiNiAvatar } from "./NiNiAvatar";

interface AuthModalProps {
  lang: Language;
  reason?: string;
  onClose: () => void;
  onSuccess: (user: { id: string; email: string; displayName: string }) => void;
}

export function AuthModal({
  lang,
  reason,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim() || password.length < 6) {
      setError(
        lang === "my"
          ? "အီးမေးလ်နှင့် အနည်းဆုံး ၆ လုံးပါ စကားဝှက်ထည့်ပါ။"
          : "Enter a valid email and a password (6+ characters)."
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      // Graceful fallback if Supabase env vars are missing
      onSuccess({
        id: `demo-${Date.now()}`,
        email: email.trim(),
        displayName: displayName.trim() || email.split("@")[0],
      });
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              display_name: displayName.trim() || email.split("@")[0],
            },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.session && data.user) {
          onSuccess({
            id: data.user.id,
            email: data.user.email || email.trim(),
            displayName: displayName.trim() || email.split("@")[0],
          });
        } else {
          setInfo(
            lang === "my"
              ? "အကောင့်ဖွင့်ပြီးပါပြီ! အီးမေးလ်အတည်ပြုပြီး Sign In ဝင်ပါ။"
              : "Account created! Check your email to confirm, then sign in."
          );
          setMode("signin");
        }
      } else {
        const { data, error: signInErr } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
        if (signInErr) throw signInErr;
        if (data.user) {
          const metaName =
            typeof data.user.user_metadata?.display_name === "string"
              ? data.user.user_metadata.display_name
              : data.user.email?.split("@")[0] || "Creator";
          onSuccess({
            id: data.user.id,
            email: data.user.email || email.trim(),
            displayName: metaName,
          });
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Authentication failed. Retry."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#123955]/45 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFF8EE] shadow-2xl border border-orange-100 p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <NiNiAvatar pose="welcome" size="sm" alt="NiNi" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-link">
                {lang === "my" ? "ရွေးချယ်အသုံးပြုနိုင်သော အကောင့်" : "Optional Creator Account"}
              </span>
              <h2 className="font-serif text-lg font-bold text-heading">
                {mode === "signup"
                  ? lang === "my"
                    ? "အကောင့်အသစ် ဖွင့်ရန်"
                    : "Create Account"
                  : lang === "my"
                  ? "အကောင့်ဝင်ရန်"
                  : "Sign In"}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-heading shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-body bg-highlight rounded-xl px-3 py-2">
          {reason ||
            (lang === "my"
              ? "သင်ယူခြင်းနှင့် အလုပ်ရှာခြင်းအတွက် အကောင့်မလိုပါ — လက်ရာများတင်ရန်အတွက်သာ လိုအပ်ပါသည်။"
              : "Learning & browsing are always free without login. Sign in only to post your creations.")}
        </p>

        {/* Mode toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-orange-100/70">
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              mode === "signup"
                ? "bg-white text-heading shadow-sm"
                : "text-body"
            }`}
          >
            {lang === "my" ? "အကောင့်ဖွင့်ရန်" : "Sign Up"}
          </button>
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              mode === "signin"
                ? "bg-white text-heading shadow-sm"
                : "text-body"
            }`}
          >
            {lang === "my" ? "အကောင့်ဝင်ရန်" : "Sign In"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <div className="flex items-center gap-2 rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5">
              <User className="w-4 h-4 text-brand-link shrink-0" />
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={lang === "my" ? "သင့်အမည် (ဥပမာ - မအေး)" : "Display name (e.g., Ma Aye)"}
                className="w-full text-sm text-heading bg-transparent focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center gap-2 rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5">
            <Mail className="w-4 h-4 text-brand-link shrink-0" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full text-sm text-heading bg-transparent focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 rounded-2xl bg-white border border-orange-200 px-3.5 py-2.5">
            <Lock className="w-4 h-4 text-brand-link shrink-0" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (6+ characters)"
              className="w-full text-sm text-heading bg-transparent focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-xl">
              {error}
            </p>
          )}
          {info && (
            <p className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-xl">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-action text-white text-sm font-bold shadow-warm disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
              ? lang === "my"
                ? "အကောင့်ဖွင့်ပြီး ဆက်လုပ်ရန်"
                : "Create Account & Continue"
              : lang === "my"
              ? "အကောင့်ဝင်ရန်"
              : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
