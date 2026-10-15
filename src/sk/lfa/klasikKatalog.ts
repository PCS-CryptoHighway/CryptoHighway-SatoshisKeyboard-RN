/**
 * LFA Classic kataloğu — Server'dan (KARAR 106 · Mimari 298 `RN-CLASSIC-KATALOG-MIMARI-NOTU` §6 · RN Blok 299).
 *
 * 1.3'ten devralınan yerel katalog (`constants/items.ts › LFA_ITEMS`) Server'da hiç var olmamış
 * kodları (`ITM_104` · `CPS_MASTER` · `MUGETSU_MASTER`) "sahip değilsin" diye çiziyor, oyuncunun
 * gerçekten sahip olduğu Master'ları göstermiyordu. Katalog artık yalnız sunucunun dört ucundan
 * kurulur; bu modülde eşya kodu sabiti, ad tablosu ve formül KOPYASI yoktur:
 *   · `GET /refinement/blueprints` — hangi kodlar LFA kataloğu (Server `ITEM_BLUEPRINTS`),
 *     stat etiketi (`translationKey` → `item_stats.*`) ve değeri (`calculateItemStats`, Reforge
 *     ekranıyla aynı fonksiyon);
 *   · `GET /users/:id/items/game/lfa` + `…/equipped/lfa` — sahip olunan satırlar (ad · açıklama ·
 *     resim · seviye · yuva; aynı kod farklı seviyede ayrı satırdır, her satır kendi kartıdır);
 *   · `GET /users/:id/items/harita` — sahip olunmayanlar + "nereden kazanılır" kanalları. Classic
 *     listesine Server'ın "LFA'dan düşer" dediği küme (`LFA_DROP` kanalı) girer.
 * Ad `name ?? itemCode` (KARAR 105; istemci ad üretmez). Seviye yoksa `null` (ZERO LAW: 0 basılmaz).
 * Ekran yüzeyleri (yuvalar · liste · "sahip değilsin" · stat · seviye · Equip) aynen kalır.
 */
import type { ItemStatBlueprint } from '../../services/refinement/refinement.types';
import { calculateItemStats } from '../../utils/refinementUtils';
import { carpanMetni, sayiMetni } from '../sayi/sayi';
import { esyaAdi, goldBonusDegeri, ULTIMATE_KODU } from './rozetPasif';

/** Server'ın LFA düşüş kanalı (`kanal-haritasi.ts › KANAL_DEFTERI.LFA_DROP`). */
export const LFA_DUSUS_KANALI = 'LFA_DROP';

/** Ateş yığını satırı bu eşya kuşanılıyken açılır (Server motoru `FIRE_MASTER` → `fireStackLimit`). */
export const ATES_KODU = 'FIRE_MASTER';

/** Çarpan olarak okunan statlar (KARAR 62 c: sonda `x`) — adlar Server `baseStats` anahtarları. */
export const CARPAN_STATLARI: ReadonlySet<string> = new Set(['omegatsuMultiplier', 'leverageMultiplier']);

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
  /** `item_stats.*` — Server `translationKey`; yoksa null (satır çizilmez). */
  statEtiketi: string | null;
  statAnahtari: string | null;
  /** `calculateItemStats(blueprint, level)`; seviye yoksa null. */
  statDegeri: number | null;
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
}

const dolu = (s: string | null | undefined): s is string => typeof s === 'string' && s.trim() !== '';
const yuvaMi = (n: number | null | undefined): n is number => typeof n === 'number' && Number.isFinite(n);
const seviye = (n: number | null | undefined): number | null => (yuvaMi(n) ? n : null);

const statBilgisi = (bp: ItemStatBlueprint, level: number | null) => {
  const statAnahtari = Object.keys(bp.baseStats)[0] ?? null;
  const statDegeri =
    statAnahtari !== null && level !== null ? calculateItemStats(bp, level)[statAnahtari] ?? null : null;
  return { statAnahtari, statDegeri, statEtiketi: dolu(bp.translationKey) ? bp.translationKey : null };
};

/**
 * Kartlar: kuşanılı (yuva sırası) → sahip olunan (sunucu sırası) → sahip olunmayan (harita sırası).
 * Blueprint'ler yoksa (yükleniyor / OFFLINE) katalog bilinmez → boş liste (uydurma kart yok).
 */
export const klasikKatalog = ({ blueprints, sahipler, kusanililar, harita }: KlasikGirdi): KlasikKart[] => {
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
      ...statBilgisi(bp, level),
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
      ...statBilgisi(bp, null),
      kanallar,
      bosDurumMetni: dolu(h.bosDurumMetni) ? h.bosDurumMetni : null,
    });
  }
  return [...kusanili, ...bosta, ...yok];
};

/** Kanal satırı oyuncunun dilinde: "LFA Drop · Every Omegatsu you close rolls once. …". */
export const kanalSatiri = (k: KlasikKanal, dil: 'en' | 'tr'): string =>
  dil === 'tr' ? `${k.adTr} · ${k.satirTr}` : `${k.ad} · ${k.satir}`;

/**
 * Stat değeri metni: Ultimate → Gold bonusu yüzdesi + tavan (KARAR 66; kod adı `usdMultiplier`);
 * çarpan statları → `2x` (KARAR 62 c); öteki → sayı. Değer yoksa null.
 */
export const statMetni = (kart: Pick<KlasikKart, 'itemCode' | 'statAnahtari' | 'statDegeri'>, dil: 'en' | 'tr'): string | null => {
  if (kart.statDegeri === null || kart.statAnahtari === null) return null;
  if (kart.itemCode === ULTIMATE_KODU) return goldBonusDegeri(kart.statDegeri);
  if (CARPAN_STATLARI.has(kart.statAnahtari)) return carpanMetni(kart.statDegeri, dil);
  return sayiMetni(kart.statDegeri, dil);
};
