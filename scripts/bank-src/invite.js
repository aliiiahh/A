
// ---- group invite: 6-char code, WhatsApp link-preview page (og:*) and a QR PNG for og:image ----
const PAGES_URL = "https://aliiiahh.github.io/Faz3ah/";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // no 0/O/1/I
const CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;
const inviteUrl = (code, pages) => (pages || PAGES_URL) + "#" + code;
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const be32 = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255];
// 1-bit grayscale PNG of a QR code (stored deflate blocks, no compression library needed).
function qrPng(text) {
  const q = qrcode(0, "M"); q.addData(text); q.make();
  const n = q.getModuleCount(), quiet = 4, z = Math.max(4, Math.floor(480 / (n + quiet * 2))), side = (n + quiet * 2) * z, rb = Math.ceil(side / 8);
  const raw = new Uint8Array((rb + 1) * side).fill(0);
  for (let y = 0; y < side; y++) {
    const my = Math.floor(y / z) - quiet; const o = y * (rb + 1) + 1;
    for (let x = 0; x < side; x++) {
      const mx = Math.floor(x / z) - quiet, dark = mx >= 0 && my >= 0 && mx < n && my < n && q.isDark(my, mx);
      if (!dark) raw[o + (x >> 3)] |= 0x80 >> (x & 7);   // 1 = white
    }
  }
  const z0 = [0x78, 0x01]; let a = 1, b = 0; for (let i = 0; i < raw.length; i++) { a = (a + raw[i]) % 65521; b = (b + a) % 65521; }
  const blocks = [];
  for (let p = 0; p < raw.length; p += 65535) { const len = Math.min(65535, raw.length - p); blocks.push(Uint8Array.from([p + len >= raw.length ? 1 : 0, len & 255, len >> 8, ~len & 255, (~len >> 8) & 255]), raw.subarray(p, p + len)); }
  const z1 = Uint8Array.from(be32(((b << 16) | a) >>> 0));
  const cat = parts => { const o = new Uint8Array(parts.reduce((s, x) => s + x.length, 0)); let p = 0; parts.forEach(x => { o.set(x, p); p += x.length; }); return o; };
  const idat = cat([Uint8Array.from(z0)].concat(blocks, [z1]));
  const chunk = (type, data) => { const t = Uint8Array.from(type.split("").map(c => c.charCodeAt(0))), body = cat([t, data]); return cat([Uint8Array.from(be32(data.length)), body, Uint8Array.from(be32(crc32(body)))]); };
  return cat([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", Uint8Array.from(be32(side).concat(be32(side), [1, 0, 0, 0, 0]))), chunk("IDAT", idat), chunk("IEND", new Uint8Array(0))]);
}
// Open Graph data for a code: what WhatsApp shows when the link is pasted.
function inviteMeta(code, base, pages) {
  return { url: base + "/join/" + code, image: base + "/join/" + code + ".png", target: inviteUrl(code, pages), title: "تعال فزّع معنا في فزعة! الكود: " + code, description: "افتح الرابط أو امسح الباركود وانضم للحفلة. كارثة، شنطة، وخطة بسطر واحد." };
}
function invitePage(code, base, pages) {
  const m = inviteMeta(code, base, pages);   // code is validated by CODE_RE, base/pages come from our own request URL / constants
  return "<!doctype html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><title>" + m.title + "</title>" +
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
    "<meta property=\"og:type\" content=\"website\"><meta property=\"og:site_name\" content=\"فزعة\">" +
    "<meta property=\"og:title\" content=\"" + m.title + "\"><meta property=\"og:description\" content=\"" + m.description + "\">" +
    "<meta property=\"og:url\" content=\"" + m.url + "\"><meta property=\"og:image\" content=\"" + m.image + "\">" +
    "<meta property=\"og:image:type\" content=\"image/png\"><meta property=\"og:image:alt\" content=\"باركود الانضمام " + code + "\">" +
    "<meta name=\"twitter:card\" content=\"summary\"><meta name=\"twitter:title\" content=\"" + m.title + "\"><meta name=\"twitter:image\" content=\"" + m.image + "\">" +
    "<meta http-equiv=\"refresh\" content=\"0;url=" + m.target + "\"></head><body style=\"font-family:sans-serif;text-align:center;background:#0a0a0f;color:#fff\">" +
    "<h2>فزعة</h2><p>الكود: <b dir=\"ltr\">" + code + "</b></p><p><a style=\"color:#1de9ff\" href=\"" + m.target + "\">اضغط للانضمام للحفلة</a></p></body></html>";
}
