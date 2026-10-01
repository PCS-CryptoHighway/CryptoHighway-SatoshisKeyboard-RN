/**
 * SOSYAL ÇEKİRDEK — React'siz, saatsiz, test edilebilir (A-14).
 *
 * iOS `ChatViewModel` · `DirectMessageViewModel` · `DmInboxViewModel` ·
 * `RealTimeService` (chat zarfları) kurallarının RN karşılığı. Sunucu tek
 * gerçektir (`Server features/chat`): küfür filtresi, engelleme (yayın ANINDA,
 * engellenenin mesajı cihaza HİÇ ULAŞMAZ), kanal yetkisi, DM anahtarı orada.
 * İstemci bunları TEKRARLAMAZ; yalnız araçları sunar ve sonucu söyler.
 *
 * Şekil DENETLENİR, cast EDİLMEZ: WS yükü bir iddiadır; uymayan zarf yok
 * sayılır (uydurma satır çizilmez).
 */
import serverSozlesmesi from './sozlesme/server-sohbet.json';
import iosTablosu from './sozlesme/ios-sosyal.json';
import { sosyalDil, sosyalT, sosyalTf } from './dil';

export const DUNYA_KANALI = 'world';

/**
 * Sunucu sınırı (`chat.service § MAX_UZUNLUK`) — üreticiden gelir, elle
 * yazılmaz. Bir KURAL değil GÖSTERGE: oyuncu 301. karakteri gönderdikten
 * sonra öğrenmemeli; reddi yine sunucu verir.
 */
export const AZAMI_UZUNLUK: number = serverSozlesmesi.azamiUzunluk;

/** Geçmiş isteğinin satır sayısı (iOS `chatRequestHistory(limit: 50)`). */
export const GECMIS_SINIRI = 50;

// ── Tipler ────────────────────────────────────────────────────────────────

export type SohbetMesaji = {
  id: string;
  channel: string;
  senderId: string;
  /** ⚠ Opsiyonel ve KASITLI (iOS notu): eksik ad "bilinmiyor"dur, "yok" değil. */
  senderUsername: string | null;
  body: string;
  createdAt: string;
};

export type GonderimSonucu =
  | { ok: true; messageId: string; channel: string }
  | { ok: false; kod: string | null; bitis: string | null };

export type DmSohbeti = {
  channel: string;
  peerId: string;
  peerUsername: string | null;
  sonMesaj: string;
  sonMesajAt: string;
  okunmamis: number;
};

// ── Zarf çözücüler (Server `chat.socket.ts` / `wssOnline.ts` şekilleri) ──

const nesne = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const dize = (v: unknown): string | null => (typeof v === 'string' ? v : null);
/** `createdAt` sunucuda `Date` — JSON'da ISO dizesi. */
const zaman = (v: unknown): string => (typeof v === 'string' ? v : '');

const satirCoz = (v: unknown, kanal: string): SohbetMesaji | null => {
  const o = nesne(v);
  const id = dize(o?.id);
  const senderId = dize(o?.senderId);
  const body = dize(o?.body);
  if (!o || !id || !senderId || body === null) return null;
  return { id, channel: kanal, senderId, senderUsername: dize(o.senderUsername), body, createdAt: zaman(o.createdAt) };
};

/** `chat:message` yükü. */
export const mesajCoz = (payload: unknown): SohbetMesaji | null => {
  const kanal = dize(nesne(payload)?.channel);
  return kanal ? satirCoz(payload, kanal) : null;
};

/**
 * `chat:history` yükü → ESKİDEN YENİYE. Sunucu YENİDEN ESKİYE verir
 * (`orderBy: desc`); ekran eskiden yeniye okunur (iOS `reversed()`).
 */
export const gecmisCoz = (payload: unknown): { kanal: string; mesajlar: SohbetMesaji[] } | null => {
  const o = nesne(payload);
  const kanal = dize(o?.channel);
  if (!o || !kanal || !Array.isArray(o.messages)) return null;
  const mesajlar = o.messages.map(m => satirCoz(m, kanal)).filter((m): m is SohbetMesaji => m !== null);
  return { kanal, mesajlar: mesajlar.reverse() };
};

/**
 * `chat:sendResult` — sunucu BAŞARIYI da REDDİ de aynı tipte döndürür.
 * ⚠ Alan adları sunucunun: `kod` · `mesaj` · `bitis` (iOS zarfı da böyle).
 */
export const sonucCoz = (payload: unknown): GonderimSonucu | null => {
  const o = nesne(payload);
  if (!o || typeof o.ok !== 'boolean') return null;
  if (o.ok) {
    const messageId = dize(o.messageId);
    const channel = dize(o.channel);
    return messageId && channel ? { ok: true, messageId, channel } : null;
  }
  return { ok: false, kod: dize(o.kod), bitis: dize(o.bitis) };
};

// ── Liste kuralları ───────────────────────────────────────────────────────

/**
 * Mükerrer koruması: yeniden bağlanmada geçmiş yeniden gelebilir. Aynı id iki
 * kez listeye girerse oyuncu aynı mesajı iki kez görür (iOS notu).
 */
export const mesajEkle = (liste: SohbetMesaji[], m: SohbetMesaji): SohbetMesaji[] =>
  liste.some(x => x.id === m.id) ? liste : [...liste, m];

/**
 * Engellenen kişinin GEÇMİŞ mesajları da ekrandan düşer — sunucu sonrasını
 * zaten göndermez, ama kalan eski satırlar "engelleme çalışmadı" derdi.
 */
export const gondereniDusur = (liste: SohbetMesaji[], senderId: string): SohbetMesaji[] =>
  liste.filter(m => m.senderId !== senderId);

/**
 * Ekranda görünecek ad — ad yoksa kimliğin ilk 8 hanesi. Uydurma takma ad
 * ÜRETİLMEZ (olmayan bir kişi gösterirdi).
 */
export const gorunenAd = (m: Pick<SohbetMesaji, 'senderUsername' | 'senderId'>): string =>
  m.senderUsername ? `@${m.senderUsername}` : `@${m.senderId.slice(0, 8)}`;

export const dmGorunenAd = (t: Pick<DmSohbeti, 'peerUsername' | 'peerId'>): string =>
  t.peerUsername ?? t.peerId.slice(0, 8);

export const bosMu = (taslak: string): boolean => taslak.trim().length === 0;

/**
 * Taslak sınırı. Sunucu `govde.length > 300` ile ölçer — JS `length` = UTF-16
 * birimi; burada da aynı birim (iOS `prefix` grafem sayar ve emojide sunucudan
 * ayrışabilir). Bir vekil çiftini ortadan bölmez.
 */
export const taslakKirp = (taslak: string): string => {
  if (taslak.length <= AZAMI_UZUNLUK) return taslak;
  let kes = taslak.slice(0, AZAMI_UZUNLUK);
  const son = kes.charCodeAt(kes.length - 1);
  if (son >= 0xd800 && son <= 0xdbff) kes = kes.slice(0, -1);
  return kes;
};

// ── DM kanalı ─────────────────────────────────────────────────────────────

/**
 * DM anahtarı İSTEMCİDE KURULMAZ — sunucudan ÖĞRENİLİR (`chat:history`
 * cevabı). Burada yalnız gelen anahtarın BU sohbete ait olduğu denetlenir:
 * `dm:<a>|<b>` iki parçası tam olarak {ben, karşı taraf}. (iOS `contains`
 * kullanıyor; tam parça eşlemesi bir kimliğin başka kimliğin içinde geçtiği
 * hâli de reddeder.)
 */
export const dmKanaliMi = (kanal: string, peerId: string, benimId: string | null | undefined): boolean => {
  if (!kanal.startsWith('dm:')) return false;
  const p = kanal.slice(3).split('|');
  if (p.length !== 2 || !p.includes(peerId)) return false;
  return benimId ? p.includes(benimId) && (peerId !== benimId) : true;
};

// ── Gönderim defteri ──────────────────────────────────────────────────────

/**
 * `chat:sendResult` KANALSIZ bir cevaptır (red kolunda kanal yok) ve aynı
 * sokete birden çok yüzey (dünya sohbeti, DM, ileride terminalin FUN CHAT
 * paneli) yazabilir. Her yüzey yalnız KENDİ gönderdiğinin cevabını alır:
 * bekleyen yoksa cevap onun değildir; başarı kolunda kanal da eşleşmelidir.
 */
export type Defter = readonly string[];

export const deftereYaz = (d: Defter, govde: string): Defter => [...d, govde];

export const defterdenDus = (
  d: Defter,
  s: GonderimSonucu,
  kanalim: string | null,
): { defter: Defter; govde: string } | null => {
  if (d.length === 0) return null;
  if (s.ok && s.channel !== kanalim) return null;
  return { defter: d.slice(1), govde: d[0] };
};

/**
 * Sunucu, gönderene kendi mesajını YAYINLAMAZ (`chat.socket.ts`:
 * `aboneler(...).filter(u => u !== userId …)`). Onaylanan mesaj, sunucunun
 * verdiği kimlikle listeye yazılır — uydurma değil, sunucunun kaydı.
 * (iOS bunu yapmıyor: kendi mesajın ekran yeniden açılana dek görünmüyor —
 * DURUM bulgusu.) `createdAt` istemci saatidir; ekranda gösterilmez, sonraki
 * geçmiş cevabı listeyi zaten bütünüyle değiştirir.
 */
export const onayliMesaj = (s: Extract<GonderimSonucu, { ok: true }>, govde: string, benimId: string): SohbetMesaji => ({
  id: s.messageId,
  channel: s.channel,
  senderId: benimId,
  senderUsername: null,
  body: govde.trim(),
  createdAt: new Date().toISOString(),
});

// ── Cümleler ──────────────────────────────────────────────────────────────

const GONDERIM_KODLARI: Record<string, string> = iosTablosu.gonderimKodlari;
const REST_KODLARI: Record<string, string> = iosTablosu.restKodlari;
export const SOHBET_KODLARI = { gonderim: GONDERIM_KODLARI, rest: REST_KODLARI, varsayilan: iosTablosu.gonderimVarsayilani };

/**
 * Susturma cümlesi — SÜREYİ söyler. Bitiş bilinmiyorsa UYDURULMAZ: süresiz
 * cümle kullanılır (iOS `susturmaCumlesi`).
 */
export const susturmaCumlesi = (bitis: string | null): string => {
  const t = bitis ? new Date(bitis) : null;
  if (!t || Number.isNaN(t.getTime())) return sosyalT('chat.error.muted');
  let metin: string;
  try {
    metin = t.toLocaleString(sosyalDil() === 'tr' ? 'tr-TR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    metin = t.toISOString();
  }
  return sosyalTf('chat.error.mutedUntil', metin);
};

/**
 * Sunucu kodunu oyuncunun okuyabileceği cümleye çevirir — KOD BAŞINA AYRI
 * CÜMLE (tek "gönderilemedi" oyuncuyu kendi hatasını göremez bırakır).
 * Engelleme cümlesi KİMİN engellediğini söylemez (sunucu iki yönde aynı
 * hatayı döndürür; iOS notu).
 */
export const gonderimCumlesi = (kod: string | null, bitis: string | null = null): string => {
  if (kod === 'CHAT_MUTED') return susturmaCumlesi(bitis);
  return sosyalT((kod && GONDERIM_KODLARI[kod]) || iosTablosu.gonderimVarsayilani);
};

/** Rapor/engelle (REST) reddi: kodu biliniyorsa kendi cümlesi, yoksa eylemin "olmadı" cümlesi. */
export const restCumlesi = (kod: string | undefined, yedekAnahtar: 'chat.block.failed' | 'chat.report.failed'): string =>
  sosyalT((kod && REST_KODLARI[kod]) || yedekAnahtar);

// ── Gelen kutusu kuralları (iOS `DmInboxViewModel`) ──────────────────────

/** `GET /chat/threads` `data` dizisi — şekli tutmayan satır düşer. */
export const sohbetleriCoz = (data: unknown): DmSohbeti[] | null => {
  if (!Array.isArray(data)) return null;
  const out: DmSohbeti[] = [];
  for (const v of data) {
    const o = nesne(v);
    const channel = dize(o?.channel);
    const peerId = dize(o?.peerId);
    if (!o || !channel || !peerId || typeof o.okunmamis !== 'number') continue;
    out.push({
      channel,
      peerId,
      peerUsername: dize(o.peerUsername),
      sonMesaj: dize(o.sonMesaj) ?? '',
      sonMesajAt: zaman(o.sonMesajAt),
      okunmamis: o.okunmamis,
    });
  }
  return out;
};

/**
 * Canlı DM'i listeye işler. Sayı SUNUCUDAN gelmeye devam eder: buradaki artış
 * yalnız bir ARA; sonraki çekim gerçeği yazar. O an okunan sohbetin sayacı
 * ARTMAZ. Bilinmeyen kanal için satır UYDURULMAZ: `bilinmeyen` → sunucuya sor.
 */
export const canliDmIsle = (
  liste: DmSohbeti[],
  m: SohbetMesaji,
  acikKanal: string | null,
): { liste: DmSohbeti[]; bilinmeyen: boolean } => {
  if (!m.channel.startsWith('dm:')) return { liste, bilinmeyen: false };
  const i = liste.findIndex(t => t.channel === m.channel);
  if (i < 0) return { liste, bilinmeyen: true };
  const t = liste[i];
  const yeni: DmSohbeti = { ...t, sonMesaj: m.body, okunmamis: m.channel === acikKanal ? t.okunmamis : t.okunmamis + 1 };
  // En son konuşulan ÜSTE — listenin kendi sırası.
  return { liste: [yeni, ...liste.slice(0, i), ...liste.slice(i + 1)], bilinmeyen: false };
};

/** Okundu imi ÖNCE yerel — rozet bir sonraki çekime kadar yalan söylemesin. */
export const okunduYerel = (liste: DmSohbeti[], peerId: string): DmSohbeti[] => {
  const i = liste.findIndex(t => t.peerId === peerId);
  if (i < 0 || liste[i].okunmamis === 0) return liste;
  const kopya = liste.slice();
  kopya[i] = { ...liste[i], okunmamis: 0 };
  return kopya;
};

export const toplamOkunmamis = (liste: DmSohbeti[]): number => liste.reduce((s, t) => s + t.okunmamis, 0);
