// Only destinations that can be replayed safely after email confirmation.
export function growthIntent(value: unknown) {
  if (typeof value !== "string") return null;
  if (value === "/requests/new" || value === "/interest") return value;
  return /^\/requests\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value) ? value : null;
}

export function signupUrl(path: string) {
  return "/?mode=signup&next=" + encodeURIComponent(growthIntent(path) ?? "/feed") + "#join";
}
