import { AccountsError, type AccountsDeps } from "./accounts.server";
import { CASE_VIEWER_KEY } from "./accounts";
import { createClient } from "@supabase/supabase-js";

export type CaseAuthDeps = Pick<AccountsDeps, "getUser" | "hasAdminRole">;
// Existing owner account, not a client-supplied email or editable profile field.
export const PRIVATE_CASE_OWNER_ID = "f8a63b29-4ebf-48a8-a48a-18ca6cee2e6b";
export const PRIVATE_CASE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  Vary: "Authorization",
};

/** Who may open the private case: the owner-admin, or an account the server marked as an invited viewer.
 * Both are read from the remotely verified user; nothing the browser sends can grant access. */
export async function authorizeCaseAccess(request: Request, deps: CaseAuthDeps) {
  const match = /^Bearer ([^\s]{1,8192})$/.exec(request.headers.get("Authorization") ?? "");
  if (!match?.[1]) throw new AccountsError(401, "authentication_required");
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) throw new AccountsError(403, "origin_not_allowed");
  const user = await deps.getUser(match[1]);
  if (!user?.id) throw new AccountsError(401, "authentication_required");
  if (!user.email_confirmed_at) throw new AccountsError(403, "admin_required");
  if (user.app_metadata?.[CASE_VIEWER_KEY] === true) return user;
  if (user.id !== PRIVATE_CASE_OWNER_ID || user.app_metadata?.["qualifi_admin"] !== true) throw new AccountsError(403, "admin_required");
  if (!(await deps.hasAdminRole(user.id))) throw new AccountsError(403, "admin_required");
  return user;
}

// Content factory executes only AFTER remote identity and access verification.
export async function withPrivateCaseAccess(
  request: Request,
  deps: CaseAuthDeps,
  content: () => Promise<Response>,
): Promise<Response> {
  try {
    await authorizeCaseAccess(request, deps);
    const response = await content();
    for (const [key, value] of Object.entries(PRIVATE_CASE_HEADERS)) response.headers.set(key, value);
    return response;
  } catch (error) {
    const status = error instanceof AccountsError ? error.status : 503;
    return Response.json({ error: status === 401 ? "authentication_required" : status === 403 ? "admin_required" : "content_unavailable" }, { status, headers: PRIVATE_CASE_HEADERS });
  }
}

// Called only inside server handlers. Authorization reads use the caller and RLS,
// never a privileged client to decide whether the caller is an administrator.
export async function withCaseRequest(request: Request, content: () => Promise<Response>) {
  const match = /^Bearer ([^\s]{1,8192})$/.exec(request.headers.get("Authorization") ?? "");
  const token = match?.[1];
  if (!token) return Response.json({ error: "authentication_required" }, { status: 401, headers: PRIVATE_CASE_HEADERS });
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return Response.json({ error: "content_unavailable" }, { status: 503, headers: PRIVATE_CASE_HEADERS });
  const client = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return withPrivateCaseAccess(request, {
    async getUser() {
      const { data, error } = await client.auth.getUser(token);
      return error ? null : data.user;
    },
    async hasAdminRole(userId) {
      const { data, error } = await client.from("user_roles").select("user_id").eq("user_id", userId).eq("role", "admin").maybeSingle();
      if (error) throw error;
      return Boolean(data);
    },
  }, content);
}