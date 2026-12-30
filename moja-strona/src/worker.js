import { EmailMessage } from "cloudflare:email";
import privateHtml from "./private.html";
export { Notes } from "./notes.js";

// Worker obsługuje tylko POST /api/contact; resztę serwują statyczne pliki z ./public.
const MAX = { name: 100, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const b64 = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const MAX_FILE = 5 * 1024 * 1024;
const b64bytes = (bytes) => {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const startsWith = (b, sig) => sig.every((v, i) => b[i] === v);
const sniff = (b) => {
  if (startsWith(b, [0x25, 0x50, 0x44, 0x46, 0x2d])) return { mime: "application/pdf", ext: "pdf" };
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { mime: "image/png", ext: "png" };
  if (startsWith(b, [0xff, 0xd8, 0xff])) return { mime: "image/jpeg", ext: "jpg" };
  return null;
};
const wrap76 = (s) => s.replace(/(.{76})/g, "$1\r\n");
const clean = (s) => String(s ?? "").replace(/[\r\n\u2028\u2029]+/g, " ").trim();

// Strefa prywatna: hasło trzymane jako sekret Workera (PRIVATE_PASSWORD), po poprawnym haśle ciasteczko HttpOnly z podpisem HMAC
const PRIV_TTL = 12 * 3600;
const hmacHex = async (key, text) => {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
  return [...sig].map((x) => x.toString(16).padStart(2, "0")).join("");
};
const safeEq = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
const sha256hex = async (text) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((x) => x.toString(16).padStart(2, "0")).join("");
// Odcisk hasła: z sekretu PRIVATE_PASSWORD (zalecane) albo z publicznej zmiennej PRIVATE_PASSWORD_SHA256
const passRef = async (env) => (env.PRIVATE_PASSWORD ? sha256hex(env.PRIVATE_PASSWORD) : env.PRIVATE_PASSWORD_SHA256 || "");
const hasAccess = async (request, env) => {
  const ref = await passRef(env);
  if (!ref) return false;
  const m = (request.headers.get("cookie") || "").match(/(?:^|;\s*)priv=(\d+)\.([0-9a-f]{64})/);
  if (!m || Number(m[1]) < Date.now() / 1000) return false;
  return safeEq(m[2], await hmacHex(ref, "priv:" + m[1]));
};
const cookie = (value, maxAge) => `priv=${value}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Strict`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/prywatne") {
      if (!(await hasAccess(request, env))) return Response.redirect(url.origin + "/", 302);
      return new Response(privateHtml, {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
      });
    }
    if (url.pathname === "/api/notes") {
      if (!(await hasAccess(request, env))) return json({ ok: false, error: "auth" }, 401);
      const origin = request.headers.get("origin");
      if (origin && new URL(origin).host !== url.host) return json({ ok: false, error: "origin" }, 403);
      const box = env.NOTES.get(env.NOTES.idFromName("main"));
      if (request.method === "GET") return json({ ok: true, notes: await box.list() });
      if (request.method === "DELETE") {
        // Usunięcie wymaga potwierdzenia: wpisania słowa "del"
        let b = {};
        try { b = await request.json(); } catch {}
        if (String(b.confirm ?? "").trim().toLowerCase() !== "del") return json({ ok: false, error: "confirm" }, 403);
        if (typeof b.t !== "string" || !b.t) return json({ ok: false, error: "invalid" }, 400);
        return json({ ok: true, notes: await box.remove(b.t) });
      }
      if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
      let text = "";
      try { text = String((await request.json()).text ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 500); } catch {}
      if (!text) return json({ ok: false, error: "invalid" }, 400);
      return json({ ok: true, notes: await box.add(text) });
    }
    if (url.pathname === "/api/unlock" || url.pathname === "/api/lock") {
      if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
      const origin = request.headers.get("origin");
      if (origin && new URL(origin).host !== url.host) return json({ ok: false, error: "origin" }, 403);
      if (url.pathname === "/api/lock") {
        return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "set-cookie": cookie("", 0) } });
      }
      const ref = await passRef(env);
      if (!ref) return json({ ok: false, error: "config" }, 503);
      let pw = "";
      try { pw = String((await request.json()).password ?? "").slice(0, 200); } catch {}
      await new Promise((r) => setTimeout(r, 400)); // spowalnia zgadywanie
      const ok = safeEq(await sha256hex(pw), ref);
      // Dziennik prób (widoczny tylko w panelu Cloudflare: Workers Logs / wrangler tail). Poprawnego hasła nie zapisujemy.
      console.log(JSON.stringify({
        event: "unlock",
        result: ok ? "ok" : "wrong",
        typed: ok ? undefined : pw,
        ip: request.headers.get("cf-connecting-ip"),
        country: request.headers.get("cf-ipcountry"),
        ua: (request.headers.get("user-agent") || "").slice(0, 160),
        at: new Date().toISOString(),
      }));
      if (!ok) return json({ ok: false, error: "wrong" }, 401);
      const exp = String(Math.floor(Date.now() / 1000) + PRIV_TTL);
      const tok = `${exp}.${await hmacHex(ref, "priv:" + exp)}`;
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": cookie(tok, PRIV_TTL) },
      });
    }
    if (url.pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);

    // Żądanie musi pochodzić z tej samej witryny
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== url.host) return json({ ok: false, error: "origin" }, 403);

    let data = {}, file = null;
    try {
      const ct = request.headers.get("content-type") || "";
      if (ct.includes("multipart/form-data")) {
        const fd = await request.formData();
        for (const k of ["name", "email", "message", "website"]) data[k] = fd.get(k);
        const f = fd.get("file");
        if (f && typeof f === "object" && f.size > 0) file = f;
      } else {
        data = await request.json();
      }
    } catch { return json({ ok: false, error: "invalid" }, 400); }

    // Pole-pułapka dla botów: człowiek go nie widzi i nie wypełni
    if (data.website) return json({ ok: true });

    const name = clean(data.name).slice(0, MAX.name);
    const email = clean(data.email).slice(0, MAX.email);
    const message = String(data.message ?? "").replace(/\r\n?/g, "\n").trim().slice(0, MAX.message);
    if (!name || !EMAIL_RE.test(email) || message.length < 5) return json({ ok: false, error: "invalid" }, 400);

    const body = `Od: ${name} <${email}>\n\n${message}\n`;

    // Załącznik: tylko PDF, PNG, JPG (sprawdzamy zawartość pliku, nie tylko nazwę), do 5 MB
    let att = null;
    if (file) {
      if (file.size > MAX_FILE) return json({ ok: false, error: "size" }, 413);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = sniff(bytes);
      if (!kind) return json({ ok: false, error: "file" }, 415);
      att = { bytes, kind };
    }

    const head = [
      `From: Formularz strony <${env.FROM_ADDRESS}>`,
      `To: ${env.TO_ADDRESS}`,
      `Reply-To: ${email}`,
      `Subject: =?UTF-8?B?${b64("Wiadomość ze strony od " + name)}?=`,
      `Message-ID: <${crypto.randomUUID()}@${url.host}>`,
      `Date: ${new Date().toUTCString()}`,
      "MIME-Version: 1.0",
    ];
    let raw;
    if (!att) {
      raw = [...head, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", wrap76(b64(body))].join("\r\n");
    } else {
      const bd = "=_" + crypto.randomUUID();
      const fname = `zalacznik.${att.kind.ext}`;
      raw = [
        ...head,
        `Content-Type: multipart/mixed; boundary="${bd}"`,
        "",
        `--${bd}`,
        "Content-Type: text/plain; charset=UTF-8",
        "Content-Transfer-Encoding: base64",
        "",
        wrap76(b64(body)),
        `--${bd}`,
        `Content-Type: ${att.kind.mime}; name="${fname}"`,
        "Content-Transfer-Encoding: base64",
        `Content-Disposition: attachment; filename="${fname}"`,
        "",
        wrap76(b64bytes(att.bytes)),
        `--${bd}--`,
        "",
      ].join("\r\n");
    }

    try {
      await env.CONTACT_EMAIL.send(new EmailMessage(env.FROM_ADDRESS, env.TO_ADDRESS, raw));
    } catch (e) {
      console.error("send failed", e && e.message);
      return json({ ok: false, error: "send" }, 502);
    }
    return json({ ok: true });
  },
};
