CREATE TABLE public.qualifi_section_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id text NOT NULL,
  section_id text NOT NULL,
  session_id uuid NOT NULL,
  author_name text NULL CHECK (author_name IS NULL OR char_length(author_name) <= 40),
  body text NOT NULL CHECK (char_length(body) BETWEEN 2 AND 600),
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON TABLE public.qualifi_section_comments TO service_role;
REVOKE ALL ON TABLE public.qualifi_section_comments FROM PUBLIC, anon, authenticated;
ALTER TABLE public.qualifi_section_comments ENABLE ROW LEVEL SECURITY;
CREATE INDEX qualifi_section_comments_page_created_idx ON public.qualifi_section_comments (page_id, created_at);
CREATE INDEX qualifi_section_comments_session_created_idx ON public.qualifi_section_comments (session_id, created_at);