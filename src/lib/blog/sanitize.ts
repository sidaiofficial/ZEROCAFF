// Strict zero-dependency HTML sanitizer for rich-text blog articles.
// Strips scripts, iframes, objects, styles, inline event handlers, and unsafe URLs.

const ALLOWED_TAGS = new Set([
  'h2', 'h3', 'h4', 'p', 'br', 'hr',
  'ul', 'ol', 'li',
  'strong', 'b', 'em', 'i', 'u', 's', 'blockquote',
  'a', 'img', 'code', 'pre', 'figure', 'figcaption',
]);

const DROP_WITH_CONTENT = /<(script|style|iframe|object|embed|svg|math|form|textarea|select|button)\b[^>]*>[\s\S]*?<\/\1>/gi;
const SELF_CLOSING_BAD = /<(script|style|iframe|object|embed|input|meta|link|base)\b[^>]*\/?>/gi;

function isSafeUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  if (val.startsWith('/') || val.startsWith('#')) return true;
  try {
    const u = new URL(val);
    return u.protocol === 'https:' || u.protocol === 'http:' || u.protocol === 'mailto:';
  } catch {
    return false;
  }
}

function escapeAttr(val: string): string {
  return val
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function extractAttr(attrs: string, name: string): string | null {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = re.exec(attrs);
  if (!m) return null;
  return (m[1] ?? m[2] ?? m[3] ?? '').trim();
}

export function sanitizeBlogHtml(input: string): string {
  if (!input || typeof input !== 'string') return '';
  let out = input.replace(DROP_WITH_CONTENT, '').replace(SELF_CLOSING_BAD, '');

  out = out.replace(/<\/?([a-zA-Z0-9]+)\b([^>]*)>/g, (full, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (full.startsWith('</')) return `</${tag}>`;
    if (tag === 'br' || tag === 'hr') return `<${tag}>`;

    if (tag === 'a') {
      const href = extractAttr(rawAttrs, 'href') || '';
      if (!isSafeUrl(href)) return '<a>';
      const external = /^https?:\/\//i.test(href);
      return external
        ? `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">`
        : `<a href="${escapeAttr(href)}">`;
    }

    if (tag === 'img') {
      const src = extractAttr(rawAttrs, 'src') || '';
      if (!isSafeUrl(src)) return '';
      const alt = extractAttr(rawAttrs, 'alt') || '';
      return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="lazy">`;
    }

    return `<${tag}>`;
  });

  return out.trim();
}
