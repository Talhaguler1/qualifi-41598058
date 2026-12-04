import { AccountsError, requireAdmin, type AccountsDeps } from "./accounts.server";

export type CaseAuthDeps = Pick<AccountsDeps, "getUser" | "hasAdminRole">;
export const PRIVATE_CASE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  Vary: "Authorization",
};

// Content factory executes only AFTER remote identity and protected role verification.
export async function withPrivateCaseAccess(
  request: Request,
  deps: CaseAuthDeps,
  content: () => Promise<Response>,
): Promise<Response> {
  try {
    await requireAdmin(request, deps);
    const response = await content();
    for (const [key, value] of Object.entries(PRIVATE_CASE_HEADERS)) response.headers.set(key, value);
    return response;
  } catch (error) {
    const status = error instanceof AccountsError ? error.status : 503;
    return Response.json({ error: status === 401 ? "authentication_required" : status === 403 ? "admin_required" : "content_unavailable" }, { status, headers: PRIVATE_CASE_HEADERS });
  }
}