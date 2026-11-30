/**
 * The new tab that opens a manuscript link.
 * The anchor href stays the real file. This page paints at once, so the
 * 18MB reader does not look like a dead link while Chrome prepares the pages.
 */

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function manuscriptFileHref(href: string): boolean {
  const path = href.split("#")[0]?.split("?")[0] ?? "";
  return path.toLowerCase().endsWith(".pdf");
}

/** about:blank has no base URL, so a same-origin path must be absolute. */
export function absoluteDocumentHref(href: string, origin: string): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return href;
  return new URL(href, origin.endsWith("/") ? origin : `${origin}/`).toString();
}

export function manuscriptOpeningDocument(href: string, label: string): string {
  const safeHref = escapeHtml(href);
  const safeLabel = escapeHtml(label);
  const page = /#page=(\d+)/.exec(href)?.[1];
  const pageLine = page ? ` Page ${page}.` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Opening the manuscript</title>
</head>
<body style="margin:0;height:100vh;display:flex;flex-direction:column;background:#050912;color:#f6e7c1;font:20pt/1.3 system-ui,sans-serif">
<header style="flex:0 0 auto;padding:12px 16px 8px">
<p role="status" style="margin:0">Opening the manuscript.${pageLine}</p>
<p style="margin:8px 0 0">${safeLabel}</p>
<p style="margin:8px 0 0">The reader below can stay blank while this large file is prepared. The link is the same manuscript.</p>
<p style="margin:8px 0 0"><a href="${safeHref}" style="color:#f6e7c1">Open the file itself</a></p>
</header>
<iframe src="${safeHref}" title="${safeLabel}" style="flex:1 1 auto;width:100%;border:0;background:#111"></iframe>
</body>
</html>`;
}
