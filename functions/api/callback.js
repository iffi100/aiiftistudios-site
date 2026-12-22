// Step 2 of the /admin sign-in (Cloudflare Pages Function, served at /api/callback).
// GitHub sends the user back here; we swap the one-time code for a token and hand it
// to the dashboard window (Decap CMS) that opened the login popup.
// Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Cloudflare's Variables and Secrets.
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = /(?:^|;\s*)oauth_state=([^;]+)/.exec(request.headers.get("Cookie") || "")?.[1];

  if (!code || !state || state !== cookieState) return page("error", { message: "Login expired or was not started here. Close this window and try again." });
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return page("error", { message: "GitHub keys are not set in Cloudflare." });

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "aiiftistudios-site-admin" },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.access_token) return page("error", { message: data.error_description || "GitHub did not return a token." });

  return page("success", { token: data.access_token, provider: "github" });
}

// The message format Decap CMS expects. The token is only sent to a window on this same site.
function page(status, content) {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;
  const html = `<!doctype html><html><body><p>${status === "success" ? "Logged in. You can close this window." : "Login failed."}</p>
<script>
(function () {
  var message = ${JSON.stringify(message).replace(/</g, "\\u003c")};
  var origin = location.origin;
  window.addEventListener("message", function (e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(message, origin);
  }, false);
  if (window.opener) window.opener.postMessage("authorizing:github", origin);
})();
</script></body></html>`;
  return new Response(html, {
    status: status === "success" ? 200 : 400,
    headers: { "Content-Type": "text/html; charset=utf-8", "Set-Cookie": "oauth_state=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Lax" },
  });
}
