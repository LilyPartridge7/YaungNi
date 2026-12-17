"use client";

import React, { useState } from "react";
import { Lock, Mail, User, X } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { useDialogA11y } from "@/lib/useDialogA11y";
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
  onClose,
  onSuccess,
}: AuthModalProps) {
  useDialogA11y(onClose);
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
          ? "အီးမေးလ်နှင့် စကားဝှက် (၆ လုံး+) ထည့်ပါ။"
          : "Enter email and password (6+ chars)."
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      onSuccess({
        id: `user-${Date.now()}`,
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
              ? "အီးမေးလ်အတည်ပြုပြီး Sign In ဝင်ပါ။"
              : "Check your email to confirm, then sign in."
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
      setError(err instanceof Error ? err.message : "Could not sign in.");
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
        aria-labelledby="auth-modal-title"
        className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] shadow-2xl border border-[#EEDBC6] p-6 space-y-5 animate-view-enter"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <NiNiAvatar pose="welcome" size="sm" alt="NiNi" />
            <h2
              id="auth-modal-title"
              className="font-serif text-xl font-semibold text-heading"
            >
              {mode === "signup"
                ? lang === "my"
                  ? "အကောင့်ဖွင့်ရန်"
                  : "Join Yaung Ni"
                : lang === "my"
                ? "အကောင့်ဝင်ရန်"
                : "Welcome back"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-[#FFF1DF] flex items-center justify-center text-heading hover:bg-[#FFE4C4] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#FFF1DF]">
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`py-2 rounded-xl text-xs font-semibold transition ${
              mode === "signup"
                ? "bg-white text-heading shadow-sm"
                : "text-[#7A5E4B]"
            }`}
          >
            {lang === "my" ? "အကောင့်ဖွင့်" : "Sign Up"}
          </button>
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`py-2 rounded-xl text-xs font-semibold transition ${
              mode === "signin"
                ? "bg-white text-heading shadow-sm"
                : "text-[#7A5E4B]"
            }`}
          >
            {lang === "my" ? "ဝင်ရန်" : "Sign In"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 focus-within:border-[#AF400E] transition">
              <User className="w-4 h-4 text-brand-link shrink-0" />
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={lang === "my" ? "အမည်" : "Your name"}
                className="w-full text-sm text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
              />
            </div>
          )}

          <div className="flex items-center gap-2.5 rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 focus-within:border-[#AF400E] transition">
            <Mail className="w-4 h-4 text-brand-link shrink-0" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={lang === "my" ? "အီးမေးလ်" : "Email"}
              className="w-full text-sm text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
            />
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 focus-within:border-[#AF400E] transition">
            <Lock className="w-4 h-4 text-brand-link shrink-0" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={lang === "my" ? "စကားဝှက် (၆+)" : "Password (6+ chars)"}
              className="w-full text-sm text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
            />
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}
          {info && (
            <p className="text-xs text-emerald-800 bg-emerald-50 px-3 py-2 rounded-xl">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-action text-white text-sm font-semibold shadow-warm btn-tactile disabled:opacity-60"
          >
            {loading
              ? "..."
              : mode === "signup"
              ? lang === "my"
                ? "စတင်ရန်"
                : "Create Account"
              : lang === "my"
              ? "ဝင်ရန်"
              : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
