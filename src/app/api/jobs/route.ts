import { NextRequest, NextResponse } from "next/server";
import { INITIAL_JOBS, SKILL_LABELS } from "@/lib/catalog";
import { rateLimit } from "@/lib/rateLimit";
import { screenListing } from "@/lib/screening";
import { getSupabaseAdmin, getSupabaseClient } from "@/lib/supabase";
import { DeviceType, JobListing, SkillId } from "@/lib/types";

const VALID_SKILLS = new Set<string>(Object.keys(SKILL_LABELS));

export async function GET() {
  try {
    const supabase = getSupabaseAdmin() ?? getSupabaseClient();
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
      jobs: [
        ...mapped,
        ...INITIAL_JOBS.filter((j) => !mapped.some((m) => m.id === j.id)),
      ],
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

    const title = String(body.title ?? "").trim().slice(0, 120);
    const titleMy = String(body.titleMy ?? title).trim().slice(0, 120);
    const employer =
      String(body.employer ?? "Women-Owned SME (Sample)").trim().slice(0, 100) ||
      "Women-Owned SME (Sample)";
    const duties = String(body.duties ?? "").trim().slice(0, 1500);
    const pay = String(body.statedPay ?? "").trim().slice(0, 80);
    const schedule =
      String(body.schedule ?? "Remote • Flexible").trim().slice(0, 100) ||
      "Remote • Flexible";
    const workType = body.workType === "part_time" ? "part_time" : "remote";
    const deviceRequired: DeviceType =
      body.deviceRequired === "laptop" ? "laptop" : "smartphone";
    const employerType =
      body.employerType === "verified_sme" ? "verified_sme" : "women_owned_sme";

    const skills = (
      Array.isArray(body.requiredSkillIds) ? body.requiredSkillIds : []
    ).filter((s: unknown): s is SkillId => typeof s === "string" && VALID_SKILLS.has(s));

    if (!title || !duties) {
      return NextResponse.json(
        { error: "Title and duties are required." },
        { status: 400 }
      );
    }
    if (skills.length === 0) {
      return NextResponse.json(
        { error: "Pick at least one required skill." },
        { status: 400 }
      );
    }

    // Server ALWAYS runs screening — never trust client-supplied screeningStatus
    const screening = await screenListing(
      title,
      duties,
      pay,
      Boolean(body.demoMode)
    );
    if (screening.decision === "rejected") {
      return NextResponse.json(
        { error: "Listing violates the zero-fee policy.", screening },
        { status: 422 }
      );
    }

    const job: JobListing = {
      id: `job-${crypto.randomUUID()}`,
      title,
      titleMy,
      employer,
      employerType,
      verificationLabel:
        String(
          body.verificationLabel ?? "Sample Verified Women-Owned SME (Demo)"
        ).slice(0, 80),
      screeningStatus: screening.decision,
      screeningLabel: screening.statusLabel,
      schedule,
      workType,
      deviceRequired,
      statedPay: pay || "120,000 MMK / month (illustrative)",
      duties,
      requiredSkillIds: skills,
      isSampleListing: false,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from("jobs").insert({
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

      if (error) {
        console.error("[POST /api/jobs supabase]", error);
        return NextResponse.json(
          { error: "Could not save job." },
          { status: 500 }
        );
      }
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
