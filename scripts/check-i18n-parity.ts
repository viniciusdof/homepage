import { ui } from "../src/i18n/ui.ts";

const locales = Object.keys(ui) as (keyof typeof ui)[];
const [first, ...rest] = locales;
const referenceKeys = new Set(Object.keys(ui[first]));

let ok = true;
for (const locale of rest) {
  const keys = new Set(Object.keys(ui[locale]));
  const missing = [...referenceKeys].filter((k) => !keys.has(k));
  const extra = [...keys].filter((k) => !referenceKeys.has(k));
  if (missing.length || extra.length) {
    ok = false;
    console.error(
      `Locale "${locale}" diverge de "${first}": faltando [${missing.join(", ")}], sobrando [${extra.join(", ")}]`,
    );
  }
}

if (!ok) {
  process.exit(1);
}
console.log("i18n parity OK");
