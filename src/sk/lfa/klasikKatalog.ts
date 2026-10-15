/**
 * LFA Classic kataloğu — Server'dan (KARAR 106 · Mimari 298 `RN-CLASSIC-KATALOG-MIMARI-NOTU` §6 · RN Blok 299).
 *
 * 1.3'ten devralınan yerel katalog (`constants/items.ts › LFA_ITEMS`) Server'da hiç var olmamış
 * kodları (`ITM_104` · `CPS_MASTER` · `MUGETSU_MASTER`) "sahip değilsin" diye çiziyor, oyuncunun
 * gerçekten sahip olduğu Master'ları göstermiyordu. Katalog artık yalnız sunucunun dört ucundan
 * kurulur; bu modülde eşya kodu sabiti, ad tablosu ve formül KOPYASI yoktur:
 *   · `GET /refinement/blueprints` — hangi kodlar LFA kataloğu (Server `ITEM_BLUEPRINTS`);
 *   · `GET /users/:id/items/kunye/lfa` — kartın stat CÜMLESİ (Server künyesi, motorun okuduğu sayıyla;
 *     KARAR 106 S3 · 109 · RN Blok 314). İstemcide stat formülü yok; uyuyan hâlde sayı yerine
 *     şablonun kendi sözü (sunucu verir);
 *   · `GET /users/:id/items/game/lfa` + `…/equipped/lfa` — sahip olunan satırlar (ad · açıklama ·
 *     resim · seviye · yuva; aynı kod farklı seviyede ayrı satırdır, her satır kendi kartıdır);
 *   · `GET /users/:id/items/harita` — sahip olunmayanlar + "nereden kazanılır" kanalları. Classic
 *     listesine Server'ın "LFA'dan düşer" dediği küme (`LFA_DROP` kanalı) girer.
 * Ad `name ?? itemCode` (KARAR 105; istemci ad üretmez). Seviye yoksa `null` (ZERO LAW: 0 basılmaz).
 * Ekran yüzeyleri (yuvalar · liste · "sahip değilsin" · stat · seviye · Equip) aynen kalır.
 */
import type { ItemStatBlueprint } from '../../services/refinement/refinement.types';
import { esyaAdi } from './rozetPasif';

/** Server'ın LFA düşüş kanalı (`kanal-haritasi.ts › KANAL_DEFTERI.LFA_DROP`). */
export const LFA_DUSUS_KANALI = 'LFA_DROP';

/** Ateş yığını satırı bu eşya kuşanılıyken açılır (Server motoru `FIRE_MASTER` → `fireStackLimit`). */
export const ATES_KODU = 'FIRE_MASTER';

/**
 * KOZMETİK süs — ad değil; ikon (emoji) + tema rengi, Server koduyla anahtarlı. Bilinmeyen kod
 * `null` → ekran nötr ikon/renk çizer. Anahtar kümesi ⊆ Server `ITEM_BLUEPRINTS` (nöbet N3).
 * Renkler 1.3 Classic kartlarının aynısı (eşlemeyle: ITM_104 → FIRE · CPS → APS · MUGETSU → OMEGATSU);
 * `PRISM_REFRACTOR` RN `LoadoutBody`/`LFA3Store` rengi; `ATACK_MASTER` yeni.
 */
export const KLASIK_SUS: Readonly<Record<string, { ikon: string; renk: string }>> = {
  FIRE_MASTER: { ikon: '🔥', renk: '#FF4500' },
  ULTIMATE_MASTER: { ikon: '👑', renk: '#FFD700' },
  APS_MASTER: { ikon: '⚡', renk: '#00BFFF' },
  OMEGATSU_MASTER: { ikon: '🌙', renk: '#000000' },
  ATACK_MASTER: { ikon: '⚔️', renk: '#FF0033' },
  PRISM_REFRACTOR: { ikon: '💠', renk: '#9933FF' },
};

export const BILINMEYEN_IKON = '📦';

export const klasikSus = (kod: string): { ikon: string; renk: string } | null => KLASIK_SUS[kod] ?? null;

/** Sunucunun sahip olunan LFA satırı (`items/game/lfa` · `items/equipped/lfa`; ILFAGameItem ile uyumlu). */
export interface KlasikSahipSatiri {
  id: string;
  itemCode: string;
  name?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  equippedSlot?: number | null;
  /** Server Blok 300'den beri `game/lfa` de taşır; `equipped/lfa` hep taşır. Yoksa null. */
  level?: number | null;
}

/** `items/harita` kanalı (EN + TR sunucudan). */
export interface KlasikKanal {
  id: string;
  ad: string;
  satir: string;
  adTr: string;
  satirTr: string;
}

/** `items/harita` kartı (katalogun tamamı). */
export interface KlasikHaritaKarti {
  itemCode: string;
  name?: string | null;
  imageUrl?: string | null;
  sahip: boolean;
  kanallar?: KlasikKanal[] | null;
  bosDurumMetni?: string | null;
}

/** `items/kunye/lfa` satırı (kod başına; Server `LfaKunyeSatiri`). */
export interface KlasikKunye {
  itemCode: string;
  sahip: boolean;
  level: number | null;
  hal: 'DOLU' | 'UYUYAN';
  cumle: { en: string; tr: string };
  deger: number | null;
}

export interface KlasikKart {
  /** React anahtarı: sahip olunan satırda `userItemId`, değilse `harita:<kod>`. */
  anahtar: string;
  itemCode: string;
  /** Sunucu adı ?? kod (KARAR 105). */
  ad: string;
  /** Sunucu açıklaması; yoksa null (uydurulmaz). */
  aciklama: string | null;
  imageUrl: string | null;
  sahip: boolean;
  userItemId: string | null;
  level: number | null;
  equippedSlot: number | null;
  /**
   * Server künye cümlesi (EN + TR) — motorun bu kartın seviyesinde okuduğu sayıyla. Künye satırı
   * yoksa (eski sunucu / OFFLINE) ya da kodun künye seviyesi bu kartınki değilse (aynı kodun öteki
   * kopyası) null: cümle uydurulmaz, satır çizilmez.
   */
  kunye: { cumle: { en: string; tr: string }; hal: 'DOLU' | 'UYUYAN'; deger: number | null } | null;
  /** Sahip olunmayan kartta bugün açık kazanım kanalları (sunucu sırası). */
  kanallar: KlasikKanal[];
  /** Kanal yoksa sunucunun dürüst boş-durum cümlesi. */
  bosDurumMetni: string | null;
}

export interface KlasikGirdi {
  blueprints?: Readonly<Record<string, ItemStatBlueprint>> | null;
  sahipler?: ReadonlyArray<KlasikSahipSatiri> | null;
  kusanililar?: ReadonlyArray<KlasikSahipSatiri> | null;
  harita?: ReadonlyArray<KlasikHaritaKarti> | null;
  kunye?: ReadonlyArray<KlasikKunye> | null;
}

const dolu = (s: string | null | undefined): s is string => typeof s === 'string' && s.trim() !== '';
const yuvaMi = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n);
const seviye = (n: number | null | undefined): number | null => (yuvaMi(n) ? n : null);

/** Künye satırı bu karta ait mi: sahip kartta aynı seviye, sahip olunmayan kartta sahipsiz satır. */
const kunyeBul = (
  kunyeler: ReadonlyArray<KlasikKunye> | null | undefined,
  kod: string,
  sahip: boolean,
  level: number | null,
): KlasikKart['kunye'] => {
  const k = (kunyeler ?? []).find(x => x && x.itemCode === kod);
  if (!k || !k.cumle || !dolu(k.cumle.en) || !dolu(k.cumle.tr)) return null;
  if (sahip ? !(k.sahip && k.level === level) : k.sahip) return null;
  return { cumle: { en: k.cumle.en, tr: k.cumle.tr }, hal: k.hal === 'UYUYAN' ? 'UYUYAN' : 'DOLU', deger: k.deger ?? null };
};

/**
 * Kartlar: kuşanılı (yuva sırası) → sahip olunan (sunucu sırası) → sahip olunmayan (harita sırası).
 * Blueprint'ler yoksa (yükleniyor / OFFLINE) katalog bilinmez → boş liste (uydurma kart yok).
 */
export const klasikKatalog = ({ blueprints, sahipler, kusanililar, harita, kunye }: KlasikGirdi): KlasikKart[] => {
  if (!blueprints) return [];
  const bpBul = (kod: string): ItemStatBlueprint | null =>
    Object.prototype.hasOwnProperty.call(blueprints, kod) ? blueprints[kod] : null;

  // Aynı satır iki uçtan gelebilir (`equipped/lfa` ⊇ `game/lfa`): id ile birleşir, yuva/seviye kuşanılı uçtan.
  const satirlar = new Map<string, KlasikSahipSatiri>();
  const sira: string[] = [];
  for (const kaynak of [sahipler ?? [], kusanililar ?? []]) {
    for (const s of kaynak) {
      if (!s || !dolu(s.id) || !dolu(s.itemCode)) continue;
      const onceki = satirlar.get(s.id);
      if (!onceki) sira.push(s.id);
      satirlar.set(s.id, {
        ...onceki,
        ...s,
        name: dolu(s.name) ? s.name : onceki?.name,
        description: dolu(s.description) ? s.description : onceki?.description,
        imageUrl: dolu(s.imageUrl) ? s.imageUrl : onceki?.imageUrl,
        level: seviye(s.level) ?? seviye(onceki?.level),
        equippedSlot: yuvaMi(s.equippedSlot) ? s.equippedSlot : yuvaMi(onceki?.equippedSlot) ? onceki!.equippedSlot : null,
      });
    }
  }

  const sahipKartlari: KlasikKart[] = [];
  for (const id of sira) {
    const s = satirlar.get(id)!;
    const bp = bpBul(s.itemCode);
    if (!bp) continue;
    const level = seviye(s.level);
    sahipKartlari.push({
      anahtar: id,
      itemCode: s.itemCode,
      ad: esyaAdi(s.itemCode, s.name),
      aciklama: dolu(s.description) ? s.description : null,
      imageUrl: dolu(s.imageUrl) ? s.imageUrl : null,
      sahip: true,
      userItemId: id,
      level,
      equippedSlot: yuvaMi(s.equippedSlot) ? s.equippedSlot : null,
      kunye: kunyeBul(kunye, s.itemCode, true, level),
      kanallar: [],
      bosDurumMetni: null,
    });
  }
  const kusanili = sahipKartlari
    .filter(k => k.equippedSlot !== null)
    .sort((a, b) => (a.equippedSlot as number) - (b.equippedSlot as number));
  const bosta = sahipKartlari.filter(k => k.equippedSlot === null);

  const sahipKodlar = new Set(sahipKartlari.map(k => k.itemCode));
  const yok: KlasikKart[] = [];
  for (const h of harita ?? []) {
    if (!h || h.sahip || !dolu(h.itemCode) || sahipKodlar.has(h.itemCode)) continue;
    const bp = bpBul(h.itemCode);
    const kanallar = (h.kanallar ?? []).filter(k => k && dolu(k.id));
    if (!bp || !kanallar.some(k => k.id === LFA_DUSUS_KANALI)) continue;
    sahipKodlar.add(h.itemCode);
    yok.push({
      anahtar: `harita:${h.itemCode}`,
      itemCode: h.itemCode,
      ad: esyaAdi(h.itemCode, h.name),
      aciklama: null,
      imageUrl: dolu(h.imageUrl) ? h.imageUrl : null,
      sahip: false,
      userItemId: null,
      level: null,
      equippedSlot: null,
      kunye: kunyeBul(kunye, h.itemCode, false, null),
      kanallar,
      bosDurumMetni: dolu(h.bosDurumMetni) ? h.bosDurumMetni : null,
    });
  }
  return [...kusanili, ...bosta, ...yok];
};

/** Kanal satırı oyuncunun dilinde: "LFA Drop · Every Omegatsu you close rolls once. …". */
export const kanalSatiri = (k: KlasikKanal, dil: 'en' | 'tr'): string =>
  dil === 'tr' ? `${k.adTr} · ${k.satirTr}` : `${k.ad} · ${k.satir}`;

/** Künye cümlesi oyuncunun dilinde (sunucu iki dili birlikte verir); yoksa null. */
export const kunyeMetni = (kart: Pick<KlasikKart, 'kunye'>, dil: 'en' | 'tr'): string | null =>
  kart.kunye ? (dil === 'tr' ? kart.kunye.cumle.tr : kart.kunye.cumle.en) : null;
