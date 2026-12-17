import { NextRequest, NextResponse } from "next/server";
import { runDeterministicSafetyRules } from "@/lib/catalog";
import { generateGeminiJson } from "@/lib/gemini";
import { SafetyCheckResult } from "@/lib/types";

interface AiRiskResponse {
  decision: "review_required" | "screening_passed";
  aiContextualFlags: string[];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const pay = String(body.pay || "").trim();
    const demoMode = Boolean(body.demoMode);

    if (!title || !description) {
      return NextResponse.json(
        { error: "Please provide both a job title and description." },
        { status: 400 }
      );
    }

    // 1. Deterministic Hard Rule Layer (ALWAYS runs first)
    const deterministicBlock = runDeterministicSafetyRules(title, description, pay);
    if (deterministicBlock) {
      return NextResponse.json(deterministicBlock);
    }

    // 2. Ambiguous heuristic check for demo fallback
    const combined = `${title} ${description} ${pay}`.toLowerCase();
    const suspiciousHeuristics: string[] = [];
    if (/telegram|whatsapp|dm privately/i.test(combined)) {
      suspiciousHeuristics.push("Redirects applicants to off-platform private messaging.");
    }
    if (/easy money|500,000 mmk\/day|no skill needed.*high pay/i.test(combined)) {
      suspiciousHeuristics.push("Unusually high pay claim for minimal duties—requires human review.");
    }

    if (demoMode) {
      if (suspiciousHeuristics.length > 0) {
        const reviewRes: SafetyCheckResult = {
          decision: "review_required",
          deterministicViolations: [],
          aiContextualFlags: suspiciousHeuristics,
          statusLabel: "Held for Review — Potential Risk Flags",
          statusLabelMy: "ပြန်လည်စစ်ဆေးရန် ဆိုင်းငံ့ထားသည်",
          disclaimer:
            "Automated screening reduces exposure to suspicious listings; it does not guarantee job safety.",
          source: "demo_fallback",
        };
        return NextResponse.json(reviewRes);
      }

      const passRes: SafetyCheckResult = {
        decision: "screening_passed",
        deterministicViolations: [],
        aiContextualFlags: [],
        statusLabel: "Screening Passed — No Flagged Issue Detected",
        statusLabelMy: "စိစစ်မှုအောင်မြင်ပြီး — သံသယဖြစ်ဖွယ်အချက် မတွေ့ရှိပါ",
        disclaimer:
          "Automated screening reduces exposure to suspicious listings; it does not guarantee job safety.",
        source: "demo_fallback",
      };
      return NextResponse.json(passRes);
    }

    // 3. AI Contextual Risk Layer (Gemini)
    const aiRes = await generateGeminiJson<AiRiskResponse>(
      `You are a job listing risk screener for YAUNG NI (a women's flexible remote micro-job platform in Myanmar).
Return ONLY valid JSON with:
- decision: "review_required" (if vague duties, unrealistic pay, off-platform Telegram/WhatsApp pressure, or personal data requests) OR "screening_passed" (if clear remote micro-job duties, reasonable pay, no red flags).
- aiContextualFlags: array of short risk reasons (empty array if screening_passed).`,
      `Job Title: ${title}\nStated Pay: ${pay}\nDuties/Description: ${description}`
    );

    const decision =
      aiRes?.decision === "review_required" || suspiciousHeuristics.length > 0
        ? "review_required"
        : "screening_passed";

    const flags = aiRes?.aiContextualFlags?.length
      ? aiRes.aiContextualFlags
      : suspiciousHeuristics;

    const finalRes: SafetyCheckResult = {
      decision,
      deterministicViolations: [],
      aiContextualFlags: flags,
      statusLabel:
        decision === "screening_passed"
          ? "Screening Passed — No Flagged Issue Detected"
          : "Held for Review — Potential Risk Flags",
      statusLabelMy:
        decision === "screening_passed"
          ? "စိစစ်မှုအောင်မြင်ပြီး — သံသယဖြစ်ဖွယ်အချက် မတွေ့ရှိပါ"
          : "ပြန်လည်စစ်ဆေးရန် ဆိုင်းငံ့ထားသည်",
      disclaimer:
        "Automated screening reduces exposure to suspicious listings; it does not guarantee job safety.",
      source: aiRes ? "gemini" : "demo_fallback",
    };

    return NextResponse.json(finalRes);
  } catch (error) {
    console.error("[/api/jobs/safety-check]", error);
    return NextResponse.json(
      { error: "Safety check failed. Please retry." },
      { status: 500 }
    );
  }
}
