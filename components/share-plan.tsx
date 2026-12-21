"use client";

import { measure } from "@/components/growth";
import { useState } from "react";

export function SharePlan({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  const [manual, setManual] = useState("");
  async function share() {
    const url = new URL("/explore/requests/" + id, window.location.origin).href;
    setManual("");
    setMessage("");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Join a session on Withly", url });
        measure("session_shared", id);
        setMessage("Shared.");
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      measure("session_shared", id);
      setMessage("Link copied.");
    } catch {
      setManual(url);
    }
  }
  return <div>
    <button type="button" className="ghost-button" onClick={share}>Share session</button>
    <span role="status">{message}</span>
    {manual && <input aria-label="Copy session link" readOnly value={manual} onFocus={e => e.target.select()} />}
  </div>;
}
