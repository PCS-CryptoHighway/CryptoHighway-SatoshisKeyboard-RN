/**
 * WS MESAJ SETİ — Server `src/sockets/wssOnline.ts`in aynası (A-2, 2026-09-28)
 *
 * Tek kaynak sunucudur; bu dosya onu SALT OKUYARAK yazıldı ve
 * `__tests__/ws/mesajSeti.test.ts` iki listeyi her koşuda karşılaştırır.
 * Sunucuya yeni bir tip eklenip buraya eklenmezse nöbet kırmızı yanar.
 *
 * 1.3'ün RN istemcisi `pnl` ve `positions` konularına abone oluyordu; sunucu
 * bu adları HİÇ tanımıyor (allowlist `presence|pcs|activeMissions|…`), yani
 * abonelik sessizce boşa gidiyordu. Doğru adlar: `pcs` ve `activeMissions`.
 */

/** Sunucunun `subscribe` allowlist'i (wssOnline.ts › case 'subscribe'). */
export const KONULAR = [
  'presence',
  'pcs',
  'activeMissions',
  'notifications',
  'liveEvents',
  'leaderboard',
] as const;
export type Konu = (typeof KONULAR)[number];

/** İstemcinin sunucuya yollayabildiği tipler (wssOnline.ts › switch). */
export const GIDEN_TIPLER = [
  'subscribe',
  'updateWatch',
  'unsubscribe',
  'manualCloseRequest',
  'refreshAuth',
  'lfa:action',
  'chat:subscribe',
  'chat:unsubscribe',
  'chat:send',
  'chat:history',
] as const;
export type GidenTip = (typeof GIDEN_TIPLER)[number];

/** Sunucunun wssOnline.ts içinden yolladığı tipler. */
export const GELEN_TIPLER = [
  'errorResponse',
  'reauthRequired',
  'sessionReplaced',
  'onlineCount',
  'positionsReady',
  'subscribed',
  'watchUpdated',
  'unsubscribed',
  'manualCloseSuccess',
  'manualCloseError',
  'authRefreshed',
  'chat:subscribed',
  'chat:sendResult',
  'chat:history',
  'positionClosedDetail',
  'positionsDirty',
  'clash:changed',
  'pnlUpdate',
  'equityUpdate',
  'notificationReceived',
  'lfa:state_update',
  'market:price_update',
  'liveEvent:leaderboard',
  'leaderboard:update',
  // SK (2.0) · M2 — bakiye TAŞIMAZ, yalnız dürter; istemci REST'ten yeniden
  // okur (`cuzdanDurtusu.ts`). Şema: `{ type, payload: { reason } }`.
  'sk:wallet',
] as const;

/**
 * Aynı sokete wssOnline.ts DIŞINDAKİ dosyaların yazdığı tipler. Nöbet bunları
 * wssOnline.ts'te aramaz; kaynak dosya yanında yazılı.
 */
export const DIS_KAYNAKLI_GELEN_TIPLER = [
  'chat:message', // features/chat/chat.socket.ts
  'lfa:action_rejected', // features/lfa/lfa.socket.ts
  'lfa:omegatsu_result', // features/lfa/lfa.socket.ts
  'signal:update', // features/mission/signal.channel.ts › SIGNAL_WS_TYPE
] as const;

export type GelenTip =
  | (typeof GELEN_TIPLER)[number]
  | (typeof DIS_KAYNAKLI_GELEN_TIPLER)[number];

/**
 * Sunucunun kapanış kodları ve istemcinin cevabı.
 *  1008 Missing token / Auth failed → token değişene dek bekle
 *  4000 Replaced by new connection  → ASLA kendiliğinden bağlanma (döngü)
 *  4001 Auth expired / refresh fail → taze token al, bir kez dene
 *  4003 UID mismatch                → bekle (kimlik değişti)
 */
export const KAPANIS = {
  normal: 1000,
  kimlikYok: 1008,
  devredildi: 4000,
  yetkiDoldu: 4001,
  kimlikUyusmaz: 4003,
} as const;
