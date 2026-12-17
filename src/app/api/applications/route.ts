import { NextRequest, NextResponse } from "next/server";
import { SKILL_LABELS } from "@/lib/catalog";
import { rateLimit } from "@/lib/rateLimit";
import { getSupabaseAdmin } from "@/lib/supabase";
import { SkillId, SubmittedApplication } from "@/lib/types";

const VALID_SKILLS = new Set<string>(Object.keys(SKILL_LABELS));

export async function POST(req: NextRequest) {
  if (!rateLimit(req)) {
    return NextResponse.json(
      { error: "Too many requests, please slow down." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const jobId = String(body.jobId ?? "").trim().slice(0, 80);
    const jobTitle = String(body.jobTitle ?? "").trim().slice(0, 120);
    const employer = String(body.employer ?? "").trim().slice(0, 100);
    if (!jobId || !jobTitle) {
      return NextResponse.json(
        { error: "Missing job details." },
        { status: 400 }
      );
    }

    const sharedSkillIds = (
      Array.isArray(body.sharedSkillIds) ? body.sharedSkillIds : []
    ).filter((s: unknown): s is SkillId => typeof s === "string" && VALID_SKILLS.has(s));

    const rawCoverage = Number(body.coveragePercent);
    const coveragePercent = Number.isFinite(rawCoverage)
      ? Math.min(100, Math.max(0, Math.round(rawCoverage)))
      : 0;

    const app: SubmittedApplication = {
      id: `app-${crypto.randomUUID()}`,
      jobId,
      jobTitle,
      employer: employer || "Sample SME",
      sharedSkillIds,
      coveragePercent,
      submittedAt: String(body.submittedAt ?? new Date().toISOString().slice(0, 16)).slice(0, 40),
      isSimulated: true,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from("applications").insert({
        id: app.id,
        job_id: app.jobId,
        job_title: app.jobTitle,
        employer: app.employer,
        shared_skill_ids: app.sharedSkillIds,
        coverage_percent: app.coveragePercent,
        submitted_at: app.submittedAt,
        is_simulated: app.isSimulated,
      });

      if (error) {
        console.error("[POST /api/applications supabase]", error);
        return NextResponse.json(
          { error: "Could not save application." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      application: app,
      storage: supabase ? "supabase" : "local_seed",
    });
  } catch (err) {
    console.error("[POST /api/applications]", err);
    return NextResponse.json(
      { error: "Could not save application." },
      { status: 500 }
    );
  }
}
