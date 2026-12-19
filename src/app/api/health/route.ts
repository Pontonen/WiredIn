import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function GET() {
  return NextResponse.json({
    status: "ok",
    app: "wired.in",
    version: "1.0.0",
    supabaseConfigured: isSupabaseConfigured(),
  });
}
