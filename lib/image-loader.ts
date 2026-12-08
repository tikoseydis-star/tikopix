/**
 * next/image loader that resizes images on the source CDNs instead of the host:
 * Sanity (cdn.sanity.io) and Unsplash both resize/convert through URL params.
 * This keeps image traffic off Netlify (no Image CDN transformations, no bandwidth),
 * which is what burns the free plan's monthly credits.
 * Local files in /public are served as-is (they are already web-sized).
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://cdn.sanity.io/") || src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    // Keep the requested crop ratio when the source URL fixes both w and h (Unsplash demo images)
    const w0 = Number(url.searchParams.get("w"));
    const h0 = Number(url.searchParams.get("h"));
    if (w0 && h0) url.searchParams.set("h", String(Math.round((h0 * width) / w0)));
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", src.includes("unsplash") ? "crop" : "max");
    return url.toString();
  }
  // Local image: width hint only (ignored by the static file server)
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
