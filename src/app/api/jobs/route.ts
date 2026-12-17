import { NextRequest, NextResponse } from "next/server";
import { INITIAL_JOBS } from "@/lib/catalog";
import { getSupabaseClient } from "@/lib/supabase";
import { JobListing, SkillId } from "@/lib/types";

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({
        jobs: INITIAL_JOBS,
        storage: "local_seed",
      });
    }

    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return NextResponse.json({
        jobs: INITIAL_JOBS,
        storage: "local_seed",
      });
    }

    const mapped: JobListing[] = data.map((row) => ({
      id: row.id,
      title: row.title,
      titleMy: row.title_my,
      employer: row.employer,
      employerType: row.employer_type,
      verificationLabel: row.verification_label,
      screeningStatus: row.screening_status,
      screeningLabel: row.screening_label,
      schedule: row.schedule,
      workType: row.work_type,
      deviceRequired: row.device_required,
      statedPay: row.stated_pay,
      duties: row.duties,
      requiredSkillIds: (row.required_skill_ids ?? []) as SkillId[],
      isSampleListing: Boolean(row.is_sample_listing),
    }));

    return NextResponse.json({
      jobs: [...mapped, ...INITIAL_JOBS.filter((j) => !mapped.some((m) => m.id === j.id))],
      storage: "supabase",
    });
  } catch (err) {
    console.warn("[GET /api/jobs fallback]", err);
    return NextResponse.json({
      jobs: INITIAL_JOBS,
      storage: "local_seed",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const job: JobListing = await req.json();
    const supabase = getSupabaseClient();

    if (supabase) {
      await supabase.from("jobs").insert({
        id: job.id,
        title: job.title,
        title_my: job.titleMy,
        employer: job.employer,
        employer_type: job.employerType,
        verification_label: job.verificationLabel,
        screening_status: job.screeningStatus,
        screening_label: job.screeningLabel,
        schedule: job.schedule,
        work_type: job.workType,
        device_required: job.deviceRequired,
        stated_pay: job.statedPay,
        duties: job.duties,
        required_skill_ids: job.requiredSkillIds,
        is_sample_listing: job.isSampleListing,
      });
    }

    return NextResponse.json({
      job,
      storage: supabase ? "supabase" : "local_seed",
    });
  } catch (err) {
    console.error("[POST /api/jobs]", err);
    return NextResponse.json(
      { error: "Could not save job." },
      { status: 500 }
    );
  }
}
