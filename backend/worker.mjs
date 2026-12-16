const gameOrigin = "https://kalaskai.github.io";
const route = "/api/leaderboard";
const maxBodyBytes = 2048;

const responseHeaders = {
  "Access-Control-Allow-Origin": gameOrigin,
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

function json(body, status = 200) {
  return Response.json(body, { status, headers: responseHeaders });
}

async function readScore(request) {
  const mediaType = request.headers.get("Content-Type")?.split(";", 1)[0].trim();
  if (mediaType !== "application/json" || !request.body) return null;

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) return null;
      text += decoder.decode(value, { stream: true });
    }

    const data = JSON.parse(text + decoder.decode());
    if (typeof data?.name !== "string" || typeof data.run !== "string") return null;
    const { score, level, run } = data;
    const name = data.name.trim().replace(/\s+/gu, " ").normalize("NFC");
    if (!name || [...name].length > 24 || /\p{C}/u.test(name)
        || !Number.isSafeInteger(score) || score < 1
        || !Number.isSafeInteger(level) || level < 1
        || !/^[a-f0-9]{32}$/.test(run)) return null;
    return { run, name, score, level };
  } catch {
    return null;
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== route) return json({ error: "Sidan finns inte." }, 404);
    const origin = request.headers.get("Origin");
    if (origin && origin !== gameOrigin) return json({ error: "Otillåten webbplats." }, 403);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...responseHeaders,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    try {
      if (request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT name, score, level FROM scores ORDER BY score DESC, level DESC, id LIMIT 20"
        ).all();
        return json({ entries: results });
      }

      if (request.method !== "POST") return json({ error: "Otillåten metod." }, 405);
      if (origin !== gameOrigin) return json({ error: "Otillåten webbplats." }, 403);
      const result = await readScore(request);
      if (!result) return json({ error: "Ogiltigt namn eller spelresultat." }, 400);
      const { run, name, score, level } = result;

      await env.DB.prepare(
        "INSERT INTO scores (run, name, score, level) VALUES (?, ?, ?, ?) ON CONFLICT(run) DO NOTHING"
      ).bind(run, name, score, level).run();
      const saved = await env.DB.prepare(
        "SELECT name, score, level FROM scores WHERE run = ?"
      ).bind(run).first();
      if (!saved || saved.name !== name || saved.score !== score || saved.level !== level) {
        return json({ error: "Omgångens resultat är redan sparat." }, 409);
      }
      return json({ saved: true });
    } catch (error) {
      console.error("Leaderboard database request failed", error.message);
      return json({ error: "Topplistan är inte tillgänglig just nu." }, 503);
    }
  }
};
