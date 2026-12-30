// Worker entry: serves the static site and a public guestbook API.
// Messages are stored as one JSON array in the GUESTBOOK KV namespace.

const KEY = "messages";
const MAX_MESSAGES = 200;
const MAX_NAME = 20;
const MAX_TEXT = 300;
const RATE_LIMIT_SECONDS = 60; // one post per IP per minute

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

async function listMessages(env) {
  const list = (await env.GUESTBOOK.get(KEY, "json")) || [];
  return list.slice().reverse(); // newest first
}

async function postMessage(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const name = String(body?.name ?? "").trim();
  const text = String(body?.message ?? "").trim();
  // Honeypot: real users leave this empty; bots tend to fill every field.
  if (body?.website) return json({ ok: true });

  if (!name || [...name].length > MAX_NAME) return json({ error: "name" }, 400);
  if (!text || [...text].length > MAX_TEXT) return json({ error: "message" }, 400);

  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const rateKey = `rl:${ip}`;
  if (await env.GUESTBOOK.get(rateKey)) {
    return json({ error: "rate_limited" }, 429);
  }
  await env.GUESTBOOK.put(rateKey, "1", { expirationTtl: RATE_LIMIT_SECONDS });

  const list = (await env.GUESTBOOK.get(KEY, "json")) || [];
  list.push({ name, message: text, at: new Date().toISOString() });
  while (list.length > MAX_MESSAGES) list.shift();
  await env.GUESTBOOK.put(KEY, JSON.stringify(list));

  return json({ ok: true }, 201);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/messages") {
      if (request.method === "GET") {
        return json(await listMessages(env));
      }
      if (request.method === "POST") {
        return postMessage(request, env);
      }
      return json({ error: "method_not_allowed" }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
