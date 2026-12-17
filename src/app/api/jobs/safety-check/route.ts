import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rateLimit";
import { screenListing } from "@/lib/screening";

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
    const description = String(body.description ?? "").trim().slice(0, 1500);
    const pay = String(body.pay ?? "").trim().slice(0, 80);
    const demoMode = Boolean(body.demoMode);

    if (!title || !description) {
      return NextResponse.json(
        { error: "Please provide both a job title and description." },
        { status: 400 }
      );
    }

    const result = await screenListing(title, description, pay, demoMode);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[/api/jobs/safety-check]", error);
    return NextResponse.json(
      { error: "Safety check failed. Please retry." },
      { status: 500 }
    );
  }
}
