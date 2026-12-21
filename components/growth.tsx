"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { campaign, uiEvents } from "@/lib/growth";
import { hasSupabaseEnv } from "@/lib/env";

export function sourceCodes() {
  try { return campaign(JSON.parse(sessionStorage.getItem("withly-source") ?? "{}")); }
  catch { return {}; }
}

export function measure(event: typeof uiEvents[number], scope = "") {
  if (!hasSupabaseEnv || navigator.doNotTrack === "1") return;
  try {
    const key = "withly:" + event + scope;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    void fetch("/api/growth", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({event, campaign: sourceCodes()}) }).catch(() => {});
  } catch { /* Optional measurement must not interrupt navigation. */ }
}

export function Growth() {
  const path = usePathname();
  useEffect(() => {
    if (!hasSupabaseEnv || navigator.doNotTrack === "1") return;
    try {
      const tags = campaign(Object.fromEntries(new URLSearchParams(location.search)));
      if (Object.keys(tags).length && !sessionStorage.getItem("withly-source"))
        sessionStorage.setItem("withly-source", JSON.stringify(tags));
    } catch { return; }
    if (path === "/") measure("landing_view");
    if (path === "/requests/new") measure("session_creation_started");
    if (path === "/interest") measure("interest_started");
    if (/^\/(feed|requests|inbox|sessions|account|profile|interest|alerts)(\/|$)/.test(path))
      measure("day7_return", new Date().toISOString().slice(0,10));
    function click(e: MouseEvent) {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!link || link.origin !== location.origin) return;
      const url = new URL(link.href);
      if (url.searchParams.get("mode") !== "signup") return;
      const next = url.searchParams.get("next");
      if (next === "/requests/new") measure("host_cta_clicked");
      else if (next?.startsWith("/requests/")) measure("join_cta_clicked", next);
    }
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [path]);
  return <Analytics beforeSend={event => {
    if (navigator.doNotTrack === "1") return null;
    const url = new URL(event.url, location.origin);
    if (url.pathname.startsWith("/auth/")) return null;
    return { ...event, url: url.origin + url.pathname.replace(/[a-f0-9-]{36}/gi, "session") };
  }} />;
}

export function ViewEvent({ name }: { name: "empty_state_view" | "session_view" }) {
  useEffect(() => { measure(name, location.pathname); }, [name]);
  return null;
}
