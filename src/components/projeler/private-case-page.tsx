import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { LoginPage } from "@/components/app/login-page";
import { useAppSession } from "@/components/app/session";

export function PrivateCasePage() {
  const session = useAppSession();
  const token = session.status === "signed_in" ? session.session.access_token : null;
  const [content, setContent] = useState<{ token: string; html: string } | null>(null);
  const [failure, setFailure] = useState<{ token: string; denied: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setContent(null);
    setFailure(null);
    void fetch("/api/public/admin/case", {
      method: "POST", headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
    }).then(async (r) => {
      if (!r.ok) {
        if (!controller.signal.aborted) setFailure({ token, denied: r.status === 401 || r.status === 403 });
        return;
      }
      const html = await r.text();
      if (!controller.signal.aborted) setContent({ token, html });
    }).catch(() => { if (!controller.signal.aborted) setFailure({ token, denied: false }); });
    return () => controller.abort();
  }, [token, attempt]);

  if (session.status === "signed_out") return <LoginPage onSignedIn={() => {}} />;
  if (token && content?.token === token) {
    return <iframe key={token} title="QualiFi özel çalışma" srcDoc={content.html} className="block h-dvh w-full border-0" onLoad={(e) => {
      e.currentTarget.contentWindow?.postMessage({ type: "qualifi-private-case", token }, window.location.origin);
    }} />;
  }
  return <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
    <div className="max-w-md text-center">
      {failure?.token === token ? <>
        <h1 className="text-2xl font-semibold">{failure.denied ? "Bu sayfa yalnızca yöneticiye açık" : "Sayfa şu an açılamıyor"}</h1>
        {!failure.denied && <Button className="mt-6" onClick={() => setAttempt((n) => n + 1)}>Tekrar dene</Button>}
        <Button asChild variant="link" className="mt-4"><a href="/app">Hesabıma dön</a></Button>
      </> : <p role="status">Erişim doğrulanıyor…</p>}
    </div>
  </main>;
}