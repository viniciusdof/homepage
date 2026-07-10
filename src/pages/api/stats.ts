import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { logError } from "../../lib/logger";

export const GET: APIRoute = async () => {
  try {
    const db = env.guestbook_db;
    if (db) {
      await db.prepare("INSERT OR IGNORE INTO stats (key, value) VALUES ('visitors', 0)").run();
      const result = await db.prepare("SELECT value FROM stats WHERE key = 'visitors'").first();
      return new Response(JSON.stringify({ visitors: result?.value || 0 }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ visitors: 1337, mock: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    logError("api/stats.GET", err);
    return new Response(JSON.stringify({ error: "Failed to fetch stats" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};

export const POST: APIRoute = async () => {
  try {
    const db = env.guestbook_db;
    if (db) {
      const result = await db
        .prepare(
          `INSERT INTO stats (key, value) VALUES ('visitors', 1)
           ON CONFLICT(key) DO UPDATE SET value = value + 1
           RETURNING value`,
        )
        .first();
      return new Response(JSON.stringify({ visitors: result?.value || 0 }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ visitors: 1338, mock: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    logError("api/stats.POST", err);
    return new Response(JSON.stringify({ error: "Failed to increment stats" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
};
