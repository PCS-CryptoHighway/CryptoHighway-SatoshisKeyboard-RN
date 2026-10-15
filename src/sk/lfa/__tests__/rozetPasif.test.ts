/**
 * U3 (KARAR 66 · 67 · 68) — rozet pasifi + Ultimate Gold bonusu, EN + TR.
 * Gerçek i18next + gerçek dil tabloları: metin ağaçtan değil tablodan okunur.
 */
import i18next from 'i18next';
import en from '../../../localization/locales/en.json';
import tr from '../../../localization/locales/tr.json';
import {
  AktifRozet,
  ULTIMATE_GOLD_GUNLUK_TAVAN,
  esyaAdi,
  esyaAdiBul,
  goldBonusDegeri,
  goldBonusSatiri,
  goldBonusYuzdesi,
  pasifAdi,
  pasifSatiri,
  rozetYuvasiEtiketi,
  uykuKarari,
} from '../rozetPasif';
import { useLFAStore } from '../../../store/LFA/LFAStore';
import { ITEM_CODES } from '../../../constants/items';

beforeAll(async () => {
  await i18next.init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const dil = (l: 'en' | 'tr') => i18next.changeLanguage(l);

const ultimate = (o: Partial<AktifRozet> = {}): AktifRozet => ({
  setId: 'LFA_CORE_SET',
  itemCode: 'ULTIMATE_MASTER',
  displayName: 'ULTIMATE_MASTER Badge',
  description: 'Paragon 1030 — Frame Level 3',
  passives: { usdMultiplier: 70 },
  passiveLevel: 10,
  passiveState: 'ACTIVE',
  ...o,
});

describe('D2 — Gold bonusu satırı (tavan yazılı)', () => {
  it('EN', async () => {
    await dil('en');
    expect(goldBonusSatiri(70)).toBe('Gold bonus +70% · up to 1,000 Gold a day');
    expect(goldBonusDegeri(70)).toBe('+70% · up to 1,000 Gold a day');
    expect(i18next.t('stat.ULTIMATE_MASTER')).toBe('Gold Bonus');
  });
  it('TR', async () => {
    await dil('tr');
    expect(goldBonusSatiri(70)).toBe('Gold bonusu +%70 · günde en çok 1.000 Gold');
    expect(goldBonusDegeri(70)).toBe('+%70 · günde en çok 1.000 Gold');
    expect(i18next.t('stat.ULTIMATE_MASTER')).toBe('Gold Bonusu');
  });
  it('tavan sabiti metindekiyle aynı sayı (KARAR 68)', () => {
    expect(ULTIMATE_GOLD_GUNLUK_TAVAN).toBe(1000);
    expect(en.lfa.gold.bonusLine).toContain('1,000');
    expect(tr.lfa.gold.bonusLine).toContain('1.000');
  });
  it('hiçbir oyuncu metni Ultimate için "Multiplier / Çarpanı" demez', () => {
    const hepsi = JSON.stringify([en.item_stats, en.item_status, tr.item_stats, tr.item_status]);
    expect(hepsi).not.toMatch(/Virtual \$ Multiplier|Sanal \$ Çarpanı|USD Multiplier/);
  });
});

describe('D6 — pasif satırı', () => {
  it('ACTIVE: ad · seviye · durum (EN/TR)', async () => {
    const r = ultimate({ itemCode: 'OMEGATSU_MASTER', passives: { omegatsuComboMultiplier: 10 } });
    await dil('en');
    expect(pasifSatiri(r, 'Omegatsu Master')).toBe('Omegatsu Master · Lv 10 · ACTIVE');
    await dil('tr');
    expect(pasifSatiri(r, 'Omegatsu Master')).toBe('Omegatsu Master · Seviye 10 · AKTİF');
  });
  it('DORMANT: seviye yazılmaz, ASLEEP / UYUYOR', async () => {
    const r = ultimate({ passiveLevel: null, passiveState: 'DORMANT', passives: {} });
    await dil('en');
    expect(pasifSatiri(r, 'Ultimate Master')).toBe('Ultimate Master · ASLEEP');
    await dil('tr');
    expect(pasifSatiri(r, 'Ultimate Master')).toBe('Ultimate Master · UYUYOR');
    // KARAR 105: sunucu adı yoksa kod olduğu gibi (ad uydurulmaz)
    expect(pasifSatiri(r)).toBe('ULTIMATE_MASTER · UYUYOR');
  });
  it('eski sunucu (durum alanı yok): durum iddia edilmez', async () => {
    await dil('en');
    const r = ultimate({ passiveState: undefined, passiveLevel: undefined });
    expect(pasifSatiri(r, 'Ultimate Master')).toBe('Ultimate Master');
  });
  it('KARAR 105: ad sunucudan (name ?? itemCode); koddan ad üretilmez', () => {
    expect(esyaAdi('PRISM_REFRACTOR', 'Prism Refractor')).toBe('Prism Refractor');
    expect(esyaAdi('ATACK_MASTER')).toBe('ATACK_MASTER');
    expect(esyaAdi('ATACK_MASTER', '  ')).toBe('ATACK_MASTER');
    const kaynaklar = [undefined, [{ itemCode: 'APS_MASTER', name: '' }], [{ itemCode: 'APS_MASTER', name: 'APS Master' }]];
    expect(esyaAdiBul('APS_MASTER', kaynaklar)).toBe('APS Master');
    expect(esyaAdiBul('OMEGATSU_MASTER', kaynaklar)).toBeNull();
  });
});

describe('Blok 304 — sunucunun passiveName\'i (KARAR 105; uyuyan pasifte de)', () => {
  it('sıra: passiveName ?? oyuncu listesindeki sunucu adı ?? kod', async () => {
    const uyuyan = ultimate({ passiveLevel: null, passiveState: 'DORMANT', passives: {}, passiveName: 'Ultimate Master' });
    expect(pasifAdi(uyuyan, null)).toBe('Ultimate Master');
    expect(pasifAdi(uyuyan, 'Liste Adı')).toBe('Ultimate Master');
    expect(pasifAdi(ultimate({ passiveName: null }), 'Ultimate Master')).toBe('Ultimate Master');
    expect(pasifAdi(ultimate({ passiveName: '  ' }), null)).toBeNull();
    expect(pasifAdi(null, 'x')).toBeNull();
    await dil('en');
    // uyuyan (sahip olunmayan) pasif artık kod değil katalog adıyla
    expect(pasifSatiri(uyuyan)).toBe('Ultimate Master · ASLEEP');
    await dil('tr');
    expect(pasifSatiri(uyuyan)).toBe('Ultimate Master · UYUYOR');
    // eski sunucu (alan yok) + liste yok → kod (ad uydurulmaz)
    expect(pasifSatiri(ultimate({ passiveLevel: null, passiveState: 'DORMANT', passives: {} }))).toBe('ULTIMATE_MASTER · UYUYOR');
  });
});

describe('Gold bonusu yüzdesi yalnız uyanık Ultimate pasifinde', () => {
  it('ACTIVE Ultimate → 70', () => expect(goldBonusYuzdesi(ultimate())).toBe(70));
  it('DORMANT → yok', () =>
    expect(goldBonusYuzdesi(ultimate({ passiveState: 'DORMANT', passiveLevel: null }))).toBeNull());
  it('başka eşya → yok', () =>
    expect(goldBonusYuzdesi(ultimate({ itemCode: 'PRISM_REFRACTOR', passives: { phaseMultiplierBonus: 20 } }))).toBeNull());
});

describe('Activity rozet yuvası (dar hücre)', () => {
  it('Ultimate EN/TR', async () => {
    await dil('en');
    expect(rozetYuvasiEtiketi(ultimate())).toBe('+70% Gold');
    await dil('tr');
    expect(rozetYuvasiEtiketi(ultimate())).toBe('+%70 Gold');
  });
  it('uyuyan pasif', async () => {
    await dil('en');
    expect(rozetYuvasiEtiketi(ultimate({ passiveState: 'DORMANT', passiveLevel: null }))).toBe('ASLEEP');
  });
  it('öteki pasif seviyesini yazar, "×" yazmaz', async () => {
    await dil('en');
    expect(rozetYuvasiEtiketi(ultimate({ itemCode: 'FIRE_MASTER', passives: { fireMaxStacks: 10 } }))).toBe('Lv 10');
  });
});

describe('D7 — uyku toast\'ı ilk DORMANT görüşte bir kez', () => {
  it('karar tablosu', () => {
    expect(uykuKarari('DORMANT', false)).toBe('goster');
    expect(uykuKarari('DORMANT', true)).toBe('yok');
    expect(uykuKarari('ACTIVE', true)).toBe('sil');
    expect(uykuKarari('ACTIVE', false)).toBe('yok');
    expect(uykuKarari(null, true)).toBe('yok');
  });
  it('toast metni Server şablonu lfa_badge_passive_dormant ile aynı cümle', async () => {
    await dil('en');
    expect(i18next.t('lfa.passive.asleep.toastBody', { item: 'Ultimate Master' })).toBe(
      "Your badge passive Ultimate Master is asleep: you don't own it. It wakes when you do.",
    );
    await dil('tr');
    expect(i18next.t('lfa.passive.asleep.toastBody', { item: 'Ultimate Master' })).toBe(
      'Rozet pasifin Ultimate Master uyuyor: bu eşya sende yok. Edindiğinde uyanır.',
    );
  });
});

describe('D8 — passive_not_owned', () => {
  it('EN/TR', async () => {
    await dil('en');
    expect(i18next.t('errors.backend.passiveNotOwned')).toBe("You don't own this item.");
    await dil('tr');
    expect(i18next.t('errors.backend.passiveNotOwned')).toBe('Bu eşya sende yok.');
  });
});

describe('KARAR 66 → 73 — istemci sanal $ hesaplamaz, Ultimate sunucuya gider', () => {
  it('Ultimate Master lvl 10 kuşanılıyken ⚡ yalnız `Ultimate` eylemini yollar; tutar yok', () => {
    const giden: string[] = [];
    useLFAStore.getState().bagla(a => giden.push(a));
    useLFAStore.setState({ rawCombo: '10000', canUltimate: true, equippedItems: { [ITEM_CODES.ULTIMATE_MASTER]: 10 } });
    useLFAStore.getState().sendUltimate();
    expect(giden).toEqual(['Ultimate']);
    expect('claim' in useLFAStore.getState()).toBe(false);
    expect(useLFAStore.getState().lastP1xEarned).toBe('0'); // ödeme yalnız sunucudan
    useLFAStore.getState().bagla(null);
  });
});
