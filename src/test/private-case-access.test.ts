import { describe, expect, it, vi } from "vitest";
import { withPrivateCaseAccess, PRIVATE_CASE_OWNER_ID, type CaseAuthDeps } from "@/lib/private-case.server";

const admin = { id: PRIVATE_CASE_OWNER_ID, email_confirmed_at: "2026-12-04", app_metadata: { qualifi_admin: true } };
const request = (token = "valid") => new Request("https://qualifilab.com/api/public/admin/case", { method: "POST", ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}) });
const deps = (): CaseAuthDeps => ({ getUser: vi.fn().mockResolvedValue(admin), hasAdminRole: vi.fn().mockResolvedValue(true) });
const content = () => Promise.resolve(new Response("private-case-content"));

describe("admin-only private case and comments", () => {
  it("never delivers content to an anonymous visitor", async () => {
    const load = vi.fn(content);
    expect((await withPrivateCaseAccess(request(""), deps(), load)).status).toBe(401);
    expect(load).not.toHaveBeenCalled();
  });
  it("denies invalid bearer tokens", async () => {
    const d = deps(); d.getUser = vi.fn().mockResolvedValue(null);
    const load = vi.fn(content);
    expect((await withPrivateCaseAccess(request(), d, load)).status).toBe(401);
    expect(load).not.toHaveBeenCalled();
  });
  it("never delivers content to a normal signed-in user", async () => {
    const d = deps(); d.getUser = vi.fn().mockResolvedValue({ ...admin, app_metadata: {}, user_metadata: { qualifi_admin: true } });
    const load = vi.fn(content);
    expect((await withPrivateCaseAccess(request(), d, load)).status).toBe(403);
    expect(load).not.toHaveBeenCalled();
  });
  it("requires the protected admin role as well as server-managed metadata", async () => {
    const d = deps(); d.hasAdminRole = vi.fn().mockResolvedValue(false);
    const load = vi.fn(content);
    expect((await withPrivateCaseAccess(request(), d, load)).status).toBe(403);
    expect(load).not.toHaveBeenCalled();
  });
  it("requires a confirmed email", async () => {
    const d = deps(); d.getUser = vi.fn().mockResolvedValue({ ...admin, email_confirmed_at: null });
    expect((await withPrivateCaseAccess(request(), d, content)).status).toBe(403);
  });
  it("denies another administrator because the case is owner-only", async () => {
    const d = deps(); d.getUser = vi.fn().mockResolvedValue({ ...admin, id: "another-admin" });
    const load = vi.fn(content);
    expect((await withPrivateCaseAccess(request(), d, load)).status).toBe(403);
    expect(load).not.toHaveBeenCalled();
  });
  it("lets a confirmed account the server marked as an invited viewer open the case", async () => {
    const d = deps(); d.getUser = vi.fn().mockResolvedValue({ id: "guest", email_confirmed_at: "2026-12-11", app_metadata: { qualifi_role: "blank", qualifi_case_viewer: true } });
    d.hasAdminRole = vi.fn().mockResolvedValue(false);
    expect((await withPrivateCaseAccess(request(), d, content)).status).toBe(200);
  });
  it("ignores a viewer flag the user could set themselves or an unconfirmed viewer", async () => {
    const d = deps(); d.hasAdminRole = vi.fn().mockResolvedValue(false);
    d.getUser = vi.fn().mockResolvedValue({ id: "guest", email_confirmed_at: "2026-12-11", app_metadata: {}, user_metadata: { qualifi_case_viewer: true } });
    expect((await withPrivateCaseAccess(request(), d, content)).status).toBe(403);
    d.getUser = vi.fn().mockResolvedValue({ id: "guest", email_confirmed_at: null, app_metadata: { qualifi_case_viewer: true } });
    expect((await withPrivateCaseAccess(request(), d, content)).status).toBe(403);
    d.getUser = vi.fn().mockResolvedValue({ id: "guest", email_confirmed_at: "2026-12-11", app_metadata: { qualifi_case_viewer: "true" } });
    expect((await withPrivateCaseAccess(request(), d, content)).status).toBe(403);
  });
  it("delivers content only after verifying the administrator and never caches it", async () => {
    const response = await withPrivateCaseAccess(request(), deps(), content);
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("private-case-content");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  });
});