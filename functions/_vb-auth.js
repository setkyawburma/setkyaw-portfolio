const COOKIE_NAME = "vb_auth";
const SALT = "setkyaw-vb-2027:";

function toHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hashPassword(password) {
  const data = new TextEncoder().encode(SALT + password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return toHex(digest);
}

async function signPayload(payload, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return toHex(sig);
}

export async function createAuthCookie(secret) {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30; // 30 days
  const payload = `vb2027.${exp}`;
  const sig = await signPayload(payload, secret);
  return `${COOKIE_NAME}=${payload}.${sig}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`;
}

export function clearAuthCookie() {
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

function getCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

export async function isAuthenticated(request, env) {
  if (!env?.VB_COOKIE_SECRET) return false;
  const token = getCookie(request, COOKIE_NAME);
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [prefix, expStr, sig] = parts;
  if (prefix !== "vb2027") return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await signPayload(`${prefix}.${expStr}`, env.VB_COOKIE_SECRET);
  return timingSafeEqual(sig, expected);
}

export async function verifyPassword(password, env) {
  if (!env?.VB_PASS_HASH || typeof password !== "string") return false;
  const hashed = await hashPassword(password);
  return timingSafeEqual(hashed, env.VB_PASS_HASH);
}

export function renderLoginPage(errorMessage = "") {
  const errorHtml = errorMessage
    ? `<p class="gate-error" role="alert">${errorMessage}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Vision Board 2027 — Private</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      min-height: 100vh;
      background: #ffffff;
      color: #0a0a0a;
      font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .gate-wrap {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 28px 24px;
      max-width: 420px;
      margin: 0 auto;
    }
    .gate-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13.5px;
      color: #767676;
    }
    .gate-top a {
      color: #0a0a0a;
      text-decoration: underline;
      text-underline-offset: 3px;
      text-decoration-thickness: 1px;
    }
    .gate-card {
      padding: 48px 0;
    }
    .gate-label {
      margin: 0 0 8px;
      font-size: 11px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #767676;
    }
    .gate-title {
      margin: 0 0 8px;
      font-size: 24px;
      font-weight: 500;
      letter-spacing: -0.025em;
      color: #0a0a0a;
    }
    .gate-sub {
      margin: 0 0 24px;
      font-size: 14.5px;
      font-weight: 300;
      line-height: 1.5;
      color: #525252;
    }
    .gate-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .gate-input {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid rgba(0, 0, 0, 0.22);
      border-radius: 8px;
      font: inherit;
      font-size: 15px;
      color: #0a0a0a;
      background: #ffffff;
      outline: none;
      transition: border-color 0.2s ease;
    }
    .gate-input:focus {
      border-color: #0a0a0a;
    }
    .gate-btn {
      width: 100%;
      padding: 12px 16px;
      border: 0;
      border-radius: 8px;
      background: #0a0a0a;
      color: #ffffff;
      font: inherit;
      font-size: 14.5px;
      font-weight: 500;
      cursor: pointer;
      transition: opacity 0.2s ease;
    }
    .gate-btn:hover {
      opacity: 0.84;
    }
    .gate-error {
      margin: 4px 0 0;
      font-size: 13px;
      color: #dc3e2b;
    }
    .gate-foot {
      font-size: 12px;
      color: #767676;
    }
  </style>
</head>
<body>
  <main class="gate-wrap">
    <div class="gate-top">
      <a href="/">← setkyaw.com</a>
      <span>Private</span>
    </div>
    <section class="gate-card">
      <p class="gate-label">Protected Page</p>
      <h1 class="gate-title">Vision Board 2027</h1>
      <p class="gate-sub">This section is private. Enter the password to view.</p>
      <form class="gate-form" method="POST" action="/vision-board">
        <input
          class="gate-input"
          type="password"
          name="password"
          placeholder="Enter password"
          autocomplete="current-password"
          autofocus
          required
        >
        <button class="gate-btn" type="submit">Unlock</button>
        ${errorHtml}
      </form>
    </section>
    <div class="gate-foot">setkyaw.com/vision-board</div>
  </main>
</body>
</html>`;
}
