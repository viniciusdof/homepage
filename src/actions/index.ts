import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";
import { env } from "cloudflare:workers";
import { isAllowedColor } from "../scripts/guestbookColors";

export const server = {
  guestbook: {
    addEntry: defineAction({
      input: z.object({
        name: z.string().trim().max(40).optional(),
        msg: z.string().trim().min(1).max(280),
        color: z.string().optional(),
      }),
      handler: async (input, context) => {
        const rateLimiter = env.GUESTBOOK_RATE_LIMITER;
        if (rateLimiter) {
          const { success } = await rateLimiter.limit({ key: context.clientAddress ?? "unknown" });
          if (!success) {
            throw new ActionError({
              code: "TOO_MANY_REQUESTS",
              message: "Muitas mensagens em pouco tempo — tente novamente em instantes.",
            });
          }
        }

        const db = env.guestbook_db;
        const safeName = input.name?.trim() || "Anonymous";
        const safeColor = isAllowedColor(input.color) ? input.color : "#000";
        const date = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

        if (db) {
          await db
            .prepare("INSERT INTO entries (name, msg, color, date) VALUES (?, ?, ?, ?)")
            .bind(safeName, input.msg, safeColor, date)
            .run();
        }
        return { success: true };
      },
    }),
  },
};
