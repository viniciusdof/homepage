import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const GET: APIRoute = async () => {
  try {
    const db = env.guestbook_db;

    if (db) {
      const { results } = await db.prepare("SELECT * FROM entries ORDER BY id DESC LIMIT 50").all();

      return new Response(JSON.stringify(results), { status: 200 });
    }

    return new Response(
      JSON.stringify([
        {
          id: 1,
          name: "VDoF Bot",
          msg: "Welcome! Configure Cloudflare D1 to persist real messages! :-)",
          date: "Today",
          color: "#336698",
        },
      ]),
      { status: 200 },
    );
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Failed to fetch entries" }), { status: 500 });
  }
};
