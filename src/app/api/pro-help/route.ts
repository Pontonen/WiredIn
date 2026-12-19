import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "local",
      requests: [],
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ mode: "local", requests: [] });
  }

  const { data, error } = await supabase
    .from("pro_help_requests")
    .select("id, user_id, topic, message, status, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    mode: "supabase",
    requests: data ?? [],
  });
}

export async function POST(request: Request) {
  let body: { topic?: unknown; message?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Ogiltig JSON-payload." },
      { status: 400 }
    );
  }

  const topic = typeof body.topic === "string" ? body.topic.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!topic || !message) {
    return NextResponse.json(
      { error: "Både område och beskrivning krävs." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        mode: "local",
        saved: true,
        request: {
          id: `pro-${Date.now()}`,
          topic,
          message,
          status: "ny",
          created_at: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Kunde inte initiera Supabase-klient." },
      { status: 500 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("pro_help_requests")
    .insert({
      user_id: user?.id ?? null,
      topic,
      message,
      status: "ny",
    })
    .select("id, user_id, topic, message, status, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", saved: true, request: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  let body: { id?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ogiltig JSON-payload." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  const status = typeof body.status === "string" ? body.status.trim() : "";

  if (!id || !["ny", "pågår", "klar"].includes(status)) {
    return NextResponse.json({ error: "Ogiltigt id eller status." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "local", updated: true, id, status });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase ej tillgänglig." }, { status: 500 });
  }

  const { error } = await supabase
    .from("pro_help_requests")
    .update({ status })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", updated: true, id, status });
}
