/**
 * LFA Classic kataloğu Server'dan (KARAR 106 · RN Blok 299).
 * Girdi vektörü `__vektor__/sunucu-katalog.json` Server kaynağının aynasıdır
 * (`item.blueprint.ts` · `seed/start.ts › seedMasterItems` · `KANAL_DEFTERI.LFA_DROP`);
 * `tools/nobet/klasik_katalog.py` N6 bayatlığını ölçer. Satırlar sunucu DTO biçiminde
 * (`items/game/lfa` · `items/equipped/lfa` · `items/harita`); oyuncu verisi uydurulmaz:
 * ad/açıklama/resim seed satırının kendisi, seviye ve yuva yalnız vektörün değişkeni.
 */
import i18next from 'i18next';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';
import vektor from './__vektor__/sunucu-katalog.json';
import {
  ATES_KODU,
  CARPAN_STATLARI,
  KLASIK_SUS,
  KlasikHaritaKarti,
  KlasikSahipSatiri,
  LFA_DUSUS_KANALI,
  kanalSatiri,
  klasikKatalog,
  klasikSus,
  statMetni,
} from '../klasikKatalog';
import type { ItemStatBlueprint } from '../../../services/refinement/refinement.types';

const BP = vektor.blueprints as unknown as Record<string, ItemStatBlueprint>;
const SEED = Object.fromEntries(vektor.katalog.map(k => [k.itemCode, k]));
const DUSUS = vektor.lfaDusus;

/** Sunucu `items/game/lfa` satırı (seed alanları + satırın kendi seviyesi, Server Blok 300). */
const oyunSatiri = (kod: string, id: string, level?: number): KlasikSahipSatiri => ({
  id,
  itemCode: kod,
  name: SEED[kod].name,
  description: SEED[kod].description,
  imageUrl: SEED[kod].imageUrl,
  ...(level === undefined ? {} : { level }),
});
/** Sunucu `items/equipped/lfa` satırı (yuva + seviye hep var). */
const kusanSatiri = (kod: string, id: string, level: number, equippedSlot: number | null): KlasikSahipSatiri => ({
  ...oyunSatiri(kod, id),
  level,
  equippedSlot,
});
/** Sunucu `items/harita` kartı (sahip olunmayan: LFA düşüşü kanalıyla). */
const haritaKarti = (kod: string, sahip = false, kanallar = [DUSUS]): KlasikHaritaKarti => ({
  itemCode: kod,
  name: SEED[kod]?.name ?? kod,
  imageUrl: SEED[kod]?.imageUrl ?? '',
  sahip,
  kanallar,
});

beforeAll(async () => {
  await i18next.init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

describe('klasikKatalog — kaynak Server', () => {
  it('blueprint yoksa (yükleniyor / OFFLINE) katalog bilinmez: boş liste, uydurma kart yok', () => {
    expect(klasikKatalog({ blueprints: undefined, sahipler: [oyunSatiri('APS_MASTER', 'u1', 2)] })).toEqual([]);
    expect(klasikKatalog({ blueprints: null, harita: [haritaKarti('FIRE_MASTER')] })).toEqual([]);
  });

  it('sıra kuşanılı (yuva) → sahip → sahip olunmayan; hayalet kod yok', () => {
    const kartlar = klasikKatalog({
      blueprints: BP,
      sahipler: [
        oyunSatiri('ULTIMATE_MASTER', 'u-ult', 10),
        oyunSatiri('APS_MASTER', 'u-aps', 3),
        oyunSatiri('FIRE_MASTER', 'u-fire', 1),
        // LFA oyununa bağlı scroll (seed) blueprint'te yok → Classic kataloğu dışında
        oyunSatiri('REFINEMENT_BOOST_SCROLL', 'u-scroll', 0),
      ],
      kusanililar: [
        kusanSatiri('FIRE_MASTER', 'u-fire', 1, 2),
        kusanSatiri('APS_MASTER', 'u-aps', 3, 0),
        kusanSatiri('ULTIMATE_MASTER', 'u-ult', 10, null),
      ],
      harita: [
        haritaKarti('APS_MASTER', true),
        // harita önbelleği eski olsa da sahip olunan kod "sahip değilsin" diye ikinci kez çizilmez
        haritaKarti('FIRE_MASTER'),
        haritaKarti('OMEGATSU_MASTER'),
        haritaKarti('REFINEMENT_BOOST_SCROLL'),
      ],
    });
    expect(kartlar.map(k => [k.itemCode, k.equippedSlot, k.sahip])).toEqual([
      ['APS_MASTER', 0, true],
      ['FIRE_MASTER', 2, true],
      ['ULTIMATE_MASTER', null, true],
      ['OMEGATSU_MASTER', null, false],
    ]);
    const kodlar = kartlar.map(k => k.itemCode).join(' ');
    expect(kodlar).not.toMatch(/ITM_10\d|CPS_MASTER|MUGETSU_MASTER/);
    kartlar.forEach(k => expect(Object.keys(BP)).toContain(k.itemCode));
  });

  it('ad, açıklama, resim sunucu satırından; ad yoksa kod olduğu gibi (KARAR 105, harf oyunu yok)', () => {
    const [aps, adsiz] = klasikKatalog({
      blueprints: BP,
      sahipler: [oyunSatiri('APS_MASTER', 'u-aps', 1), { id: 'u-atk', itemCode: 'ATACK_MASTER', level: 0 }],
    });
    expect(aps.ad).toBe('APS Master');
    expect(aps.aciklama).toBe(SEED.APS_MASTER.description);
    expect(aps.imageUrl).toBe(SEED.APS_MASTER.imageUrl);
    expect(adsiz.ad).toBe('ATACK_MASTER');
    expect(adsiz.aciklama).toBeNull();
    expect(adsiz.imageUrl).toBeNull();
  });

  it('stat etiketi Server translationKey, değer Server blueprint × seviye (Reforge ekranıyla aynı formül)', () => {
    const kartlar = klasikKatalog({
      blueprints: BP,
      sahipler: [
        oyunSatiri('APS_MASTER', 'a', 3),
        oyunSatiri('OMEGATSU_MASTER', 'o', 2),
        oyunSatiri('FIRE_MASTER', 'f', 12),
        oyunSatiri('ULTIMATE_MASTER', 'u', 10),
      ],
    });
    const bul = (kod: string) => kartlar.find(k => k.itemCode === kod)!;
    expect(bul('APS_MASTER')).toMatchObject({ statEtiketi: 'item_stats.aps_bonus', statAnahtari: 'apsBonus', statDegeri: 3 });
    expect(bul('OMEGATSU_MASTER')).toMatchObject({ statEtiketi: 'item_stats.omegatsu_multiplier', statDegeri: 3 });
    // FIRE: 0 + 10×1 (standart) + 2×1 (paragon)
    expect(bul('FIRE_MASTER')).toMatchObject({ statEtiketi: 'item_stats.fire_stacks', statDegeri: 12 });
    // ULTIMATE: 20 + 10×5 = 70 → Gold bonusu yüzdesi (KARAR 66)
    expect(bul('ULTIMATE_MASTER')).toMatchObject({ statEtiketi: 'item_stats.usd_multiplier', statDegeri: 70 });
    expect(statMetni(bul('APS_MASTER'), 'en')).toBe('3');
    expect(statMetni(bul('OMEGATSU_MASTER'), 'tr')).toBe('3x');
    expect(statMetni(bul('ULTIMATE_MASTER'), 'en')).toBe('+70% · up to 1,000 Gold a day');
  });

  it('seviye: kuşanılı uç önce, sonra oyun ucu (Server 300); ikisi de yoksa null — 0 basılmaz', () => {
    const [eski] = klasikKatalog({ blueprints: BP, sahipler: [oyunSatiri('APS_MASTER', 'u-aps')] });
    expect(eski.level).toBeNull();
    expect(eski.statDegeri).toBeNull();
    expect(statMetni(eski, 'en')).toBeNull();
    const [birlesik] = klasikKatalog({
      blueprints: BP,
      sahipler: [oyunSatiri('APS_MASTER', 'u-aps')],
      kusanililar: [kusanSatiri('APS_MASTER', 'u-aps', 4, null)],
    });
    expect(birlesik.level).toBe(4);
    expect(birlesik.userItemId).toBe('u-aps');
  });

  it('aynı kod farklı seviyede iki satır → iki kart (her satır kuşanılabilir)', () => {
    const kartlar = klasikKatalog({
      blueprints: BP,
      sahipler: [oyunSatiri('APS_MASTER', 'u-aps-1', 1), oyunSatiri('APS_MASTER', 'u-aps-5', 5)],
    });
    expect(kartlar.map(k => [k.userItemId, k.level])).toEqual([
      ['u-aps-1', 1],
      ['u-aps-5', 5],
    ]);
  });

  it('sahip olunmayan: yalnız LFA düşüşü kanalı olan blueprint eşyası; kanal metni sunucudan EN + TR', () => {
    const baskaKanal = { ...DUSUS, id: 'QUEST_REWARD' };
    const kartlar = klasikKatalog({
      blueprints: BP,
      harita: [
        haritaKarti('OMEGATSU_MASTER'),
        haritaKarti('ATACK_MASTER', false, [baskaKanal]),
        haritaKarti('REFINEMENT_COPY_SCROLL'),
        haritaKarti('FIRE_MASTER', true),
      ],
    });
    expect(kartlar.map(k => k.itemCode)).toEqual(['OMEGATSU_MASTER']);
    const [omega] = kartlar;
    expect(omega).toMatchObject({ ad: 'Omegatsu Master', sahip: false, userItemId: null, level: null, aciklama: null });
    expect(omega.kanallar.map(k => k.id)).toEqual([LFA_DUSUS_KANALI]);
    expect(kanalSatiri(omega.kanallar[0], 'en')).toBe(`${DUSUS.ad} · ${DUSUS.satir}`);
    expect(kanalSatiri(omega.kanallar[0], 'tr')).toBe(`${DUSUS.adTr} · ${DUSUS.satirTr}`);
  });

  it('kozmetik süs yalnız Server kodlarıyla; ateş satırı FIRE_MASTER ile', () => {
    Object.keys(KLASIK_SUS).forEach(kod => expect(Object.keys(BP)).toContain(kod));
    expect(Object.keys(BP)).toContain(ATES_KODU);
    const statlar = new Set(Object.values(BP).flatMap(b => Object.keys(b.baseStats)));
    CARPAN_STATLARI.forEach(s => expect(statlar.has(s)).toBe(true));
    expect(klasikSus('CPS_MASTER')).toBeNull();
    expect(klasikSus('ITM_104')).toBeNull();
    expect(klasikSus('APS_MASTER')?.ikon).toBe('⚡');
  });
});
