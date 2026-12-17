import { NextRequest, NextResponse } from "next/server";
import { LATEST_CREATIONS } from "@/lib/catalog";
import { getSupabaseClient } from "@/lib/supabase";
import { CommunityCreation } from "@/lib/types";

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({
        creations: LATEST_CREATIONS,
        storage: "local_seed",
      });
    }

    const { data, error } = await supabase
      .from("creations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) {
      return NextResponse.json({
        creations: LATEST_CREATIONS,
        storage: "local_seed",
      });
    }

    const mapped: CommunityCreation[] = data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      title: row.title,
      titleMy: row.title_my || row.title,
      creator: row.creator_name,
      price: row.price_or_tag,
      tag: row.category,
      caption: row.caption,
      emoji: row.emoji || "✨",
      createdAt: row.created_at
        ? new Date(row.created_at).toLocaleDateString()
        : "Recently",
      reactions: { heart: 1, bloom: 0, spark: 0 },
      isFromSupabase: true,
    }));

    return NextResponse.json({
      creations: [
        ...mapped,
        ...LATEST_CREATIONS.filter((c) => !mapped.some((m) => m.id === c.id)),
      ],
      storage: "supabase",
    });
  } catch (err) {
    console.warn("[GET /api/creations fallback]", err);
    return NextResponse.json({
      creations: LATEST_CREATIONS,
      storage: "local_seed",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const item: CommunityCreation = await req.json();
    return NextResponse.json({
      creation: item,
      storage: "local_or_client",
    });
  } catch (err) {
    console.error("[POST /api/creations]", err);
    return NextResponse.json({ error: "Could not create post." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const item: Partial<CommunityCreation> & { id: string } = await req.json();
    return NextResponse.json({
      creation: item,
      storage: "local_or_client",
    });
  } catch (err) {
    console.error("[PATCH /api/creations]", err);
    return NextResponse.json({ error: "Could not update post." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing post id." }, { status: 400 });
    }
    return NextResponse.json({ deletedId: id, ok: true });
  } catch (err) {
    console.error("[DELETE /api/creations]", err);
    return NextResponse.json({ error: "Could not delete post." }, { status: 500 });
  }
}
