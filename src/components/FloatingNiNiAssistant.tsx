"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { SKILL_LABELS } from "@/lib/catalog";
import { postJson } from "@/lib/postJson";
import {
  JobListing,
  Language,
  SkillId,
  SkillPassportEntry,
} from "@/lib/types";
import { NiNiAvatar, NiNiPose } from "./NiNiAvatar";

export interface NiNiExternalTrigger {
  mode: "chat" | "passport_interview";
  seq: number;
}

interface FloatingNiNiAssistantProps {
  lang: Language;
  demoMode: boolean;
  userName: string;
  completedSkills: SkillId[];
  jobs: JobListing[];
  externalTrigger?: NiNiExternalTrigger | null;
  onSavePassportEntry: (entry: SkillPassportEntry) => void;
  onOpenJobs: () => void;
  onOpenTaskBySkill: (skillId: SkillId) => void;
  onOpenPassport: () => void;
}

interface JobMatchItem {
  jobId: string;
  title: string;
  titleMy: string;
  employer: string;
  schedule: string;
  statedPay: string;
  coveragePercent: number;
  matchedSkills: SkillId[];
  missingSkills: SkillId[];
}

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  matches?: JobMatchItem[];
  recommendedSkillId?: SkillId;
  passportEntry?: SkillPassportEntry;
  passportSaved?: boolean;
}

const INTERVIEW_QUESTIONS: Array<{
  qEn: string;
  qMy: string;
  sampleEn: string;
  sampleMy: string;
}> = [
  {
    qEn: "Question 1/4: Tell me about any everyday skills, hobbies, or past experience you have (e.g. replying on Facebook/Messenger, baking, handmade crafts, keeping notes or family budgets).",
    qMy: "မေးခွန်း ၁/၄ — သင့်မှာရှိပြီးသား လက်တွေ့ကျွမ်းကျင်မှု၊ ဝါသနာ သို့မဟုတ် အတွေ့အကြုံလေးတွေ ပြောပြပေးပါ (ဥပမာ - Facebook/Messenger ဖြေတာ၊ မုန့်ဖုတ်တာ၊ လက်မှုလုပ်တာ၊ စာရင်းမှတ်တာ)။",
    sampleEn:
      "I help my sister reply to Facebook Messenger messages for her home bakery, take cake orders, and write short product posts on my phone.",
    sampleMy:
      "အစ်မရဲ့ အိမ်တွင်းမုန့်ဆိုင်အတွက် Facebook Messenger က ဖောက်သည်မေးခွန်းတွေ ဖြေပေးဖူးပါတယ်။ ကိတ်အော်ဒါတွေ မှတ်ပေးပြီး ဖုန်းနဲ့ ကုန်ပစ္စည်းပို့စ်လေးတွေ ရေးပေးလေ့ရှိပါတယ်။",
  },
  {
    qEn: "Question 2/4: Imagine a customer messages: 'How much is your item and can you deliver tomorrow?' Write a short real-life reply or caption as your work sample.",
    qMy: "မေးခွန်း ၂/၄ — ဖောက်သည်တစ်ဦးက 'ဒီပစ္စည်း ဘယ်လောက်လဲ၊ မနက်ဖြန်ပို့နိုင်လား' လို့မေးလာရင် သင်ဘယ်လိုပြန်ဖြေမလဲ? (လက်တွေ့နမူနာအဖြစ် တိုတိုလေး ရေးပြပါ)",
    sampleEn:
      "Mingalabar! Our 6-piece Vanilla Cupcake Box is 12,000 MMK. We deliver across Yangon tomorrow from 2–5 PM (COD or KBZPay). Would you like me to reserve 1 box for you?",
    sampleMy:
      "မင်္ဂလာပါရှင့်! ဗနီလာကပ်ကိတ် ၆ လုံးဘူးက ၁၂,၀၀၀ ကျပ်ပါရှင့်။ မနက်ဖြန် နေ့လယ် ၂–၅ နာရီအတွင်း ရန်ကုန်မြို့တွင်း ပို့ပေးနိုင်ပါတယ် (COD/KBZPay ရပါတယ်)။ ၁ ဘူး ကြိုမှာပေးရမလားရှင့်?",
  },
  {
    qEn: "Question 3/4: How do you keep track of customer orders, daily expenses, or tasks around your family schedule?",
    qMy: "မေးခွန်း ၃/၄ — မိသားစုတာဝန်ကြားမှ အော်ဒါစာရင်း၊ ငွေစာရင်း ဒါမှမဟုတ် နေ့စဉ်အလုပ်တွေကို မလွဲအောင် ဘယ်လိုစနစ်တကျ မှတ်တမ်းတင်လေ့ရှိသလဲ?",
    sampleEn:
      "I write every order with Name, Phone, Item x Qty, Total MMK, and Township in my phone notes and summarize Paid vs COD every evening.",
    sampleMy:
      "အော်ဒါတိုင်းကို အမည်၊ ဖုန်း၊ ပစ္စည်းအရေအတွက်၊ စုစုပေါင်းငွေနဲ့ မြို့နယ် ၅ ချက်ပြည့်အောင် ဖုန်း Notes ထဲမှတ်ပြီး ညနေတိုင်း ငွေရှင်းပြီး/COD စာရင်းချုပ်ထားပါတယ်။",
  },
  {
    qEn: "Question 4/4: What kind of flexible remote work or business goal excites you most right now?",
    qMy: "မေးခွန်း ၄/၄ — အခုလက်ရှိ အိမ်မှလုပ်နိုင်တဲ့ ဘယ်လိုအချိန်ပိုင်းအလုပ် သို့မဟုတ် ကိုယ်ပိုင်စီးပွားရေးပန်းတိုင်ကို စိတ်ဝင်စားဆုံးလဲ?",
    sampleEn:
      "I want a flexible 2-hour/day remote Online Shop or Facebook Page Assistant role on my smartphone so I can earn steady income from home.",
    sampleMy:
      "ဖုန်းနဲ့ တစ်နေ့ ၂ နာရီလောက် အိမ်မှလုပ်နိုင်တဲ့ အွန်လိုင်းရှော့ပ်/Facebook Page အကူအလုပ်မျိုး လုပ်ပြီး ကိုယ်ပိုင်ဝင်ငွေရှာချင်ပါတယ်။",
  },
];

const QUICK_PROMPTS: Array<{
  id: string;
  en: string;
  my: string;
  isInterview?: boolean;
}> = [
  {
    id: "interview",
    en: "Build my Skill Passport (AI Interview)",
    my: "Skill Passport အတွက် မေးခွန်းမေးပေးပါ",
    isInterview: true,
  },
  {
    id: "next",
    en: "What should I learn next?",
    my: "နောက်ထပ် ဘာသင်ရမလဲ",
  },
  {
    id: "jobs",
    en: "Jobs that match my skills",
    my: "ကျွန်မနဲ့ ကိုက်တဲ့ အလုပ်တွေ",
  },
  {
    id: "caption",
    en: "Write a cupcake caption for me",
    my: "ကပ်ကိတ်အတွက် စာသားရေးပေးပါ",
  },
  {
    id: "safety",
    en: "Is an upfront-fee job safe?",
    my: "ကြိုတင်ငွေတောင်းတဲ့ အလုပ် လုံခြုံလား",
  },
];

export function FloatingNiNiAssistant({
  lang,
  demoMode,
  userName,
  completedSkills,
  jobs,
  externalTrigger,
  onSavePassportEntry,
  onOpenJobs,
  onOpenTaskBySkill,
  onOpenPassport,
}: FloatingNiNiAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Active Skill Passport Interview state (embedded naturally in chat!)
  const [interviewStep, setInterviewStep] = useState<number | null>(null);
  const [interviewAnswers, setInterviewAnswers] = useState<
    Array<{ q: string; a: string }>
  >([]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerSeq = useRef<number>(0);

  const cleanName = userName.replace(/\(Demo\)/gi, "").trim() || (lang === "my" ? "မိတ်ဆွေ" : "friend");

  const buildGreeting = (language: Language): ChatMessage => ({
    id: "greeting",
    role: "assistant",
    text:
      language === "my"
        ? `မင်္ဂလာပါ ${cleanName}။ ကျွန်မ နီနီပါ။ Skill Passport ဖော်ထုတ်ဖို့ မေးခွန်းမေးပေးတာ၊ ဘာကိုဆက်သင်ရမလဲ၊ ဘယ်အလုပ်တွေကိုက်ညီလဲ၊ ထုတ်ကုန်ဖော်ပြချက် ဘယ်လိုရေးမလဲ အကုန်မေးနိုင်ပါတယ်။`
        : `Mingalabar ${cleanName}! I'm NiNi. Ask me anything — what to learn next, which screened jobs match you, how to write a product caption, or let me interview you to build your Skill Passport.`,
  });

  // Initialize greeting on first mount or language/user change if no conversation yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0 || (prev.length === 1 && prev[0].id === "greeting")) {
        return [buildGreeting(lang)];
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, cleanName]);

  // Auto-scroll to newest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const startPassportInterview = () => {
    setOpen(true);
    setInterviewStep(0);
    setInterviewAnswers([]);
    const q0 = INTERVIEW_QUESTIONS[0];
    setMessages((prev) => [
      ...prev,
      {
        id: `int-intro-${Date.now()}`,
        role: "assistant",
        text:
          lang === "my"
            ? `ကောင်းပါပြီရှင့်! သင့်လက်တွေ့ကျွမ်းကျင်မှုတွေကို Analyze လုပ်ပြီး Skill Passport သေချာလေး ဖော်ထုတ်ပေးဖို့ မေးခွန်း ၄ ခု မေးပါမယ်။\n\n${q0.qMy}`
            : `Awesome! I'll ask 4 quick questions to analyze your real-life skills and generate a rich Skill Passport for you.\n\n${q0.qEn}`,
      },
    ]);
  };

  // Handle external open trigger (e.g. from Skill Passport modal button)
  useEffect(() => {
    if (!externalTrigger || externalTrigger.seq === lastTriggerSeq.current) return;
    lastTriggerSeq.current = externalTrigger.seq;
    setOpen(true);
    if (externalTrigger.mode === "passport_interview") {
      startPassportInterview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalTrigger]);

  const handleResetChat = () => {
    setInterviewStep(null);
    setInterviewAnswers([]);
    setInput("");
    setMessages([buildGreeting(lang)]);
  };

  const handleInterviewTurn = async (answerText: string) => {
    if (interviewStep === null) return;
    const currentQ = INTERVIEW_QUESTIONS[interviewStep];
    const qText = lang === "my" ? currentQ.qMy : currentQ.qEn;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: answerText,
    };
    const nextAnswers = [...interviewAnswers, { q: qText, a: answerText }];
    setMessages((prev) => [...prev, userMsg]);
    setInterviewAnswers(nextAnswers);
    setInput("");

    if (interviewStep + 1 < INTERVIEW_QUESTIONS.length) {
      const nextIdx = interviewStep + 1;
      const nextQ = INTERVIEW_QUESTIONS[nextIdx];
      setInterviewStep(nextIdx);
      setMessages((prev) => [
        ...prev,
        {
          id: `q-${Date.now()}-${nextIdx}`,
          role: "assistant",
          text: lang === "my" ? nextQ.qMy : nextQ.qEn,
        },
      ]);
      return;
    }

    // All 4 answers collected -> analyze holistically via AI!
    setInterviewStep(null);
    setLoading(true);
    try {
      const res = await postJson<{
        entry: SkillPassportEntry;
        summaryEn: string;
        summaryMy: string;
      }>(
        "/api/assistant",
        {
          mode: "passport_interview",
          answers: nextAnswers,
          lang,
        },
        demoMode
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `sp-res-${Date.now()}`,
          role: "assistant",
          text: lang === "my" ? res.summaryMy : res.summaryEn,
          passportEntry: res.entry,
          passportSaved: false,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text:
            err instanceof Error
              ? err.message
              : lang === "my"
              ? "Skill Passport စိစစ်ရာတွင် အမှားဖြစ်ပေါ်ပါသည်။ ထပ်မံကြိုးစားကြည့်ပါ။"
              : "Could not analyze your Skill Passport right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendChat = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    // If we're currently inside the Skill Passport Discovery Interview, route answer there
    if (interviewStep !== null) {
      await handleInterviewTurn(text);
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
    };
    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const data = await postJson<{
        replyEn: string;
        replyMy: string;
        intent?: "general" | "job_match" | "lesson_plan" | "start_passport_interview";
        matches?: JobMatchItem[];
        recommendedSkillId?: SkillId;
      }>(
        "/api/assistant",
        {
          mode: "chat",
          message: text,
          history: historyPayload,
          lang,
          completedSkills,
          jobs,
        },
        demoMode
      );

      const replyText = lang === "my" ? data.replyMy : data.replyEn;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: replyText,
          matches: data.matches,
          recommendedSkillId: data.recommendedSkillId,
        },
      ]);

      if (data.intent === "start_passport_interview") {
        setInterviewStep(0);
        setInterviewAnswers([]);
        const q0 = INTERVIEW_QUESTIONS[0];
        setMessages((prev) => [
          ...prev,
          {
            id: `q0-${Date.now()}`,
            role: "assistant",
            text: lang === "my" ? q0.qMy : q0.qEn,
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text:
            err instanceof Error
              ? err.message
              : lang === "my"
              ? "ခဏစောင့်ပြီး ထပ်မေးကြည့်ပါရှင့်။"
              : "NiNi is briefly busy — please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEntryFromChat = (msgId: string, entry: SkillPassportEntry) => {
    onSavePassportEntry(entry);
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, passportSaved: true } : m))
    );
  };

  const mascotPose: NiNiPose =
    interviewStep !== null
      ? "sprout"
      : loading
      ? "read"
      : messages.some((m) => m.passportEntry)
      ? "celebrate"
      : "wave";

  const currentInterviewQ =
    interviewStep !== null ? INTERVIEW_QUESTIONS[interviewStep] : null;

  return (
    <>
      {/* FLOATING GENERAL BOT TRIGGER BUTTON */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open NiNi AI Chat"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 group flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-white/95 backdrop-blur-md border-2 border-[#F0CFA8] shadow-[0_10px_30px_rgba(200,75,14,0.22)] hover:shadow-[0_14px_34px_rgba(200,75,14,0.3)] hover:-translate-y-0.5 transition btn-tactile"
        >
          <div className="relative w-11 h-11 rounded-full bg-gradient-to-b from-[#FFE6C2] to-[#FFD29D] flex items-center justify-center overflow-hidden border border-[#F0CFA8]">
            <img
              src="/images/nini/wave.png"
              alt="NiNi AI"
              className="w-10 h-10 object-contain"
            />
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#E65A0B] border-2 border-white flex items-center justify-center">
              <Sparkles className="w-2 h-2 text-white" />
            </span>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-heading leading-tight">
              {lang === "my" ? "NiNi နှင့် စကားပြောရန်" : "Chat with NiNi"}
            </p>
            <p className="text-[10px] font-medium text-[#C84B0E] leading-tight">
              {lang === "my"
                ? "AI အကူ · Skill Passport"
                : "AI Guide · Skill Passport"}
            </p>
          </div>
        </button>
      )}

      {/* UNIFIED CONVERSATIONAL CHATBOT DRAWER */}
      {open && (
        <aside
          role="dialog"
          aria-label="NiNi AI Chat"
          className="fixed bottom-20 lg:bottom-6 right-3 sm:right-6 z-50 w-[calc(100vw-1.5rem)] sm:w-[410px] h-[76dvh] max-h-[620px] rounded-3xl bg-[#FFF9F1] border border-[#EBCBA6] shadow-[0_20px_50px_rgba(18,57,85,0.22)] flex flex-col overflow-hidden animate-view-enter"
        >
          {/* Clean Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-[#FFEAD1] via-[#FFE0BC] to-[#FBD5A8] border-b border-[#EBCBA6] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-white/90 border border-[#F0D1B0] flex items-center justify-center shrink-0 overflow-hidden">
                <NiNiAvatar pose={mascotPose} size="sm" alt="NiNi AI" />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-base font-semibold text-heading leading-tight flex items-center gap-1.5">
                  <span>{lang === "my" ? "NiNi AI" : "NiNi AI"}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </h2>
                <p className="text-[11px] text-[#5C4435] truncate">
                  {interviewStep !== null
                    ? lang === "my"
                      ? `Skill Passport အင်တာဗျူး (${interviewStep + 1}/4)`
                      : `Skill Passport Interview (${interviewStep + 1}/4)`
                    : lang === "my"
                    ? "သင်ယူမှု၊ အလုပ်နှင့် Skill Passport အကူ"
                    : "Your learning, job & Skill Passport buddy"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                title={lang === "my" ? "စကားဝိုင်းအသစ်စရန်" : "New chat"}
                className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#8A4A1C] flex items-center justify-center transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close NiNi AI"
                className="w-8 h-8 rounded-full bg-white/85 hover:bg-white text-heading flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Messages Stream */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  } space-y-2`}
                >
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line max-w-[88%] shadow-sm ${
                      isUser
                        ? "bg-[#123955] text-white rounded-br-sm"
                        : "bg-white text-heading border border-[#EFE2D2] rounded-tl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Inline Job Match Cards */}
                  {msg.matches && msg.matches.length > 0 && (
                    <div className="w-full max-w-[92%] space-y-2">
                      {msg.matches.map((m) => (
                        <div
                          key={m.jobId}
                          className="rounded-2xl bg-white border border-[#EFE2D2] p-3 space-y-2 shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-heading truncate">
                                {lang === "my" ? m.titleMy : m.title}
                              </p>
                              <p className="text-[11px] text-[#6B5446] truncate">
                                {m.employer} · {m.statedPay}
                              </p>
                            </div>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFEBD6] text-[#B84309] tabular shrink-0">
                              {m.coveragePercent}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#F5E7D7] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-action"
                              style={{
                                width: `${Math.max(10, m.coveragePercent)}%`,
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            {m.missingSkills[0] ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpen(false);
                                  onOpenTaskBySkill(m.missingSkills[0]);
                                }}
                                className="text-[11px] font-semibold text-brand-link hover:underline"
                              >
                                {lang === "my"
                                  ? `+ ${SKILL_LABELS[m.missingSkills[0]].my} လေ့ကျင့်ရန်`
                                  : `+ Learn ${SKILL_LABELS[m.missingSkills[0]].en}`}
                              </button>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-700">
                                {lang === "my" ? "အပြည့်အဝ ကိုက်ညီသည်" : "100% ready!"}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setOpen(false);
                                onOpenJobs();
                              }}
                              className="text-[11px] font-semibold text-heading inline-flex items-center gap-1 hover:text-[#C84B0E]"
                            >
                              <span>{lang === "my" ? "အလုပ်ကြည့်ရန်" : "View job"}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline Recommended Lesson Button */}
                  {msg.recommendedSkillId && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onOpenTaskBySkill(msg.recommendedSkillId!);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-action text-white text-xs font-semibold shadow-sm hover:opacity-95 btn-tactile"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {lang === "my"
                          ? `${SKILL_LABELS[msg.recommendedSkillId].my} စတင်လေ့ကျင့်ရန်`
                          : `Start ${SKILL_LABELS[msg.recommendedSkillId].en}`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Inline AI-Analyzed Skill Passport Card */}
                  {msg.passportEntry && (
                    <div className="w-full max-w-[94%] rounded-2xl bg-white border-2 border-[#E68A4C] p-3.5 space-y-3 shadow-sm animate-view-enter">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            {lang === "my"
                              ? "AI စိစစ်ဖော်ထုတ်ပြီး Skill Passport"
                              : "AI-Analyzed Skill Passport"}
                          </span>
                          <h3 className="font-serif text-sm font-semibold text-heading">
                            {lang === "my"
                              ? msg.passportEntry.taskTitleMy
                              : msg.passportEntry.taskTitle}
                          </h3>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#FFEBD6] text-[#B84309] tabular shrink-0">
                          {msg.passportEntry.score}/100
                        </span>
                      </div>

                      {/* Detected Skills */}
                      {msg.passportEntry.detectedSkillIds &&
                        msg.passportEntry.detectedSkillIds.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {msg.passportEntry.detectedSkillIds.map((sid) => (
                              <span
                                key={sid}
                                className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200"
                              >
                                ✓ {SKILL_LABELS[sid][lang]}
                              </span>
                            ))}
                          </div>
                        )}

                      <blockquote className="text-[11px] italic text-[#5C4435] pl-2.5 border-l-2 border-[#E2A878]">
                        &ldquo;{msg.passportEntry.submittedSample}&rdquo;
                      </blockquote>

                      <div className="space-y-1 pt-1 border-t border-[#F2E4D4]">
                        {msg.passportEntry.rubric.map((r, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between text-[11px]"
                          >
                            <span className="text-[#5C4435]">
                              {lang === "my" ? r.criterionMy : r.criterion}
                            </span>
                            <span className="font-bold text-heading tabular">
                              {r.score}/{r.max}
                            </span>
                          </div>
                        ))}
                      </div>

                      {msg.passportSaved ? (
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            onOpenPassport();
                          }}
                          className="w-full py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            {lang === "my"
                              ? "Skill Passport တွင် ကြည့်ရှုရန်"
                              : "Saved! View Skill Passport"}
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveEntryFromChat(msg.id, msg.passportEntry!)
                          }
                          className="w-full py-2 rounded-full bg-action text-white text-xs font-semibold shadow-warm inline-flex items-center justify-center gap-1.5 btn-tactile"
                        >
                          <BookMarked className="w-3.5 h-3.5" />
                          <span>
                            {lang === "my"
                              ? "ကျွန်မ၏ Skill Passport တွင် သိမ်းရန်"
                              : "Save to My Skill Passport"}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Quick Suggestion Pills (shown when conversation is fresh & not in interview) */}
            {messages.length <= 2 && interviewStep === null && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() =>
                      chip.isInterview
                        ? startPassportInterview()
                        : handleSendChat(lang === "my" ? chip.my : chip.en)
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition btn-tactile shadow-sm ${
                      chip.isInterview
                        ? "bg-[#FFEBD6] text-[#B84309] border border-[#F0CFA8] hover:bg-[#FFE0C2]"
                        : "bg-white text-[#C84B0E] border border-[#EFE2D2] hover:bg-[#FFF4E6]"
                    }`}
                  >
                    {chip.isInterview ? "✨ " : ""}
                    {lang === "my" ? chip.my : chip.en}
                  </button>
                ))}
              </div>
            )}

            {/* 1-Click Sample Answer Pill during Skill Passport Interview */}
            {currentInterviewQ && !loading && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      lang === "my"
                        ? currentInterviewQ.sampleMy
                        : currentInterviewQ.sampleEn
                    )
                  }
                  className="text-[11px] font-semibold text-[#B84309] bg-white border border-[#EEDBC6] hover:bg-[#FFF4E6] px-3 py-1.5 rounded-full transition"
                >
                  ✨ {lang === "my" ? "နမူနာအဖြေ ထည့်ရန်" : "Use sample answer"}
                </button>
                <button
                  type="button"
                  onClick={() => setInterviewStep(null)}
                  className="text-[11px] font-medium text-[#7A5E4B] hover:text-heading px-2 py-1"
                >
                  {lang === "my" ? "အင်တာဗျူး ရပ်နားရန်" : "Exit interview"}
                </button>
              </div>
            )}

            {loading && (
              <div className="inline-flex items-center gap-2 rounded-2xl bg-white border border-[#EFE2D2] px-3.5 py-2 text-xs text-[#6B5446]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C84B0E]" />
                <span>
                  {lang === "my"
                    ? "NiNi စဉ်းစားနေပါသည်..."
                    : "NiNi is thinking..."}
                </span>
              </div>
            )}
          </div>

          {/* Free-Text Chat Input Bar (Always available!) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat(input);
            }}
            className="p-3 bg-white border-t border-[#EFE2D2] flex items-center gap-2 shrink-0"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                interviewStep !== null
                  ? lang === "my"
                    ? "သင့်အဖြေကို ရေးပါ..."
                    : "Type your answer..."
                  : lang === "my"
                  ? "စာရေးရန်..."
                  : "Ask NiNi anything..."
              }
              className="flex-1 rounded-full bg-[#FFFDF9] border border-[#E3CCB4] px-4 py-2.5 text-xs text-heading placeholder:text-[#8A6D5A] focus:outline-none focus:border-[#E65A0B]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-action text-white flex items-center justify-center shrink-0 shadow-warm disabled:opacity-45 btn-tactile"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
