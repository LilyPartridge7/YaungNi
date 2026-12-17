import { NextRequest, NextResponse } from "next/server";
import { CURATED_TASKS } from "@/lib/catalog";
import { generateGeminiJson } from "@/lib/gemini";
import { getSupabaseClient } from "@/lib/supabase";
import { RubricCriterion, SkillPassportEntry } from "@/lib/types";

interface EvalAiResponse {
  rubricScores: number[];
  strengths: string[];
  improvementTip: string;
}

function buildDeterministicEval(
  submission: string,
  task: (typeof CURATED_TASKS)[number]
): EvalAiResponse {
  const lower = submission.toLowerCase();
  const hasPrice = /\d[\d,]*\s*(mmk|ks|ကျပ်)/i.test(submission) || /\d{4,}/.test(submission);
  const hasOrderCta =
    /(order|pre-order|messenger|dm|reserve|deliver|မှာယူ|ပို့|မနက်ဖြန်|total|paid|cod)/i.test(
      lower
    );
  const goodLength = submission.trim().length >= 35;

  const ratios = [
    hasPrice ? 0.93 : 0.7,
    goodLength ? 0.92 : 0.72,
    hasOrderCta ? 0.9 : 0.65,
    hasPrice && hasOrderCta ? 0.92 : 0.74,
  ];

  const rubricScores = task.rubricTemplate.map((item, i) =>
    Math.min(item.max, Math.max(1, Math.round(item.max * (ratios[i] ?? 0.85))))
  );

  const strengths: string[] = [];
  if (hasPrice) strengths.push("Clear MMK pricing / numeric details included");
  if (hasOrderCta) strengths.push("Clear next step or delivery detail for the customer");
  if (goodLength) strengths.push("Natural, concise, customer-friendly phrasing");
  if (strengths.length === 0) {
    strengths.push("Good start—clear intent to communicate with the customer");
  }

  const improvementTip = !hasPrice
    ? "Include the exact MMK price and item quantity so customers do not have to ask again."
    : !hasOrderCta
    ? "Add a clear call-to-action (such as pre-order cutoff time or Messenger reply prompt)."
    : "Consider mentioning limited daily batches or delivery time window to encourage faster orders.";

  return { rubricScores, strengths, improvementTip };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { taskId, submission, demoMode } = body;

    const task = CURATED_TASKS.find((t) => t.id === taskId) ?? CURATED_TASKS[1];
    const cleanSubmission = String(submission || "").trim();

    if (cleanSubmission.length < 10) {
      return NextResponse.json(
        { error: "Please write at least a short sentence before submitting." },
        { status: 400 }
      );
    }

    let evalData: EvalAiResponse | null = null;
    let source: "gemini" | "demo_fallback" = "demo_fallback";

    if (!demoMode) {
      const rubricDesc = task.rubricTemplate
        .map((r, i) => `${i + 1}. ${r.criterion} (max ${r.max})`)
        .join("\n");

      const aiRes = await generateGeminiJson<EvalAiResponse>(
        `You are an objective, encouraging rubric evaluator for YAUNG NI's Independent Assessment.
Return ONLY valid JSON with:
- rubricScores: array of ${task.rubricTemplate.length} integers, each between 0 and its rubric max.
- strengths: array of 2 concise strings praising specific elements in the submission.
- improvementTip: 1 specific, actionable suggestion.
Never claim this is a formal certification or job guarantee.`,
        `Task: ${task.title}
Prompt: ${task.assessmentPrompt}
Rubric:
${rubricDesc}

Learner Submission:
"""
${cleanSubmission}
"""`
      );

      if (
        aiRes &&
        Array.isArray(aiRes.rubricScores) &&
        aiRes.rubricScores.length === task.rubricTemplate.length
      ) {
        evalData = aiRes;
        source = "gemini";
      }
    }

    if (!evalData) {
      evalData = buildDeterministicEval(cleanSubmission, task);
      source = "demo_fallback";
    }

    const rubric: RubricCriterion[] = task.rubricTemplate.map((item, idx) => {
      const raw = Number(evalData!.rubricScores[idx]);
      const safeScore = Number.isFinite(raw)
        ? Math.min(item.max, Math.max(0, Math.round(raw)))
        : Math.round(item.max * 0.8);
      return {
        criterion: item.criterion,
        criterionMy: item.criterionMy,
        score: safeScore,
        max: item.max,
      };
    });

    const totalScore = rubric.reduce((sum, r) => sum + r.score, 0);
    const passed = totalScore >= 70;

    const entry: SkillPassportEntry = {
      id: `pass-${Date.now()}`,
      skillId: task.skillId,
      taskTitle: task.title,
      taskTitleMy: task.titleMy,
      mode: "independent_assessment",
      submittedSample: cleanSubmission,
      score: totalScore,
      passed,
      rubric,
      strengths: evalData.strengths.slice(0, 3),
      improvementTip: evalData.improvementTip,
      evidenceLabel: "AI-assessed practice evidence",
      assessedAt: new Date().toISOString().slice(0, 10),
      source,
    };

    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        await supabase.from("skill_passport_entries").insert({
          id: entry.id,
          skill_id: entry.skillId,
          task_title: entry.taskTitle,
          task_title_my: entry.taskTitleMy,
          submitted_sample: entry.submittedSample,
          score: entry.score,
          passed: entry.passed,
          rubric: entry.rubric,
          strengths: entry.strengths,
          improvement_tip: entry.improvementTip,
          evidence_label: entry.evidenceLabel,
          assessed_at: entry.assessedAt,
          source: entry.source,
        });
      } catch (dbErr) {
        console.warn("[Supabase passport insert skipped]", dbErr);
      }
    }

    return NextResponse.json(entry);
  } catch (error) {
    console.error("[/api/evaluate]", error);
    return NextResponse.json(
      { error: "Evaluation failed. Please retry." },
      { status: 500 }
    );
  }
}
