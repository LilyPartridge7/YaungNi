import { NextRequest, NextResponse } from "next/server";
import { CURATED_TASKS } from "@/lib/catalog";
import { generateGeminiJson } from "@/lib/gemini";

interface RoadmapAiResponse {
  niniGreetingEn: string;
  niniGreetingMy: string;
  pacingTipEn: string;
  pacingTipMy: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const dailyTotalMinutes = Number(body.dailyTotalMinutes) || 60;
    const uninterruptedBlockMinutes = Number(body.uninterruptedBlockMinutes) || 15;
    const device = body.device === "laptop" ? "laptop" : "smartphone";
    const demoMode = Boolean(body.demoMode);

    const blocksPerDay = Math.max(
      1,
      Math.floor(dailyTotalMinutes / uninterruptedBlockMinutes)
    );

    const fallback: RoadmapAiResponse = {
      niniGreetingEn: `Welcome back! With ${blocksPerDay} calm ${uninterruptedBlockMinutes}-minute block${blocksPerDay > 1 ? "s" : ""} a day on your ${device}, you can steadily complete this beginner Online Shop Assistant track without rushing.`,
      niniGreetingMy: `ကြိုဆိုပါတယ်! တစ်နေ့လျှင် ${uninterruptedBlockMinutes} မိနစ်စာ အချိန်ပိုင်း ${blocksPerDay} ကြိမ်ဖြင့် မိမိဖုန်းမှတစ်ဆင့် အခြေခံ Online Shop Assistant သင်ခန်းစာများကို စိတ်အေးလက်အေး လေ့လာနိုင်ပါတယ်။`,
      pacingTipEn:
        "14 days × 15 minutes (3.5 hours total) prepares you for beginner micro-tasks—pause anytime when family needs you, with zero penalty.",
      pacingTipMy:
        "၁၄ ရက် × ၁၅ မိနစ် (စုစုပေါင်း ၃ နာရီခွဲ) သည် အခြေခံအချိန်ပိုင်းအလုပ်ငယ်များအတွက် လက်တွေ့ပြင်ဆင်မှုဖြစ်ပြီး မိသားစုကိစ္စရှိပါက အချိန်မရွေး ခေတ္တနားနိုင်ပါသည်။",
    };

    if (demoMode) {
      return NextResponse.json({
        trackTitle: "SME Online Shop & Social Media Assistant (14-Day Beginner Track)",
        blocksPerDay,
        tasks: CURATED_TASKS,
        ...fallback,
        source: "demo_fallback",
      });
    }

    const aiResult = await generateGeminiJson<RoadmapAiResponse>(
      `You are NiNi, the warm, honest mascot mentor for YAUNG NI (a women's micro-learning platform in Myanmar).
Return ONLY valid JSON with keys: niniGreetingEn, niniGreetingMy, pacingTipEn, pacingTipMy.
Be encouraging, realistic (never promise guaranteed income or jobs), and respect unpaid caregiving & rest.`,
      `User constraints: ${dailyTotalMinutes} total mins/day in ${uninterruptedBlockMinutes}-min uninterrupted blocks, using a ${device}. Track: 14-day beginner SME Online Shop & Social Media Assistant (3.5 hours total). Write a brief, warm greeting and pacing tip in English and natural Burmese.`
    );

    return NextResponse.json({
      trackTitle: "SME Online Shop & Social Media Assistant (14-Day Beginner Track)",
      blocksPerDay,
      tasks: CURATED_TASKS,
      ...(aiResult ?? fallback),
      source: aiResult ? "gemini" : "demo_fallback",
    });
  } catch (error) {
    console.error("[/api/roadmap]", error);
    return NextResponse.json(
      { error: "Could not personalize roadmap. Please retry." },
      { status: 500 }
    );
  }
}
