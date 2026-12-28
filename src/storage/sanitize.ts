/* Reduces HTML to the few tags and styles the editor supports. */
import { DEFAULT_TEXT_COLOURS, normColour } from "../model/colours.ts";
import { draftToText, escHtml } from "../model/drafts.ts";

function isElement(n: Node): n is Element {
  return n.nodeType === 1;
}

export function pasteHtml(html: string): string {
  if (!/<style|\sclass\s*=/i.test(html || "")) return html;
  let fr: HTMLIFrameElement | null = null;
  try {
    const safe = html
      .replace(/<(img|script|iframe|object|embed|video|audio|source|link|meta)\b[^>]*>/gi, "")
      .replace(/url\([^)]*\)/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, "");
    fr = document.createElement("iframe");
    fr.setAttribute("sandbox", "allow-same-origin");
    fr.style.cssText =
      "position:fixed;left:-9999px;top:0;width:900px;height:20px;visibility:hidden;border:0";
    document.body.appendChild(fr);
    const d = fr.contentDocument!;
    d.open();
    d.write("<!DOCTYPE html><html><body>" + safe + "</body></html>");
    d.close();
    const w = fr.contentWindow!;
    const wt = (v: string) => v === "bold" || v === "bolder" || parseInt(v, 10) >= 600;
    d.body.querySelectorAll("*").forEach((el) => {
      const cs = w.getComputedStyle(el);
      const pe = el.parentElement;
      const ps = pe && pe !== d.documentElement ? w.getComputedStyle(pe) : null;
      const out: string[] = [];
      const tg = el.tagName.toLowerCase();
      const bold = wt(cs.fontWeight);
      if (
        (!ps && bold) ||
        (ps && bold !== wt(ps.fontWeight)) ||
        ((tg === "b" || tg === "strong") && !bold)
      )
        out.push("font-weight:" + (bold ? "700" : "400"));
      const ital = cs.fontStyle === "italic" || cs.fontStyle === "oblique";
      if (
        (!ps && ital) ||
        (ps && ital !== (ps.fontStyle === "italic" || ps.fontStyle === "oblique")) ||
        ((tg === "i" || tg === "em") && !ital)
      )
        out.push("font-style:" + (ital ? "italic" : "normal"));
      if (/underline/.test(cs.textDecorationLine || cs.textDecoration || ""))
        out.push("text-decoration:underline");
      if (!ps || cs.color !== ps.color) out.push("color:" + cs.color);
      el.setAttribute("style", out.join(";"));
      el.removeAttribute("class");
    });
    return d.body.innerHTML;
  } catch {
    return html;
  } finally {
    if (fr && fr.parentNode) fr.parentNode.removeChild(fr);
  }
}

export function sanitizeDraftHtml(
  html: string | null | undefined,
  keepMarks = true,
  keepColour = true,
  pasting = false,
): string {
  const doc = new DOMParser().parseFromString("<body>" + (html || "") + "</body>", "text/html");
  const BLOCK = ["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "tr"];
  const SKIP = ["script", "style", "meta", "head", "title", "link"];
  const keepCol = (col: string | null): col is string => {
    if (!col || DEFAULT_TEXT_COLOURS.includes(col)) return false;
    if (!pasting) return true;
    const r = parseInt(col.slice(1, 3), 16),
      g = parseInt(col.slice(3, 5), 16),
      b = parseInt(col.slice(5, 7), 16);
    const l = (r * 299 + g * 587 + b * 114) / 1e3;
    return l > 45 && l < 225;
  };
  const fmt = (n: Element, tag: string, r: string): string => {
    const st = (n.getAttribute("style") || "").toLowerCase();
    if (tag !== "b" && /font-weight:\s*(bold|[6-9]00)/.test(st)) r = "<b>" + r + "</b>";
    if (tag !== "i" && /font-style:\s*(italic|oblique)/.test(st)) r = "<i>" + r + "</i>";
    if (tag !== "u" && /text-decoration[^;]*underline/.test(st)) r = "<u>" + r + "</u>";
    let col: string | null = null;
    const cm = st.match(/(?:^|;)\s*color:\s*([^;]+)/);
    if (cm) col = normColour(cm[1]);
    if (!col && n.tagName.toLowerCase() === "font") col = normColour(n.getAttribute("color"));
    if (keepColour && keepCol(col)) r = '<span style="color:' + col + '">' + r + "</span>";
    if (keepColour && !pasting) {
      const hm = st.match(/(?:^|;)\s*background(?:-color)?:\s*([^;]+)/);
      const hl = hm ? normColour(hm[1]) : null;
      if (hl && hl !== "#ffffff") r = '<span style="background-color:' + hl + '">' + r + "</span>";
    }
    return r;
  };
  const walk = (node: Node): string => {
    let out = "";
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        out += escHtml((n.nodeValue || "").replace(/\u00a0/g, " ").replace(/[\r\n]+/g, " "));
        return;
      }
      if (!isElement(n)) return;
      const t = n.tagName.toLowerCase();
      if (SKIP.includes(t)) return;
      const inner = walk(n);
      const st = (n.getAttribute("style") || "").toLowerCase();
      if (t === "b" || t === "strong")
        out += fmt(
          n,
          "b",
          /font-weight:\s*(normal|[1-5]00)/.test(st) ? inner : "<b>" + inner + "</b>",
        );
      else if (t === "i" || t === "em")
        out += fmt(n, "i", /font-style:\s*normal/.test(st) ? inner : "<i>" + inner + "</i>");
      else if (t === "u") out += fmt(n, "u", "<u>" + inner + "</u>");
      else if (t === "br") out += "<br>";
      else if (t === "mark") {
        const id = (n.getAttribute("data-n") || "").replace(/[^A-Za-z0-9_-]/g, "");
        out += keepMarks && id ? '<mark data-n="' + id + '">' + inner + "</mark>" : inner;
      } else if (t === "ul" || t === "ol") out += "<" + t + ">" + inner + "</" + t + ">";
      else if (t === "li") out += "<li>" + fmt(n, "", inner.replace(/<\/?p>/g, "")) + "</li>";
      else if (BLOCK.includes(t)) {
        if (/<(p|ul|ol)>/.test(inner)) out += inner;
        else
          out += "<p>" + fmt(n, "", /^h[1-6]$/.test(t) ? "<b>" + inner + "</b>" : inner) + "</p>";
      } else out += fmt(n, "", inner);
    });
    return out;
  };
  const clean = walk(doc.body);
  return draftToText(clean).trim() ? clean : "";
}
