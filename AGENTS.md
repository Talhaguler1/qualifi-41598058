<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## QualiFi project workflow

- This is the repository shown in the user's Lovable Git settings:
  `https://github.com/Talhaguler1/qualifi-41598058`, branch `main`.
  The connected project publishes https://qualifilab.com/.
- `Talhaguler1/QualiFi` is the earlier standalone Node/SQLite implementation.
  Preserve both histories. Do not replace this TanStack/Lovable app with that
  application's server or overwrite generated page/database files.
- The user authorized reviewed commits and normal pushes at the end of work and
  wants changes delivered to the live website. Git sync updates the editor;
  verify a separate Lovable publish before claiming the public site changed.
- Read `docs/lovable-storage-setup.md` before changing forms or measurement.
  Current APIs do not have a persistent store. They must not report saved leads
  or accepted events until real persistence succeeds.
- Private owner page: `/admin/leads`; details in `docs/admin-leads-setup.md`.
  Admin API checks remote getUser + confirmed email + app_metadata.qualifi_admin
  strict true. Never authorize using user_metadata or email/name from the client.
  Reads/status writes use user bearer + RLS. Managed schema/role setup and public
  lead/event persistence remain pending; publishing the page does not create them.
- The research goal is page-specific primary CTA clicks. Treat real saved
  waitlist/pilot requests, uploads, bookings and payments as separate outcomes.
  Never send Meta Lead on a button click or failed submission.
- The current requested tracking scope is visits, source, CTA, form steps and
  confirmed requests. Do not add session recordings or heatmaps.
- Preserve TR/EN pages, existing URLs and branding. No live AI/account connection,
  bank endorsement, accuracy or revenue claims without actual implementation/evidence.
- Use an independent read-only 5-second/LIFT reviewer for logical copy/form/CTA
  changes, as the user requested. Source review is not a human comprehension test.
- Run relevant tests and a production build before pushing functional changes.
  No force pushes, secret values, contact lists or request/document data in Git.

## Persistent request architecture
- Validate public submissions against a browser-safe page allowlist before invoking a service-role-only atomic persistence function; duplicate leads never create another operational or visitor outcome.
- Keep admin authorization in both remote Auth verification and RLS backed by protected user_roles plus strict server-managed metadata; grant only contact-status updates.
- Keep document uploads unavailable until private file persistence is implemented; never imply that sample mode stores a document.
- Keep fixed-recipient owner notifications separate from persistence success; the private inbox remains the source of truth when email fails.
- Workspace uploads live in the private `workspace-files` bucket under `<user_id>/`; owner-only RLS plus admin read via `qualifi_is_admin()`. Why: KVKK isolation per user.
- Demo interactions are written only by `/api/demo-interactions` (service role after validation, PII rejection, per-session rate limit); browsers never write that table. Why: untrusted anonymous input.
- Document extraction runs only in `/api/workspace/extract` (owner verified from bearer, service role after ownership check); AI calls go through Lovable AI Gateway Responses with logic in `workspace-extract.server.ts` and injectable deps. Why: keeps the key server-side and logic testable.
- New public tables must REVOKE the default anon/authenticated table rights and grant only what policies need (column-level UPDATE where fields are restricted). Why: default privileges grant ALL.
- Use LISTED_LAB_PROJECTS for project discovery and sitemaps; keep unlisted entries in LAB_PROJECTS for direct URL lookup. Why: one visibility flag prevents hidden projects leaking through other lists.
- Deliver private case code only through the server-only virtual bundle and an authenticated, no-store content endpoint using remote Auth, then either the owner's immutable identity with protected admin-role verification or the server-managed `app_metadata.qualifi_case_viewer` flag on a confirmed account; protect its comments with the same check, and grant the flag only through the Auth admin API. Why: hiding a React page alone leaves its content in public JavaScript chunks, other admins must not gain owner-only access, and invited viewers must not become admins.
