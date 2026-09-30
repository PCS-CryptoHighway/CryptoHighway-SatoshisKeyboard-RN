/**
 * WS adresi `@env`den gelir (A-2). 1.3 `wss://api.cryptohighway.app`i koda
 * gömmüştü: yerel sunucu ya da hazırlık ortamı hiç denenemiyordu.
 *
 * Sıra: `WS_URL` → yoksa `API_URL`in şeması ws(s)'e çevrilir (sunucu WS'i
 * HTTP sunucusunun kökünde dinler: `new WebSocketServer({ server })`).
 * İkisi de yoksa `null` — bağlanılmaz, fiyat dürüstçe OFFLINE kalır; üretim
 * adresine sessizce düşülmez.
 */
export function wsAdresiCoz(
  wsUrl: string | undefined | null,
  apiUrl: string | undefined | null,
): string | null {
  const acik = (wsUrl ?? '').trim();
  if (acik) {
    return /^wss?:\/\//i.test(acik) ? acik.replace(/\/+$/, '') : null;
  }
  const api = (apiUrl ?? '').trim();
  const eslesme = /^(https?):\/\/([^/?#]+)/i.exec(api);
  if (!eslesme) return null;
  const sema = eslesme[1].toLowerCase() === 'https' ? 'wss' : 'ws';
  return `${sema}://${eslesme[2]}`;
}

/** Token URL'e kodlanarak eklenir (Firebase ID token'ı `.` ve `-` taşır). */
export function wsBaglantiAdresi(taban: string, token: string): string {
  const ayirici = taban.includes('?') ? '&' : '?';
  return `${taban}${ayirici}token=${encodeURIComponent(token)}`;
}
