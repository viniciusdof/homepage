import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { logError } from "../../lib/logger";

const VISIT_COOKIE = "vdof_counted_visit";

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

export const POST: APIRoute = async ({ request }) => {
  try {
    const alreadyCounted =
      request.headers
        .get("cookie")
        ?.split(";")
        .some((cookie) => cookie.trim() === `${VISIT_COOKIE}=1`) ?? false;
    const headers = new Headers({ "cache-control": "no-store" });

    if (!alreadyCounted) {
      const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
      headers.set(
        "set-cookie",
        `${VISIT_COOKIE}=1; Path=/api/stats; HttpOnly; SameSite=Lax${secure}`,
      );
    }

    const db = env.guestbook_db;
    if (db) {
      const result = await db
        .prepare(
          `INSERT INTO stats (key, value) VALUES ('visitors', ?)
           ON CONFLICT(key) DO UPDATE SET value = value + excluded.value
           RETURNING value`,
        )
        .bind(alreadyCounted ? 0 : 1)
        .first();
      return Response.json({ visitors: result?.value ?? 0 }, { headers });
    }
    return Response.json({ visitors: 1337, mock: true }, { headers });
  } catch (err) {
    logError("api/stats.POST", err);
    return Response.json({ error: "Failed to increment stats" }, { status: 500 });
  }
};
