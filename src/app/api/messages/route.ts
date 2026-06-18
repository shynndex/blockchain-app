import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// ============================================
// GET /api/messages
// List messages between two users
// ============================================
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("user_id");
    const otherId = searchParams.get("other_id");

    if (!userId) {
      return NextResponse.json({ error: "Missing user_id" }, { status: 400 });
    }

    const supabase = await createClient();

    let query = supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true });

    if (otherId) {
      // Get conversation between two users
      query = query.or(
        `and(sender_id.eq.${userId},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${userId})`
      );
    } else {
      // Get all messages involving this user (for conversation list)
      query = query.or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch messages", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ============================================
// POST /api/messages
// Send a new message
// ============================================
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sender_id, receiver_id, content } = body;

    if (!sender_id || !receiver_id || !content) {
      return NextResponse.json(
        { error: "Missing required fields", required: ["sender_id", "receiver_id", "content"] },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase
      .from("messages")
      .insert({ sender_id, receiver_id, content, read: false })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to send message", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
