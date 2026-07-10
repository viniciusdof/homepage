export function logError(context: string, err: unknown, extra?: Record<string, unknown>) {
  console.error(
    JSON.stringify({
      level: "error",
      context,
      message: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
      ...extra,
    }),
  );
}
