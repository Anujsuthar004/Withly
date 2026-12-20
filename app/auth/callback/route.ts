import { NextResponse } from "next/server";

import { hasSupabaseEnv } from "@/lib/env";
import { growthIntent } from "@/lib/intent";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const raw = requestUrl.searchParams.get("next");
  const intent = growthIntent(raw);
  const nextPath = intent ?? (raw === "/profile" || raw === "/auth/reset-password" ? raw : "/feed");
  // A second device may lack the original PKCE verifier. Require a fresh login.
  const fallback = new URL(intent ? "/?next=" + encodeURIComponent(intent) + "#join" : "/auth/error", requestUrl.origin);
  const code = requestUrl.searchParams.get("code");

  if (requestUrl.searchParams.has("error")) {
    return NextResponse.redirect(new URL("/auth/error", requestUrl.origin));
  }

  if (!hasSupabaseEnv || !code) {
    return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(fallback);
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
}
