# Section comments

Owner-only, anonymous-or-named comments on private page sections. First used on
`/projeler/ozsanal-case001`. The API requires remote Auth, confirmed email,
protected admin role and the existing owner identity before reads or writes.
Comments publish to the private owner view at once; the owner hides one by
setting `hidden = true` in the table.

- API: `src/routes/api/comments.ts` (GET list, POST new), logic in
  `src/lib/section-comments.server.ts`. Browsers never touch the table: the route
  validates, rejects e-mails, phone numbers and links, rate limits (5 per session
  per 10 min, 30 per page per minute), then writes with the service role.
- UI: `src/components/projeler/ozsanal/Comments.tsx`. Desktop: bubble at each
  section's lower right opens a side panel. Mobile: a bottom bar follows the
  section on screen and opens a bottom sheet.
- Until the table exists, GET returns 503 and the page hides all comment UI.
- To add another page, add its id and section ids to `COMMENT_PAGES`.

## Prompt for Lovable (creates the table)

```
Create a table public.qualifi_section_comments:
- id uuid primary key default gen_random_uuid()
- page_id text not null
- section_id text not null
- session_id uuid not null
- author_name text null, check (author_name is null or char_length(author_name) <= 40)
- body text not null, check (char_length(body) between 2 and 600)
- hidden boolean not null default false
- created_at timestamptz not null default now()
Indexes: (page_id, created_at), (session_id, created_at).
Enable RLS with no policies. REVOKE ALL on the table from anon and authenticated:
only the server (service role) reads and writes it. Do not change any code.
```
