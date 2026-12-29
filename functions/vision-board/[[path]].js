import {
  isAuthenticated,
  verifyPassword,
  createAuthCookie,
  clearAuthCookie,
  renderLoginPage,
} from "../_vb-auth.js";

const NO_CACHE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // Optional lock / sign-out via /vision-board?logout=1
  if (url.searchParams.get("logout") === "1") {
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/vision-board",
        "Set-Cookie": clearAuthCookie(),
        ...NO_CACHE_HEADERS,
      },
    });
  }

  // Handle password submission
  if (request.method === "POST") {
    const form = await request.formData();
    const password = String(form.get("password") || "");
    const ok = await verifyPassword(password, env);

    if (ok) {
      const cookie = await createAuthCookie(env.VB_COOKIE_SECRET);
      return new Response(null, {
        status: 303,
        headers: {
          Location: "/vision-board",
          "Set-Cookie": cookie,
          ...NO_CACHE_HEADERS,
        },
      });
    }

    return new Response(renderLoginPage("Incorrect password. Please try again."), {
      status: 401,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        ...NO_CACHE_HEADERS,
      },
    });
  }

  // Verify session cookie on GET/HEAD
  const authed = await isAuthenticated(request, env);
  if (!authed) {
    return new Response(renderLoginPage(), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        ...NO_CACHE_HEADERS,
      },
    });
  }

  // Serve the protected Vision Board asset with private no-store headers
  const res = await next();
  const headers = new Headers(res.headers);
  headers.set("Cache-Control", NO_CACHE_HEADERS["Cache-Control"]);
  headers.set("X-Robots-Tag", NO_CACHE_HEADERS["X-Robots-Tag"]);
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}
