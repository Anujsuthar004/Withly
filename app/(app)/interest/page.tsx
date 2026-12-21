import { getSupabaseServerClientOrNull } from "@/lib/supabase/server";
import { InterestForm } from "./form";

export default async function Interest() {
  const db = await getSupabaseServerClientOrNull();
  const result = await db?.from("session_interest").select("locality,activity,days,slot").maybeSingle();
  return <section className="panel" style={{ maxWidth: 600, margin: "24px auto" }}>
    <p className="kicker">MUMBAI &amp; MMR</p>
    <h1>Register interest</h1>
    <p>Help us plan sessions nearby. We use your account and preferences to count local demand. No alerts or public listing. Edit or withdraw here from Account.</p>
    {result?.error ? <p role="alert">Preferences are temporarily unavailable.</p> :
      <InterestForm current={result?.data} disabled={!db} />}
  </section>;
}
