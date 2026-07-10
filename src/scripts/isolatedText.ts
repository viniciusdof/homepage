interface IsolatedTextOptions {
  inheritFont?: boolean;
}

function ensureShadowSpan(el: HTMLElement, opts: IsolatedTextOptions = {}): HTMLSpanElement {
  const shadow = el.shadowRoot ?? el.attachShadow({ mode: "open" });
  const existing = shadow.getElementById("inner");
  if (existing) {
    return existing as HTMLSpanElement;
  }
  const span = document.createElement("span");
  span.id = "inner";
  if (opts.inheritFont) {
    span.style.fontFamily = "inherit";
  }
  shadow.appendChild(span);
  return span;
}

/** Escreve texto isolado do CSS/scroll da página via Shadow DOM; no-op se o texto não mudou. */
export function setIsolatedText(el: HTMLElement, text: string, opts?: IsolatedTextOptions): void {
  const inner = ensureShadowSpan(el, opts);
  if (inner.textContent !== text) {
    inner.textContent = text;
  }
}

/** Como setIsolatedText, mas ativa marquee (scroll horizontal) quando o texto não cabe no elemento pai. */
export function setMarqueeText(el: HTMLElement, text: string): void {
  const inner = ensureShadowSpan(el, { inheritFont: true });
  if (inner.textContent === text) {
    return;
  }
  inner.textContent = text;
  el.style.animation = "none";

  setTimeout(() => {
    const parent = el.parentElement;
    if (!parent) {
      return;
    }
    if (inner.scrollWidth > parent.clientWidth) {
      const diff = inner.scrollWidth - parent.clientWidth;
      const duration = Math.max(3, diff / 20);
      el.style.setProperty("--scroll-dist", `-${diff}px`);
      el.style.animation = `lcd-scroll ${duration}s linear infinite alternate`;
    }
  }, 50);
}
