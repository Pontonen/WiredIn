import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "local", messages: [] });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ mode: "local", messages: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Inte inloggad." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("direct_messages")
    .select("id, sender_id, recipient_id, content, read, created_at")
    .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", messages: data ?? [] });
}

export async function POST(request: Request) {
  let body: { recipientId?: unknown; content?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Ogiltig JSON-payload." },
      { status: 400 }
    );
  }

  const recipientId =
    typeof body.recipientId === "string" ? body.recipientId.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";

  if (!recipientId || !content) {
    return NextResponse.json(
      { error: "Mottagare och meddelandetext krävs." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        mode: "local",
        message: {
          id: `dm-${Date.now()}`,
          recipient_id: recipientId,
          content,
          read: false,
          created_at: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase ej tillgänglig." }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Inte inloggad." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("direct_messages")
    .insert({
      sender_id: user.id,
      recipient_id: recipientId,
      content,
    })
    .select("id, sender_id, recipient_id, content, read, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", message: data }, { status: 201 });
}
