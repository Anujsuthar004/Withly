import { getSupabaseServerClientOrNull } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

import { AdminPage } from "@/components/app/pages/admin-page";
import { getAdminPageState } from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

export default async function AdminRoute() {
  const { adminDashboard, preview } = await getAdminPageState();

  if (!adminDashboard) {
    notFound();
  }

  const db = await getSupabaseServerClientOrNull();
  const summary = await db?.rpc("interest_summary");
  return <>
    <AdminPage dashboard={adminDashboard} preview={preview} />
    <section className="panel"><h2>Session demand</h2>
      {summary?.error ? "Summary unavailable" : summary?.data?.length ? summary.data.map((row: Record<string, string>) => <p key={JSON.stringify(row)}>{row.area} · {row.kind} · {row.preferred_days} · {row.preferred_slot} · {row.members}</p>) : "No preferences yet."}
    </section>
  </>;
}

