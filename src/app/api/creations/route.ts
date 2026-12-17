import { NextResponse } from "next/server";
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
