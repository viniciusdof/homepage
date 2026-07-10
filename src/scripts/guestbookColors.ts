export const ALLOWED_NAME_COLORS = [
  "#000",
  "#d32f2f",
  "#388e3c",
  "#1976d2",
  "#f57c00",
  "#7b1fa2",
  "#c2185b",
  "#0097a7",
] as const;

export type AllowedNameColor = (typeof ALLOWED_NAME_COLORS)[number];

export function isAllowedColor(value: unknown): value is AllowedNameColor {
  return typeof value === "string" && (ALLOWED_NAME_COLORS as readonly string[]).includes(value);
}
