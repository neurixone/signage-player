// Playlist format shared by the editor and the player.
// Copyright (c) 2026 Neurixmedia LLC. MIT License.

export const VERSION = 1;

/**
 * A playlist:
 * {
 *   v: 1,
 *   name: "Lobby screen",
 *   rotate: 0 | 90 | 180 | 270,
 *   transition: "fade" | "cut",
 *   items: [{ type: "image" | "video" | "web", url, duration, fit: "cover" | "contain",
 *             days?: [0..6], from?: "HH:MM", to?: "HH:MM" }]
 * }
 */
export function emptyPlaylist() {
  return { v: VERSION, name: "My screen", rotate: 0, transition: "fade", items: [] };
}

export function guessType(url) {
  const path = String(url).split(/[?#]/)[0].toLowerCase();
  if (/\.(mp4|webm|m4v|mov|ogv)$/.test(path)) return "video";
  if (/\.(png|jpe?g|gif|webp|avif|svg)$/.test(path)) return "image";
  return "web";
}

export function normalize(raw) {
  const p = { ...emptyPlaylist(), ...(raw || {}) };
  p.rotate = [0, 90, 180, 270].includes(Number(p.rotate)) ? Number(p.rotate) : 0;
  p.transition = p.transition === "cut" ? "cut" : "fade";
  p.items = (Array.isArray(p.items) ? p.items : [])
    .filter((i) => i && typeof i.url === "string" && (/^https?:\/\//i.test(i.url.trim()) || /^samples\/[\w./-]+$/.test(i.url.trim())))
    .map((i) => ({
      type: ["image", "video", "web"].includes(i.type) ? i.type : guessType(i.url),
      url: i.url.trim(),
      duration: Math.max(2, Math.min(3600, Number(i.duration) || 10)),
      fit: i.fit === "contain" ? "contain" : "cover",
      days: Array.isArray(i.days) ? i.days.filter((d) => d >= 0 && d <= 6) : undefined,
      from: /^\d{2}:\d{2}$/.test(i.from || "") ? i.from : undefined,
      to: /^\d{2}:\d{2}$/.test(i.to || "") ? i.to : undefined,
    }));
  return p;
}

/** True when the item is scheduled to show at this moment (local time of the screen). */
export function isActive(item, now = new Date()) {
  if (item.days && item.days.length && !item.days.includes(now.getDay())) return false;
  const minutes = now.getHours() * 60 + now.getMinutes();
  const toMin = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  if (item.from && item.to) {
    const a = toMin(item.from), b = toMin(item.to);
    return a <= b ? minutes >= a && minutes < b : minutes >= a || minutes < b;
  }
  if (item.from) return minutes >= toMin(item.from);
  if (item.to) return minutes < toMin(item.to);
  return true;
}

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text) {
  const b64 = text.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encode(playlist) {
  return toBase64Url(JSON.stringify(playlist));
}

export function decode(text) {
  return normalize(JSON.parse(fromBase64Url(text)));
}

/** Reads a playlist from the page address: #p=<encoded> or ?src=<url of a JSON file>. */
export async function fromLocation(loc = location) {
  const hash = new URLSearchParams(loc.hash.slice(1));
  if (hash.get("p")) return decode(hash.get("p"));
  const src = new URLSearchParams(loc.search).get("src");
  if (src) {
    const res = await fetch(src, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Could not load the playlist (${res.status}).`);
    return normalize(await res.json());
  }
  return null;
}
