// Campaign codes are finite. Never forward raw query strings or user-entered terms.
export const codes = {
  utm_source: ["instagram","reddit","whatsapp","youtube","facebook","discord","college","partner","linkedin","google"],
  utm_medium: ["organic_social","social","community","referral","organic","email","bio"],
  utm_campaign: ["mmr01","mmr_launch","mumbai_launch"],
  utm_content: ["host_a","host_b","join_a","join_b","bio","reel_a","reel_b","story"],
  utm_term: ["work","study","coffee","focus","coworking"],
};

export function campaign(input: unknown): Record<string,string> {
  if (!input || typeof input !== "object") return {};
  const result: Record<string,string> = {};
  for (const [key, allowed] of Object.entries(codes)) {
    const value = (input as Record<string,unknown>)[key];
    if (typeof value === "string" && allowed.includes(value.toLowerCase())) result[key] = value.toLowerCase();
  }
  return result;
}

export const uiEvents = ["landing_view","empty_state_view","session_view","host_cta_clicked","join_cta_clicked","signup_started","session_creation_started","session_shared","interest_started","day7_return"] as const;
