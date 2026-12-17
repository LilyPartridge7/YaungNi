import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { SubmittedApplication } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const app: SubmittedApplication = await req.json();
    const supabase = getSupabaseClient();

    if (supabase) {
      await supabase.from("applications").insert({
        id: app.id,
        job_id: app.jobId,
        job_title: app.jobTitle,
        employer: app.employer,
        shared_skill_ids: app.sharedSkillIds,
        coverage_percent: app.coveragePercent,
        submitted_at: app.submittedAt,
        is_simulated: app.isSimulated,
      });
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
