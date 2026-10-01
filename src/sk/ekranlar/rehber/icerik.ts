/**
 * Rehber İÇERİĞİ (A-23) — iOS `sk` @ 4e6228de ekranlarının bildirimsel tablosu.
 *
 * İçerik YERELDİR: iOS'ta da sunucudan gelmez (Hub, beş rehber, Onboarding).
 * Sıra, ikon, renk ve anahtar iOS dosyasındaki sırayla birebir; her blokun
 * başında kaynağı yazılıdır. Yerelleştirilen metin `A('…')`, birebir basılan
 * kanonik ad düz dize.
 *
 * Ölçüm: `__tests__/sk-rehber/icerik.test.ts` her ekranın anahtar kümesini
 * `dil/ios-ekranlar.json` ile (iOS dosyasından çıkarılmış) birebir sınar —
 * iOS'a satır eklenirse burada eksik kalan anahtar kırmızı yakar.
 */
import { A, type Anahtar } from './dil';
import type { RenkAdi } from './renk';
import type { SkYol } from '../../kabuk/sozlesme';

export type Metin = Anahtar | string;
export type Satir = { ikon: string; renk: RenkAdi; baslik: Metin; aciklama: Metin };
export type Bolum = { baslik: Anahtar; alt: Anahtar; satirlar: Satir[] };

const S = (ikon: string, renk: RenkAdi, baslik: Metin, aciklama: Metin): Satir => ({ ikon, renk, baslik, aciklama });
/** iOS `sectionView(titleKey:subtitleKey:items:)` — `<önek>.title` / `<önek>.subtitle`. */
const B = (onek: string, satirlar: Satir[]): Bolum => ({ baslik: A(`${onek}.title`), alt: A(`${onek}.subtitle`), satirlar });
/** Satır başlığı + açıklaması `<önek>.title` / `<önek>.desc`. */
const SA = (ikon: string, renk: RenkAdi, onek: string): Satir => S(ikon, renk, A(`${onek}.title`), A(`${onek}.desc`));

// ═══ Hub — TutorialHubView.swift ═══════════════════════════════════════════

export type RehberHedefi = 'lfa' | 'streak' | 'forge' | 'tier' | 'subscription';
export type HubGirdisi = { ikon: string; renk: RenkAdi; baslik: Metin; alt: Anahtar; hedef: RehberHedefi };

export const HUB = {
  /** `.navigationTitle(AppLocale.t("chrome.tutorials"))`. */
  navBaslik: A('chrome.tutorials'),
  baslik: A('tutorials.hub.title'),
  alt: A('tutorials.hub.subtitle'),
  girdiler: [
    { ikon: 'scope', renk: 'brandCyan', baslik: 'Laser Focus Again', alt: A('tutorialhub.sub.lfa'), hedef: 'lfa' },
    { ikon: 'flame.fill', renk: 'tierAncient', baslik: A('tutorials.streakSystem'), alt: A('tutorialhub.sub.streak'), hedef: 'streak' },
    { ikon: 'sparkles', renk: 'brandGold', baslik: A('page.quantumForge'), alt: A('tutorialhub.sub.forge'), hedef: 'forge' },
    { ikon: 'shield.lefthalf.filled', renk: 'brandBlue', baslik: 'Tier System', alt: A('tutorialhub.sub.tier'), hedef: 'tier' },
    { ikon: 'crown.fill', renk: 'brandRed', baslik: A('tutorials.subscriptionTiers'), alt: A('tutorialhub.sub.subscription'), hedef: 'subscription' },
  ] as HubGirdisi[],
};

// ═══ LFA mod kartı — LFAPairSelectCard.swift (LFAMode + LFAModeRouter) ══════

export type LfaModu = 'core' | 'hub' | 'laser' | 'equipment' | 'rank' | 'information';
export type LfaModTanimi = { baslik: string; alt: Anahtar; ikon: string; yol: SkYol };

/** `LFAModeRouter.go`: core→LFAPlay · hub→StreakHub · laser→LFALaser · equipment→LFACoreSettings · rank→LeaderBoard(.lfa) · information→Tutorials. */
export const LFA_MODLARI: Record<LfaModu, LfaModTanimi> = {
  core: { baslik: 'LFA Core', alt: A('lfa.mode.sub.core'), ikon: 'scope', yol: 'lfaPlay' },
  hub: { baslik: 'LFA Hub', alt: A('lfa.mode.sub.hub'), ikon: 'rectangle.grid.2x2.fill', yol: 'streakHub' },
  laser: { baslik: 'LFA Laser', alt: A('lfa.mode.sub.laser'), ikon: 'bolt.fill', yol: 'lfaLaser' },
  equipment: { baslik: 'LFA Equipment', alt: A('lfa.mode.sub.equipment'), ikon: 'wrench.adjustable.fill', yol: 'lfaEquipment' },
  rank: { baslik: 'LFA Rank', alt: A('lfa.mode.sub.rank'), ikon: 'trophy.fill', yol: 'leaderboards' },
  information: { baslik: 'LFA Information', alt: A('lfa.mode.sub.information'), ikon: 'questionmark.circle.fill', yol: 'tutorials' },
};

/** `lfaModeGroups` (E-14): OYNA / YÖNET. */
export const LFA_MOD_GRUPLARI: [Anahtar, LfaModu[]][] = [
  [A('lfa.mode.group.play'), ['core', 'laser']],
  [A('lfa.mode.group.manage'), ['hub', 'equipment', 'rank', 'information']],
];
export const LFA_MOD_SECIM_BASLIGI = A('lfa.pair.selectMode');

// ═══ Forge — ForgeTutorialView.swift ═══════════════════════════════════════

export const FORGE = {
  baslik: A('forge.tut.title'),
  kahraman: {
    ikon: 'sparkles',
    gradyan: ['tierAncient', 'brandGold'] as [RenkAdi, RenkAdi],
    baslik: A('forge.tut.hero.title'),
    aciklama: A('forge.tut.hero.desc'),
  },
  bolumler: [
    // ÖNCE KAPI (ADIM 3): RefineMaster kapısı ilk bölüm.
    { baslik: A('forge.tut.gate.title'), alt: A('forge.tut.gate.subtitle'), satirlar: [S('lock.fill', 'brandMuted', A('forge.tut.gate.row.title'), A('forge.tut.gate.desc'))] },
    B('forge.tut.cost', [
      // PARA İŞARETİ: P1X'in kendi harfi (dolar glifi yok).
      SA('x.circle.fill', 'brandCyan', 'forge.tut.cost.p1x'),
      SA('circle.grid.cross.fill', 'brandGold', 'forge.tut.cost.gold'),
    ]),
    B('forge.tut.rate', [
      SA('percent', 'brandBlue', 'forge.tut.rate.base'),
      SA('checkmark.seal.fill', 'brandCyan', 'forge.tut.rate.sacrifice'),
      SA('scroll.fill', 'brandAmber', 'forge.tut.rate.boost'),
    ]),
    B('forge.tut.path', [
      SA('crown.fill', 'brandRed', 'forge.tut.path.math'),
      SA('arrow.up.circle.fill', 'tierAncient', 'forge.tut.path.transition'),
    ]),
    // KAYIP LİSTESİ TAM: P1X + GOLD da ıskada geri gelmez.
    B('forge.tut.fail', [
      SA('minus.circle.fill', 'brandRed', 'forge.tut.fail.spent'),
      SA('flame.fill', 'tierAncient', 'forge.tut.fail.burned'),
      SA('shield.fill', 'brandCyan', 'forge.tut.fail.preserved'),
    ]),
    B('forge.tut.transparency', [
      SA('eye.fill', 'brandBlue', 'forge.tut.transparency.rate'),
      SA('checkmark.shield.fill', 'brandCyan', 'forge.tut.transparency.determinism'),
      SA('banknote', 'brandMuted', 'forge.tut.transparency.currency'),
    ]),
  ] as Bolum[],
  /** K-D — çıkışı olan kapanış. */
  kapanis: { satir: A('forge.tut.footer.line.forge'), dugme: A('forge.tut.footer.cta.back') },
};

// ═══ Tier — TierSystemTutorialView.swift ═══════════════════════════════════

export type KademeOrnegi = { ad: string; aralik: Anahtar; renk: RenkAdi; zemin: RenkAdi; aciklama: Anahtar; ornek: Anahtar };
const kademe = (ad: string, onek: string, renk: RenkAdi, zemin: RenkAdi): KademeOrnegi => ({
  ad,
  aralik: A(`tier.tut.${onek}.range`),
  renk,
  zemin,
  aciklama: A(`tier.tut.${onek}.desc`),
  ornek: A(`tier.tut.${onek}.example`),
});
const kural = (ikon: string, renk: RenkAdi, onek: string): Satir => S(ikon, renk, A(`tier.tut.rule.${onek}.title`), A(`tier.tut.rule.${onek}.desc`));

export const KADEME = {
  baslik: A('tier.tut.title'),
  kahraman: {
    ikon: 'shield.lefthalf.filled',
    /** `[ItemTier.paragon.nameColor, ItemTier.primalAncient.nameColor]`. */
    gradyan: ['brandBlue', 'brandRed'] as [RenkAdi, RenkAdi],
    baslik: A('tier.tut.hero.title'),
    aciklama: A('tier.tut.hero.desc'),
  },
  merdivenBasligi: A('tier.tut.ladder.header'),
  kademeler: [
    // Standard'ın rengi `brandMuted` (beyaz en yüksek basamak gibi okunurdu).
    kademe('Standard', 'standard', 'brandMuted', 'kademeZeminStandart'),
    kademe('Paragon', 'paragon', 'brandBlue', 'kademeZeminParagon'),
    kademe('Ancient', 'ancient', 'kademeAncientAd', 'kademeZeminAncient'),
    kademe('Primal Ancient', 'primal', 'brandRed', 'kademeZeminPrimal'),
  ],
  kurallarBasligi: A('tier.tut.rules.header'),
  kurallar: [
    kural('arrow.up.right.circle.fill', 'brandBlue', 'paragon'),
    kural('arrow.up.right.circle.fill', 'kademeAncientAd', 'ancient'),
    kural('arrow.up.right.circle.fill', 'brandRed', 'primal'),
    kural('lock.fill', 'brandMuted', 'max'),
    // BEŞİNCİ KURAL: her basamağın önündeki kapı.
    kural('key.fill', 'brandCyan', 'refinemaster'),
  ],
  kapanisSatiri: A('tier.tut.footer.line'),
  /** Ç10 — yalnız çağıran bir rota verdiğinde çizilir (Hub vermez: ölü kontrol yok). */
  forgeuAc: A('forge.tut.footer.cta.open'),
};

// ═══ Subscription — SubscriptionTutorialView.swift ═════════════════════════

export type AbonelikKademesi = { ad: string; renk: RenkAdi; slogan: Anahtar; ilk: Anahtar[]; aylik: Anahtar[]; not: Anahtar };
const st = (k: string) => A(`subsTut.${k}`);
const abonelik = (ad: string, onek: string, renk: RenkAdi, ilk: number, aylik: number): AbonelikKademesi => ({
  ad,
  renk,
  slogan: st(`${onek}.tagline`),
  ilk: Array.from({ length: ilk }, (_, i) => st(`${onek}.f${i + 1}`)),
  aylik: Array.from({ length: aylik }, (_, i) => st(`${onek}.m${i + 1}`)),
  not: st(`${onek}.note`),
});

export const ABONELIK = {
  baslik: st('title'),
  kahraman: { ikon: 'crown.fill', gradyan: ['tierAncient', 'brandRed'] as [RenkAdi, RenkAdi], baslik: st('hero.title'), aciklama: st('hero.body') },
  uyum: { baslik: A('subs.p1xRuleShort'), govde: st('compliance.body') },
  kademeler: [
    abonelik('Basic', 'basic', 'brandMuted', 4, 3),
    abonelik('Premium', 'premium', 'brandBlue', 5, 4),
    abonelik('Pro', 'pro', 'tierAncient', 5, 5),
    abonelik('Ultimate', 'ultimate', 'brandRed', 5, 5),
  ],
  ilkBlok: st('block.first'),
  aylikBlok: st('block.monthly'),
  fatura: { baslik: st('billing.title'), govde: st('billing.body') },
};

// ═══ LFA — LFATutorialView.swift ═══════════════════════════════════════════

export type LfaSayfasi = { baslik: Metin; alt: Anahtar; ikon: string; renk: RenkAdi; yol: SkYol };
const L = (ikon: string, renk: RenkAdi, baslik: Metin, aciklama: Metin) => S(ikon, renk, baslik, aciklama);
const lt = (k: string) => A(`lfa.tut.${k}`);

export const LFA = {
  baslik: A('How to Play'),
  /** Sayfa ızgarası: dokun → rehber kapanır → 0,3 sn sonra yol (Sidebar deseni). */
  evrenBasligi: A('lfa.tutorial.universe'),
  sayfalar: [
    { baslik: 'LFA Hub', alt: lt('nav.hub.sub'), ikon: 'flame.fill', renk: 'brandAmber', yol: 'streakHub' },
    { baslik: 'LFA Equipment', alt: lt('nav.equip.sub'), ikon: 'scope', renk: 'brandCyan', yol: 'lfaEquipment' },
    { baslik: 'LFA Laser', alt: lt('nav.laser.sub'), ikon: 'bolt.fill', renk: 'brandBlue', yol: 'lfaLaser' },
    { baslik: A('page.quantumForge'), alt: lt('nav.forge.sub'), ikon: 'sparkles', renk: 'brandPurple', yol: 'quantumForge' },
  ] as LfaSayfasi[],
  merdivenBasligi: A('Combo Ladder'),
  merdivenAlt: A('Ten rungs. The chip in the chamber shows yours.'),
  zirveCipi: A('lfa.ladder.yourPeak'),
  bolumler: [
    { baslik: lt('basics.title'), alt: lt('basics.sub'), satirlar: [
      L('hand.tap.fill', 'brandCyan', lt('basics.tap.t'), lt('basics.tap.d')),
      L('hand.draw.fill', 'tierParagon', lt('basics.swipe.t'), lt('basics.swipe.d')),
      L('bolt.fill', 'brandAmber', lt('basics.combo.t'), lt('basics.combo.d')),
    ] },
    { baslik: lt('chain.title'), alt: lt('chain.sub'), satirlar: [
      // Ultimate/Omegatsu başlıkları [K] — `AppLocale.t(item.title)`dan geçer.
      L('bolt.trianglebadge.exclamationmark.fill', 'brandAmber', A('Ultimate'), lt('chain.ulti.d')),
      L('scope', 'brandPurple', A('Omegatsu'), lt('chain.omeg.d')),
      L('timer', 'brandRed', lt('chain.timing.t'), lt('chain.timing.d')),
    ] },
    { baslik: lt('moves.title'), alt: lt('moves.sub'), satirlar: [
      L('bolt.circle.fill', 'brandPurple', A('Onegetsu'), A('lfa.tutorial.onegetsu.desc')),
      L('star.fill', 'brandGold', lt('moves.drops.t'), lt('moves.drops.d')),
      L('chart.line.uptrend.xyaxis', 'brandCyan', lt('moves.score.t'), lt('moves.score.d')),
      L('speedometer', 'brandCyan', lt('moves.aps.t'), lt('moves.aps.d')),
    ] },
    { baslik: lt('flow.title'), alt: lt('flow.sub'), satirlar: [
      L('1.circle.fill', 'brandCyan', lt('flow.s1.t'), lt('flow.s1.d')),
      L('2.circle.fill', 'brandAmber', lt('flow.s2.t'), lt('flow.s2.d')),
      L('3.circle.fill', 'brandPurple', lt('flow.s3.t'), lt('flow.s3.d')),
      L('4.circle.fill', 'brandGold', lt('flow.s4.t'), lt('flow.s4.d')),
    ] },
    { baslik: lt('mech.title'), alt: lt('mech.sub'), satirlar: [
      L('link', 'brandCyan', lt('mech.attempt.t'), lt('mech.attempt.d')),
      L('chart.bar.xaxis', 'brandAmber', lt('mech.odds.t'), lt('mech.odds.d')),
      L('bolt.fill', 'brandRed', lt('mech.multi.t'), lt('mech.multi.d')),
      L('trophy.fill', 'brandAmberBright', lt('mech.rank.t'), lt('mech.rank.d')),
    ] },
    // G28 — WHY THIS HURTS; kapanış cümlesi 1. Kural'ın kendisi [K].
    { baslik: A('lfa.tutorial.hurts.title'), alt: A('lfa.tutorial.hurts.sub'), satirlar: [
      L('waveform.path.ecg', 'brandRed', A('lfa.tutorial.hurts.i1.t'), A('lfa.tutorial.hurts.i1.d')),
      L('eye.fill', 'brandCyan', A('lfa.tutorial.hurts.i2.t'), A('lfa.tutorial.hurts.i2.d')),
      L('seal.fill', 'brandAmber', A('lfa.tutorial.hurts.i3.t'), A('It is going to hurt more. That is the point.')),
    ] },
    // Oranlar NOKTA-ANAHTARDA (sunucu `lfa-freeze.test.ts` ile çivili; HİÇBİRİ satırı dahil).
    { baslik: lt('rates.title'), alt: lt('rates.sub'), satirlar: [
      L('minus.circle.fill', 'brandMuted', lt('rates.none.t'), lt('rates.none.d')),
      L('circle.fill', 'brandGold', lt('rates.basic.t'), lt('rates.basic.d')),
      L('diamond.fill', 'tierParagon', lt('rates.normal.t'), lt('rates.normal.d')),
      L('sparkles', 'brandPurple', lt('rates.paragon.t'), lt('rates.paragon.d')),
      L('crown.fill', 'brandRed', lt('rates.ancient.t'), lt('rates.ancient.d')),
      L('crown.fill', 'safKirmizi', lt('rates.primal.t'), lt('rates.primal.d')),
    ] },
    { baslik: A('page.quantumForge'), alt: lt('forge.sub'), satirlar: [
      L('percent', 'brandCyan', lt('forge.prob.t'), lt('forge.prob.d')),
      L('checkmark.seal.fill', 'brandCyan', lt('forge.path.t'), lt('forge.path.d')),
      L('arrow.up.forward.circle', 'brandAmber', lt('forge.grind.t'), lt('forge.grind.d')),
    ] },
    { baslik: lt('virtual.title'), alt: lt('virtual.sub'), satirlar: [
      L('lock.fill', 'brandMuted', lt('virtual.p1x.t'), lt('virtual.p1x.d')),
      L('circle.grid.cross.fill', 'brandAmber', lt('virtual.gold.t'), lt('virtual.gold.d')),
      L('shield.lefthalf.filled', 'brandCyan', lt('virtual.value.t'), lt('virtual.value.d')),
    ] },
  ] as Bolum[],
  /** ADIM-6 [39] — okuma bitti, iş başlasın: YALNIZ kapatır (ikinci LFAPlay yığılmaz). */
  antrenman: A('lfa.tutorial.train'),
};

// ═══ Combo merdiveni — LFAPlayView.swift `ComboTier` (LFA DONUK) ════════════

/** `ComboTier` rawValue sırası: 0 idle … 10 absolute. Eşikler `forCombo`dan. */
export const KOMBO_BASAMAKLARI = [
  { etiket: '◇  SPARK  ◇', aralik: '1–9', parilti: 'brandMuted', alt: 1 },
  { etiket: '◇  COMBO  ◇', aralik: '10–99', parilti: 'brandCyan', alt: 10 },
  { etiket: '◇  HIGH COMBO  ◇', aralik: '100–999', parilti: 'brandAmberBright', alt: 100 },
  { etiket: '◇  MASSIVE  ◇', aralik: '1K–9.9K', parilti: 'tierAncient', alt: 1_000 },
  { etiket: '◇  LEGENDARY  ◇', aralik: '10K–99.9K', parilti: 'brandRed', alt: 10_000 },
  { etiket: '◇  PRIMAL  ◇', aralik: '100K–999.9K', parilti: 'comboPrimal', alt: 100_000 },
  { etiket: '◇  MYTHIC  ◇', aralik: '1M–9.9M', parilti: 'tierPro', alt: 1_000_000 },
  { etiket: '◇  GODLIKE  ◇', aralik: '10M–99.9M', parilti: 'brandPurple', alt: 10_000_000 },
  { etiket: '✦  TRANSCENDENT  ✦', aralik: '100M–999.9M', parilti: 'comboTranscendent', alt: 100_000_000 },
  { etiket: '✦  ABSOLUTE  ✦', aralik: '1B+', parilti: 'metin', alt: 1_000_000_000 },
] as const satisfies readonly { etiket: string; aralik: string; parilti: RenkAdi; alt: number }[];

/** iOS `ComboTier.forCombo(_:).rawValue` — 0 idle (değer < 1), 1…10 basamak. */
export const komboBasamagi = (deger: number): number => {
  let b = 0;
  KOMBO_BASAMAKLARI.forEach((k, i) => {
    if (deger >= k.alt) b = i + 1;
  });
  return b;
};

/** `ComboTier.rung` — "3/10"; idle sessiz. */
export const basamakEtiketi = (b: number): string => (b === 0 ? '' : `${b}/10`);

// ═══ Streak — StreakTutorialSheet.swift ════════════════════════════════════

/** `StreakTier.milestones` (StreakBadge.swift) — çerçeve satırları buradan TÜRETİLİR. */
export const SERI_ESIKLERI = [7, 30, 90, 365, 730, 1280] as const;

export type Isaret = { sembol: string } | { glif: string };
export type SeriBolumu = { baslik: Anahtar; maddeler: [Isaret, Anahtar][] };
const g = (glif: string): Isaret => ({ glif });
const sy = (sembol: string): Isaret => ({ sembol });
const sr = (k: string) => A(`streak.tut.${k}`);
const madde = (isaret: Isaret, onek: string, n: number): [Isaret, Anahtar][] =>
  Array.from({ length: n }, (_, i) => [isaret, sr(`${onek}.${i + 1}`)] as [Isaret, Anahtar]);

export const SERI = {
  ust: sr('eyebrow'),
  baslik: sr('title'),
  alt: sr('sub'),
  bolumler: [
    { baslik: sr('sec.streak'), maddeler: madde(g('•'), 'streak', 4) },
    { baslik: sr('sec.chains'), maddeler: madde(g('•'), 'chains', 4) },
    { baslik: sr('sec.drop'), maddeler: [
      [g('→'), sr('drop.1')], [g('='), sr('drop.2')], [g('='), sr('drop.3')], [g('='), sr('drop.4')], [sy('gearshape'), sr('drop.5')],
    ] },
    { baslik: sr('sec.daily'), maddeler: [
      [g('→'), sr('daily.1')], [g('='), sr('daily.2')], [g('='), sr('daily.3')], [g('='), sr('daily.4')], [sy('gearshape'), sr('daily.5')],
    ] },
    { baslik: sr('sec.effort'), maddeler: madde(g('•'), 'effort', 3) },
    // GERÇEK merdiven (T1…T7 eşikleri) — metal adları yok.
    { baslik: sr('sec.frames'), maddeler: SERI_ESIKLERI.map(gun => [g('◦'), sr(`frames.day.${gun}`)] as [Isaret, Anahtar]) },
    { baslik: sr('sec.anticheat'), maddeler: [
      [sy('exclamationmark.triangle.fill'), sr('anticheat.1')],
      [sy('exclamationmark.triangle.fill'), sr('anticheat.2')],
      [sy('gearshape'), sr('anticheat.3')],
    ] },
    { baslik: sr('sec.tips'), maddeler: madde(sy('sparkle'), 'tips', 3) },
  ] as SeriBolumu[],
};

// ═══ Onboarding — Onboarding.swift ═════════════════════════════════════════

export type OnboardingNoktasi = { ikon: string; renk: RenkAdi; metin: Metin };
export type KimlikSeti = { ad: 'bushido' | 'tempest' | 'tetsu'; unvan: string; doktrin: string; vurgu: RenkAdi; orta: RenkAdi; alt: RenkAdi; motif: string };

/** Cümle-anahtar deseni: anahtar = EN metin; anahtarı olmayan satır birebir basılır. */
const nokta = (ikon: string, renk: RenkAdi, metin: Metin): OnboardingNoktasi => ({ ikon, renk, metin });

export const ONBOARDING = {
  sayfaSayisi: 5,
  atla: A('common.skip'),
  /** `GradientButton(title:)` → `LocalizedStringKey`: "Next" anahtarsız → birebir. */
  ileri: 'Next',
  basla: A('Get Started'),
  hosgeldin: {
    ust: A('onboarding.s1.eyebrow'),
    ad: A('CryptoHighway'),
    slogan: A('onboarding.s1.tagline'),
    /** ÜÇ VAAT (2026-08-17 ölçümü): üç ekran yerine üç satır. */
    vaatler: [A('onboarding.s1.promise.lfa'), A('onboarding.s1.promise.discipline'), A('onboarding.s1.promise.identity')],
    konum: A('onboarding.s1.position'),
  },
  sayfalar: [
    {
      ikon: 'scope', gradyan: ['brandCyan', 'tierParagon'], ustRenk: 'brandCyan',
      ust: A('onboarding.s2.eyebrow'), baslik: A('lfa.name'), alt: A('onboarding.s2.subtitle'), altRenk: 'brandCyan',
      noktalar: [
        nokta('hand.tap.fill', 'brandCyan', A('Tap & swipe to build your combo')),
        nokta('bolt.trianglebadge.exclamationmark.fill', 'brandAmber', A('Chain into Ultimate, then Omegatsu')),
        nokta('star.fill', 'brandGold', A('Complete an Omegatsu — earn rewards')),
      ],
    },
    {
      ikon: 'flame.fill', gradyan: ['tierAncient', 'brandRed'], ustRenk: 'tierAncient',
      ust: A('onboarding.s3.eyebrow'), baslik: A('onboarding.s3.title'), alt: A('onboarding.s3.subtitle'), altRenk: 'tierAncient',
      noktalar: [
        nokta('calendar', 'tierAncient', A('Show up every day to keep the flame')),
        nokta('chart.line.uptrend.xyaxis', 'brandCyan', A('Streak multiplies your combo — bigger combos, richer Omegatsu drops')),
        nokta('exclamationmark.triangle.fill', 'brandRed', A('Miss a day — back to day one. Discipline matters.')),
      ],
    },
    {
      // Yeni oyuncuya brandGold yakılmaz (kazanılan-yalnız kanonu).
      ikon: 'sparkles', gradyan: ['tierAncient', 'tierParagon'], ustRenk: 'tierAncient',
      ust: A('onboarding.forge.eyebrow'), baslik: A('onboarding.quantumReforge'), alt: A('onboarding.forge.subtitle'), altRenk: 'tierAncient',
      noktalar: [
        // i18n:[K] — tier merdiveni; iOS tablosunda anahtarı YOK → birebir.
        nokta('arrow.up.circle.fill', 'tierAncient', 'Standard → Paragon → Ancient → Primal Ancient'),
        nokta('checkmark.seal.fill', 'brandCyan', A('Always a 100% guaranteed path with max resources')),
        nokta('percent', 'brandBlue', A('Probability shown before you commit — no surprises')),
      ],
    },
  ] as {
    ikon: string; gradyan: [RenkAdi, RenkAdi]; ustRenk: RenkAdi; ust: Anahtar; baslik: Anahtar; alt: Anahtar; altRenk: RenkAdi;
    noktalar: OnboardingNoktasi[];
  }[],
  /** The Oath — kader-seçim töreni (kilitli; grant yok). */
  ant: {
    ust: A('onboarding.s4.eyebrow'),
    baslik: A('onboarding.s4.title'),
    not: A('onboarding.oath.note'),
    kilitA11y: A('onboarding.s4.locked.a11y'),
    // `IdentitySet` (SetCompletionHost.swift): unvan + doktrin satırı [K] — çevrilmez.
    setler: [
      { ad: 'bushido', unvan: 'STILL HAND', doktrin: 'Stillness is speed. — The Reader', vurgu: 'setBushido', orta: 'doktrinBushidoOrta', alt: 'doktrinBushidoAlt', motif: 'circle' },
      { ad: 'tempest', unvan: 'STORMBORN', doktrin: "Don't measure the storm. Be the storm. — The Reader", vurgu: 'setTempest', orta: 'doktrinTempestOrta', alt: 'doktrinTempestAlt', motif: 'bolt.fill' },
      { ad: 'tetsu', unvan: 'UNBROKEN', doktrin: 'It is going to hurt more. — The Reader', vurgu: 'setTetsu', orta: 'doktrinTetsuOrta', alt: 'doktrinTetsuAlt', motif: 'hammer.fill' },
    ] as KimlikSeti[],
  },
};
