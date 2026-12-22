// Step 1 of the /admin sign-in (Cloudflare Pages Function, served at /api/auth).
// Sends the dashboard user to GitHub to log in. Needs GITHUB_CLIENT_ID set in
// Cloudflare → your Pages project → Settings → Variables and Secrets.
export async function onRequestGet({ request, env }) {
  if (!env.GITHUB_CLIENT_ID) return new Response("GITHUB_CLIENT_ID is not set in Cloudflare.", { status: 500 });

  const origin = new URL(request.url).origin;
  const state = crypto.randomUUID();
  const github = new URL("https://github.com/login/oauth/authorize");
  github.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  github.searchParams.set("redirect_uri", `${origin}/api/callback`);
  github.searchParams.set("scope", "repo,user");
  github.searchParams.set("state", state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: github.toString(),
      // Remembered for 10 minutes so the callback can check the login really started here
      "Set-Cookie": `oauth_state=${state}; Path=/api; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
    },
  });
}
