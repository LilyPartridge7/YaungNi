import { NextRequest, NextResponse } from "next/server";
import { CURATED_TASKS } from "@/lib/catalog";
import { generateGeminiJson } from "@/lib/gemini";

interface MentorAiResponse {
  hintEn: string;
  hintMy: string;
  checklist: string[];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { taskId, question, mode, demoMode } = body;

    if (mode === "independent_assessment") {
      return NextResponse.json(
        {
          error:
            "NiNi Mentor is paused during Independent Assessment so your Skill Passport reflects your own work.",
        },
        { status: 403 }
      );
    }

    const task = CURATED_TASKS.find((t) => t.id === taskId) ?? CURATED_TASKS[1];
    const cleanQuestion = String(question || "").trim();

    if (!cleanQuestion) {
      return NextResponse.json(
        { error: "Please ask NiNi a short question." },
        { status: 400 }
      );
    }

    const fallback: MentorAiResponse = {
      hintEn: `Great question! For "${task.title}", try opening with one warm sensory phrase (like "Freshly baked today!"), then state the exact quantity and MMK price clearly, and finish with one easy way to order.`,
      hintMy: `မေးခွန်းကောင်းပါတယ်! "${task.titleMy}" အတွက် နွေးထွေးတဲ့ အစပျိုးစာကြောင်းတိုတစ်ခုနဲ့ စတင်ပါ၊ အရေအတွက်နဲ့ ကျပ်ဈေးနှုန်းကို တိကျစွာထည့်ပါ၊ ပြီးရင် ဘယ်လိုမှာယူရမလဲဆိုတာ ရိုးရှင်းစွာ အဆုံးသတ်ပေးပါ။`,
      checklist: [
        "Mention the exact product & quantity",
        "Include the clear MMK price",
        "Add a simple call-to-action (e.g. Pre-order via Messenger)",
      ],
    };

    if (demoMode) {
      return NextResponse.json({
        ...fallback,
        source: "demo_fallback",
      });
    }

    const aiResult = await generateGeminiJson<MentorAiResponse>(
      `You are NiNi, a warm, supportive AI mentor for YAUNG NI in Guided Practice mode.
IMPORTANT RULE: Give helpful coaching hints and structure ONLY. Do NOT write the complete final submission for the learner.
Return ONLY valid JSON with keys: hintEn (string), hintMy (natural Burmese string), checklist (array of 3 short strings).`,
      `Task: ${task.title}\nMicro-lesson: ${task.microLesson}\nLearner question: ${cleanQuestion}`
    );

    return NextResponse.json({
      ...(aiResult ?? fallback),
      source: aiResult ? "gemini" : "demo_fallback",
    });
  } catch (error) {
    console.error("[/api/mentor]", error);
    return NextResponse.json(
      { error: "NiNi Mentor is temporarily busy. Please try again." },
      { status: 500 }
    );
  }
}
