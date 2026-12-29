import { isAuthenticated } from "../../_vb-auth.js";

export async function onRequest(context) {
  const { request, env, next } = context;

  const authed = await isAuthenticated(request, env);
  if (!authed) {
    return new Response("Unauthorized", {
      status: 401,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const res = await next();
  const headers = new Headers(res.headers);
  headers.set("Cache-Control", "private, max-age=3600");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}
