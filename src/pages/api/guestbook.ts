import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { isAllowedColor } from "../../scripts/guestbookColors";

const MAX_NAME_LENGTH = 40;
const MAX_MSG_LENGTH = 280;

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const GET: APIRoute = async () => {
  try {
    const db = (env as any).guestbook_db;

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

export const POST: APIRoute = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: "Invalid JSON body" });
  }

  if (typeof body !== "object" || body === null) {
    return jsonResponse(400, { error: "Invalid body" });
  }

  const { name, msg, color } = body as Record<string, unknown>;

  if (typeof msg !== "string") {
    return jsonResponse(400, { error: "msg is required" });
  }
  const safeMsg = msg.trim();
  if (safeMsg.length === 0 || safeMsg.length > MAX_MSG_LENGTH) {
    return jsonResponse(400, { error: `msg must be between 1 and ${MAX_MSG_LENGTH} characters` });
  }

  const safeName =
    typeof name === "string" && name.trim().length > 0
      ? name.trim().slice(0, MAX_NAME_LENGTH)
      : "Anonymous";

  const safeColor = isAllowedColor(color) ? color : "#000";

  try {
    const db = (env as any).guestbook_db; // (env as any) fica assim de propósito — ver P6 na Fase 2
    const date = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

    if (db) {
      await db
        .prepare("INSERT INTO entries (name, msg, color, date) VALUES (?, ?, ?, ?)")
        .bind(safeName, safeMsg, safeColor, date)
        .run();
      return jsonResponse(201, { success: true });
    }

    return jsonResponse(201, { success: true, mock: true });
  } catch (err) {
    console.error(err);
    return jsonResponse(500, { error: "Failed to save entry" });
  }
};
