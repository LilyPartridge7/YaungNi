"use client";

import React, { useState } from "react";
import { Briefcase, Building2, Lock, Mail, User, X } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";
import { useDialogA11y } from "@/lib/useDialogA11y";
import { AccountRole, AuthUser, Language } from "@/lib/types";
import { NiNiAvatar } from "./NiNiAvatar";

const LOCAL_ACCOUNTS_KEY = "yn:local_accounts_v1";

interface LocalAccountRecord {
  id: string;
  email: string;
  displayName: string;
  role: AccountRole;
}

function loadLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccountRecord[]) {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

interface AuthModalProps {
  lang: Language;
  reason?: string;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

export function AuthModal({
  lang,
  onClose,
  onSuccess,
}: AuthModalProps) {
  useDialogA11y(onClose);
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [role, setRole] = useState<AccountRole>("seeker");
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

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || password.length < 6) {
      setError(
        lang === "my"
          ? "အီးမေးလ်နှင့် စကားဝှက် (၆ လုံး+) ထည့်ပါ။"
          : "Enter email and password (6+ chars)."
      );
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      const existingAccounts = loadLocalAccounts();
      const existing = existingAccounts.find(
        (acc) => acc.email.toLowerCase() === normalizedEmail
      );
      if (mode === "signin") {
        if (existing) {
          onSuccess(existing);
          return;
        }
        const created: LocalAccountRecord = {
          id: `local-${normalizedEmail}`,
          email: normalizedEmail,
          displayName: displayName.trim() || normalizedEmail.split("@")[0],
          role,
        };
        saveLocalAccounts([...existingAccounts, created]);
        onSuccess(created);
        return;
      }

      const nextRecord: LocalAccountRecord = existing
        ? {
            ...existing,
            displayName: displayName.trim() || existing.displayName,
            role,
          }
        : {
            id: `local-${normalizedEmail}`,
            email: normalizedEmail,
            displayName: displayName.trim() || normalizedEmail.split("@")[0],
            role,
          };
      const updated = existing
        ? existingAccounts.map((a) =>
            a.email.toLowerCase() === normalizedEmail ? nextRecord : a
          )
        : [...existingAccounts, nextRecord];
      saveLocalAccounts(updated);
      onSuccess(nextRecord);
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              display_name: displayName.trim() || normalizedEmail.split("@")[0],
              role,
            },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.session && data.user) {
          onSuccess({
            id: data.user.id,
            email: data.user.email || normalizedEmail,
            displayName: displayName.trim() || normalizedEmail.split("@")[0],
            role,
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
            email: normalizedEmail,
            password,
          });
        if (signInErr) throw signInErr;
        if (data.user) {
          const metaName =
            typeof data.user.user_metadata?.display_name === "string"
              ? data.user.user_metadata.display_name
              : data.user.email?.split("@")[0] || "Creator";
          const metaRole: AccountRole =
            data.user.user_metadata?.role === "employer"
              ? "employer"
              : "seeker";
          onSuccess({
            id: data.user.id,
            email: data.user.email || normalizedEmail,
            displayName: metaName,
            role: metaRole,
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
            <>
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#7A5E4B]">
                  {lang === "my" ? "အကောင့်အမျိုးအစား ရွေးချယ်ပါ" : "Account role"}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("seeker")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition ${
                      role === "seeker"
                        ? "bg-[#123955] text-white border-[#123955]"
                        : "bg-white text-[#5C4435] border-[#E3CCB4] hover:bg-[#FFF8EE]"
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{lang === "my" ? "အလုပ်ရှာဖွေသူ" : "Job Seeker"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("employer")}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition ${
                      role === "employer"
                        ? "bg-action text-white border-transparent"
                        : "bg-white text-[#5C4435] border-[#E3CCB4] hover:bg-[#FFF8EE]"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{lang === "my" ? "အလုပ်ရှင်" : "Employer"}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl bg-white border border-[#E3CCB4] px-3.5 py-2.5 focus-within:border-[#AF400E] transition">
                <User className="w-4 h-4 text-brand-link shrink-0" />
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={lang === "my" ? "အမည်" : "Your name"}
                  className="w-full text-sm text-heading bg-transparent focus:outline-none placeholder:text-[#8A6D5A]"
                />
              </div>
            </>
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
