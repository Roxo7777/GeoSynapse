export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "*";

    const cors = {
      "Access-Control-Allow-Origin": allowed,
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    // /auth/github -> redirect to GitHub OAuth
    if (url.pathname === "/auth/github") {
      const state = url.searchParams.get("state") || "";
      const redirectUri = url.origin + "/auth/callback";
      const ghUrl = new URL("https://github.com/login/oauth/authorize");
      ghUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
      ghUrl.searchParams.set("redirect_uri", redirectUri);
      ghUrl.searchParams.set("scope", "gist");
      ghUrl.searchParams.set("state", state);
      return Response.redirect(ghUrl.toString(), 302);
    }

    // /auth/callback -> exchange code for token, return HTML that postMessages token to opener
    if (url.pathname === "/auth/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state") || "";
      if (!code) {
        return new Response("Missing code", { status: 400, headers: { "Content-Type": "text/plain" } });
      }
      const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { "Accept": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: url.origin + "/auth/callback",
        }),
      });
      const data = await tokenRes.json();
      if (data.error || !data.access_token) {
        return new Response("OAuth error: " + (data.error_description || data.error || "unknown"), {
          status: 400, headers: { "Content-Type": "text/plain" },
        });
      }
      const token = data.access_token;
      const html = `<!DOCTYPE html><html><body><script>
        (function(){
          var token = ${JSON.stringify(token)};
          var state = ${JSON.stringify(state)};
          if (window.opener) {
            window.opener.postMessage({ type: "gh-token", token: token, state: state }, ${JSON.stringify(allowed)});
            window.close();
          } else {
            // fallback: redirect back with fragment
            window.location.href = "https://roxo7777.github.io/GeoSynapse/#gh_token=" + encodeURIComponent(token) + "&gh_state=" + encodeURIComponent(state);
          }
        })();
      </script><p>Signing in… you can close this window.</p></body></html>`;
      return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    // health
    if (url.pathname === "/") {
      return new Response("GeoSynapse auth worker OK", { status: 200, headers: { "Content-Type": "text/plain", ...cors } });
    }

    // /delete-account -> verify a Turnstile token, then delete the user's gist
    if (url.pathname === "/delete-account" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (env.TURNSTILE_SECRET) {
        const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
          method: "POST",
          body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(body.turnstile || "") }),
        });
        const v = await verify.json().catch(() => ({ success: false }));
        if (!v.success) return new Response("Turnstile failed", { status: 400, headers: cors });
      }
      if (!body.ghToken || !body.gistId) return new Response("Missing token or gist", { status: 400, headers: cors });
      const r = await fetch(`https://api.github.com/gists/${body.gistId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${body.ghToken}`, Accept: "application/vnd.github+json" },
      });
      if (!r.ok && r.status !== 404) return new Response("GitHub delete failed", { status: 502, headers: cors });
      return new Response("ok", { status: 200, headers: cors });
    }

    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain", ...cors } });
  },
};