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
  KLASIK_SUS,
  KlasikHaritaKarti,
  KlasikSahipSatiri,
  LFA_DUSUS_KANALI,
  kanalSatiri,
  klasikKatalog,
  klasikSus,
  kunyeMetni,
} from '../klasikKatalog';
import type { ItemStatBlueprint } from '../../../services/refinement/refinement.types';
import { calculateItemStats } from '../../../utils/refinementUtils';

const BP = vektor.blueprints as unknown as Record<string, ItemStatBlueprint>;
const SEED = Object.fromEntries(vektor.katalog.map(k => [k.itemCode, k]));
const DUSUS = vektor.lfaDusus;
const KS = vektor.kunyeSablon as Record<string, { sablonEN: string; sablonTR: string; uyuyanEN: string; uyuyanTR: string }>;

/**
 * Sunucu `items/kunye/lfa` satırı — Server `lfaKunyeSatiriDerle` aynası: künye şablonu (vektör, Server
 * `DAL_KAYDI`) + motorun okuduğu sayı (`deger`); uyuyan hâlde şablonun kendi sözü.
 */
const kunyeSatiri = (kod: string, sahip: boolean, level: number | null, deger: number | null, hal: 'DOLU' | 'UYUYAN' = 'DOLU') => ({
  itemCode: kod,
  sahip,
  level,
  hal,
  deger,
  cumle:
    hal === 'UYUYAN'
      ? { en: KS[kod].uyuyanEN, tr: KS[kod].uyuyanTR }
      : { en: KS[kod].sablonEN.replace('{n}', String(deger)), tr: KS[kod].sablonTR.replace('{n}', String(deger)) },
});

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
    // X204: seed adresi boş dize → katalog boşu null'a çevirir (adsız satırla aynı kural); iOS/RN yerel SVG'yi itemCode'dan çizer.
    expect(SEED.APS_MASTER.imageUrl).toBe('');
    expect(aps.imageUrl).toBe(SEED.APS_MASTER.imageUrl || null);
    expect(adsiz.ad).toBe('ATACK_MASTER');
    expect(adsiz.aciklama).toBeNull();
    expect(adsiz.imageUrl).toBeNull();
  });

  it('stat cümlesi Server künye ucundan, motorun okuduğu sayıyla (KARAR 106 S3 · 109); istemcide formül yok', () => {
    const kartlar = klasikKatalog({
      blueprints: BP,
      sahipler: [
        oyunSatiri('APS_MASTER', 'a', 3),
        oyunSatiri('OMEGATSU_MASTER', 'o', 2),
        oyunSatiri('FIRE_MASTER', 'f', 12),
        oyunSatiri('ULTIMATE_MASTER', 'u', 10),
      ],
      kunye: [
        kunyeSatiri('APS_MASTER', true, 3, 3),
        kunyeSatiri('OMEGATSU_MASTER', true, 2, 2), // motor max(1, L)
        kunyeSatiri('FIRE_MASTER', true, 12, 12),
        kunyeSatiri('ULTIMATE_MASTER', true, 10, 70),
      ],
    });
    const bul = (kod: string) => kartlar.find(k => k.itemCode === kod)!;
    expect(kunyeMetni(bul('APS_MASTER'), 'tr')).toBe(KS.APS_MASTER.sablonTR.replace('{n}', '3'));
    expect(kunyeMetni(bul('APS_MASTER'), 'en')).toBe(KS.APS_MASTER.sablonEN.replace('{n}', '3'));
    expect(kunyeMetni(bul('OMEGATSU_MASTER'), 'en')).toBe(KS.OMEGATSU_MASTER.sablonEN.replace('{n}', '2'));
    expect(kunyeMetni(bul('FIRE_MASTER'), 'tr')).toBe(KS.FIRE_MASTER.sablonTR.replace('{n}', '12'));
    expect(kunyeMetni(bul('ULTIMATE_MASTER'), 'en')).toContain('+70% Gold');
    expect(bul('APS_MASTER').kunye).toMatchObject({ hal: 'DOLU', deger: 3 });
  });

  it('künye satırı yoksa (eski sunucu / OFFLINE) ya da seviye bu kartın değilse cümle yok — uydurulmaz', () => {
    const [yok] = klasikKatalog({ blueprints: BP, sahipler: [oyunSatiri('APS_MASTER', 'a', 3)] });
    expect(yok.kunye).toBeNull();
    expect(kunyeMetni(yok, 'en')).toBeNull();
    // aynı kodun öteki kopyası (künye kuşanılı/en yüksek seviyeyi anlatır)
    const [baska] = klasikKatalog({
      blueprints: BP,
      sahipler: [oyunSatiri('APS_MASTER', 'a1', 1)],
      kunye: [kunyeSatiri('APS_MASTER', true, 3, 3)],
    });
    expect(baska.kunye).toBeNull();
    // uyuyan hâl: sayı yerine şablonun kendi sözü
    const [uyuyan] = klasikKatalog({
      blueprints: BP,
      sahipler: [oyunSatiri('FIRE_MASTER', 'f', 0)],
      kunye: [kunyeSatiri('FIRE_MASTER', true, 0, 0, 'UYUYAN')],
    });
    expect(uyuyan.kunye?.hal).toBe('UYUYAN');
    expect(kunyeMetni(uyuyan, 'tr')).toBe(KS.FIRE_MASTER.uyuyanTR);
  });

  it('seviye: kuşanılı uç önce, sonra oyun ucu (Server 300); ikisi de yoksa null — 0 basılmaz', () => {
    const [eski] = klasikKatalog({ blueprints: BP, sahipler: [oyunSatiri('APS_MASTER', 'u-aps')] });
    expect(eski.level).toBeNull();
    const [birlesik] = klasikKatalog({
      blueprints: BP,
      sahipler: [oyunSatiri('APS_MASTER', 'u-aps')],
      kusanililar: [kusanSatiri('APS_MASTER', 'u-aps', 4, null)],
    });
    expect(birlesik.level).toBe(4);
    expect(birlesik.userItemId).toBe('u-aps');
  });

  it('KARAR 109: RN calculateItemStats minStats tabanı — Reforge OMEGATSU L0 = 1 · L1 = 1 · L2 = 2 (gösterim = motor)', () => {
    expect([0, 1, 2, 12].map(l => calculateItemStats(BP.OMEGATSU_MASTER, l).omegatsuMultiplier)).toEqual([1, 1, 2, 12]);
    // tabanı olmayan stat aynen (APS L3 = 3)
    expect(calculateItemStats(BP.APS_MASTER, 3).apsBonus).toBe(3);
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
    expect(omega.kunye).toBeNull(); // künye verilmedi
    expect(kanalSatiri(omega.kanallar[0], 'en')).toBe(`${DUSUS.ad} · ${DUSUS.satir}`);
    expect(kanalSatiri(omega.kanallar[0], 'tr')).toBe(`${DUSUS.adTr} · ${DUSUS.satirTr}`);
  });

  it('kozmetik süs yalnız Server kodlarıyla; ateş satırı FIRE_MASTER ile', () => {
    Object.keys(KLASIK_SUS).forEach(kod => expect(Object.keys(BP)).toContain(kod));
    expect(Object.keys(BP)).toContain(ATES_KODU);
    expect(klasikSus('CPS_MASTER')).toBeNull();
    expect(klasikSus('ITM_104')).toBeNull();
    expect(klasikSus('APS_MASTER')?.ikon).toBe('⚡');
  });

  it('sahip olunmayan kartın künyesi sahipsiz satırdan (+0 şablon sözü, deger null)', () => {
    const [omega] = klasikKatalog({
      blueprints: BP,
      harita: [haritaKarti('OMEGATSU_MASTER')],
      kunye: [kunyeSatiri('OMEGATSU_MASTER', false, null, null, 'UYUYAN')],
    });
    expect(omega.kunye).toMatchObject({ hal: 'UYUYAN', deger: null });
    expect(kunyeMetni(omega, 'en')).toBe(KS.OMEGATSU_MASTER.uyuyanEN);
  });
});
