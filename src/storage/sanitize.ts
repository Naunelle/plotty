/* Reduces HTML to the few tags and styles the editor supports. */
import { DEFAULT_TEXT_COLOURS, normColour } from "../model/colours.ts";
import { draftToText, escHtml } from "../model/drafts.ts";

function isElement(n: Node): n is Element {
  return n.nodeType === 1;
}

const ACTIVE = "img, script, iframe, object, embed, video, audio, source, link, meta";

/** Stops the page from fetching anything, whatever is in it. */
const NO_NETWORK =
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'\">";

/** Parses HTML without loading or running any of it, and takes out what could. */
function withoutActiveContent(html: string): Document {
  const page = new DOMParser().parseFromString(html, "text/html");
  page.querySelectorAll(ACTIVE).forEach((el) => el.remove());
  page.querySelectorAll("*").forEach((el) => {
    for (const name of el.getAttributeNames()) if (/^on/i.test(name)) el.removeAttribute(name);
  });
  return page;
}

/**
 * Pages such as Word's keep their formatting in style sheets, which don't survive
 * pasting. This writes the formatting onto each element instead, by showing the
 * page in a hidden, sandboxed frame.
 */
export function pasteHtml(html: string): string {
  if (!/<style|\sclass\s*=/i.test(html || "")) return html;
  let fr: HTMLIFrameElement | null = null;
  try {
    const page = withoutActiveContent(html);
    fr = document.createElement("iframe");
    fr.setAttribute("sandbox", "allow-same-origin");
    fr.style.cssText =
      "position:fixed;left:-9999px;top:0;width:900px;height:20px;visibility:hidden;border:0";
    document.body.appendChild(fr);
    const d = fr.contentDocument!;
    d.open();
    d.write(`<!DOCTYPE html><html><head>${NO_NETWORK}</head><body></body></html>`);
    d.close();
    d.body.append(...page.head.childNodes, ...page.body.childNodes);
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

/** What to keep besides the tags and text themselves. */
export interface CleaningRules {
  /** The highlight of a note on the text. */
  mark: (noteId: string) => boolean;
  /** A colour of the text, as #rrggbb. */
  colour: (hex: string) => boolean;
  /** A colour behind the text, as #rrggbb. */
  highlight: (hex: string) => boolean;
}

export const all = () => true;
export const none = () => false;

/** Leaves out colours that are hard to read on light or dark paper. */
export function readable(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lightness = (r * 299 + g * 587 + b * 114) / 1e3;
  return lightness > 45 && lightness < 225;
}

const DRAFT: CleaningRules = { mark: all, colour: all, highlight: all };
/** Notes hold no marks, because those belong to notes on the text. */
const NOTE: CleaningRules = { mark: none, colour: all, highlight: all };
const PASTED: CleaningRules = { mark: none, colour: readable, highlight: none };

export function cleanHtml(html: string | null | undefined, rules: CleaningRules): string {
  const doc = new DOMParser().parseFromString("<body>" + (html || "") + "</body>", "text/html");
  const BLOCK = ["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "tr"];
  const SKIP = ["script", "style", "meta", "head", "title", "link"];
  const fmt = (n: Element, tag: string, r: string): string => {
    const st = (n.getAttribute("style") || "").toLowerCase();
    if (tag !== "b" && /font-weight:\s*(bold|[6-9]00)/.test(st)) r = "<b>" + r + "</b>";
    if (tag !== "i" && /font-style:\s*(italic|oblique)/.test(st)) r = "<i>" + r + "</i>";
    if (tag !== "u" && /text-decoration[^;]*underline/.test(st)) r = "<u>" + r + "</u>";
    let col: string | null = null;
    const cm = st.match(/(?:^|;)\s*color:\s*([^;]+)/);
    if (cm) col = normColour(cm[1]);
    if (!col && n.tagName.toLowerCase() === "font") col = normColour(n.getAttribute("color"));
    if (col && !DEFAULT_TEXT_COLOURS.includes(col) && rules.colour(col))
      r = '<span style="color:' + col + '">' + r + "</span>";
    const hm = st.match(/(?:^|;)\s*background(?:-color)?:\s*([^;]+)/);
    const hl = hm ? normColour(hm[1]) : null;
    if (hl && hl !== "#ffffff" && rules.highlight(hl))
      r = '<span style="background-color:' + hl + '">' + r + "</span>";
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
        out += id && rules.mark(id) ? '<mark data-n="' + id + '">' + inner + "</mark>" : inner;
      } else if (t === "ul" || t === "ol") out += "<" + t + ">" + inner + "</" + t + ">";
      else if (t === "li")
        // An item holds lines, not paragraphs.
        out +=
          "<li>" +
          fmt(n, "", inner.replaceAll("</p><p>", "<br>").replaceAll(/<\/?p>/g, "")) +
          "</li>";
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

/** Cleans the text of a scene. */
export const cleanDraft = (html: string): string => cleanHtml(html, DRAFT);

/** Cleans a note. */
export const cleanNote = (html: string): string => cleanHtml(html, NOTE);

/** Cleans something that was pasted, into a scene's text or a note. */
export const cleanPasted = (html: string): string => cleanHtml(pasteHtml(html), PASTED);
