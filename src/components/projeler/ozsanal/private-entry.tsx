import { createRoot } from "react-dom/client";
import { CasePage } from "./CasePage";

// The private document receives a bearer only from its same-origin parent.
const origin = window.parent.location.origin;
window.addEventListener("message", function start(event: MessageEvent) {
  if (event.source !== window.parent || event.origin !== origin) return;
  const data = event.data as { type?: string; token?: string } | null;
  if (data?.type !== "qualifi-private-case" || typeof data.token !== "string") return;
  window.removeEventListener("message", start);
  const token = data.token;
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), origin);
    if (url.origin === origin && url.pathname === "/api/comments") {
      const headers = new Headers(init?.headers);
      headers.set("Authorization", `Bearer ${token}`);
      return originalFetch(input, { ...init, headers });
    }
    return originalFetch(input, init);
  };
  document.addEventListener("click", (e) => {
    const anchor = e.target instanceof Element ? e.target.closest("a") : null;
    if (anchor?.getAttribute("href")?.startsWith("/")) anchor.target = "_top";
  });
  const root = document.getElementById("case-root");
  if (root) createRoot(root).render(<CasePage />);
});