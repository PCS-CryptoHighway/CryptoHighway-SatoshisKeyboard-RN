/**
 * A-19 · SÖZLEŞME NÖBETİ — Sezon/Etkinlik/VIP RN tipleri ↔ Server ↔ iOS.
 *
 * Kaynaklar `git show origin/sk:<yol>` ile okunur (çalışma ağacının dalı ne
 * olursa olsun aynı gerçek); Server ve iOS'a YAZILMAZ, kod çalıştırılmaz.
 *
 *   1. Server alan kümeleri (TypeScript AST) = RN tip alan kümeleri — iki yön:
 *      RN'nin okuyup sunucunun yollamadığı alan YOK; sunucunun yollayıp RN'nin
 *      düşürdüğü alan YOK (iOS 2026-09-13 dersi: "sunucu gönderiyordu, istemci
 *      düşürüyordu").
 *   2. iOS DTO alanları ⊆ RN alanları (iOS'un okuduğu her şeyi Android de okur).
 *   3. Yol ↔ Server: `servis.ts`in her çağrısı sunucu rota tablosunda.
 *   4. Dil tablosu iOS `Localizable.strings` ile birebir; ekranların kullandığı
 *      her anahtar EN ve TR'de var. Çizilen her ikonun yolu var.
 *   5. Rota kaydı (A-13 sözleşmesi): yalnız bu dilimin üç `SKYol`u,
 *      `kayitDenetimi` temiz, birleşik tablo üç yolu bu dilimin ekranına açar.
 * Kaynak yoksa test atlanır ve adında "ölçülemedi" yazar — yeşil SAYILMAZ.
 */
import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../../tools/jest/altSurec';
import ts from 'typescript';
import { SK_YOLLAR } from '../../../kabuk/sozlesme';
import { SEZON_IKONLARI } from '../parcalar';
import { kosullu, kosulluBlok, kardesKaynak } from '../../../../../tools/jest/kardesDepo';

jest.mock('../HighwayPassEkrani', () => ({ HighwayPassEkrani: () => null }));
jest.mock('../EtkinlikTakvimiEkrani', () => ({ EtkinlikTakvimiEkrani: () => null, ETKINLIK_DETAY_ROTASI: 'SkSezonLiveEventDetail' }));
jest.mock('../EtkinlikDetayEkrani', () => ({ EtkinlikDetayEkrani: () => null }));
jest.mock('../VipEkrani', () => ({ VipEkrani: () => null }));

const DILIM = path.resolve(__dirname, '..');
const KOK = path.resolve(DILIM, '../../../..');
// Kök + ref filo env'inden (`kardesKaynak`, Blok 162); iki kardeş kendi ref'iyle okunur.
const KS = kardesKaynak('Server');
const KI = kardesKaynak('IOS');
const SERVER = KS.kok;
const IOS = KI.kok;
const REF_OF = (depo: string) => (depo === SERVER ? KS.ref : KI.ref);

const gitOku = (depo: string, yol: string): string | null => {
  try {
    return execFileSync('git', ['-C', depo, 'show', `${REF_OF(depo)}:${yol}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
};

// ── TypeScript AST yardımcıları ─────────────────────────────────────────

const ayristir = (ad: string, metin: string) => ts.createSourceFile(ad, metin, ts.ScriptTarget.Latest, true);

const bildirim = (sf: ts.SourceFile, ad: string): ts.Node | undefined => {
  let bulunan: ts.Node | undefined;
  const gez = (n: ts.Node) => {
    if ((ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n) || ts.isFunctionDeclaration(n)) && n.name?.text === ad) bulunan = n;
    if (!bulunan) ts.forEachChild(n, gez);
  };
  gez(sf);
  return bulunan;
};

const uyeAdi = (u: ts.TypeElement | ts.ObjectLiteralElementLike, sf: ts.SourceFile) => u.name?.getText(sf).replace(/['"]/g, '');

/** Bir tür düğümünün alanları: literal, interface, `A & {…}`, `Array<T>`/`T[]`, `T | null`. */
const turAlanlari = (sf: ts.SourceFile, dugum: ts.Node | undefined): Set<string> => {
  const alanlar = new Set<string>();
  const ekle = (n: ts.Node | undefined): void => {
    if (!n) return;
    if (ts.isInterfaceDeclaration(n) || ts.isTypeLiteralNode(n)) {
      n.members.forEach(m => {
        const a = uyeAdi(m, sf);
        if (a) alanlar.add(a);
      });
    } else if (ts.isTypeAliasDeclaration(n)) ekle(n.type);
    else if (ts.isIntersectionTypeNode(n) || ts.isUnionTypeNode(n)) n.types.forEach(ekle);
    else if (ts.isArrayTypeNode(n)) ekle(n.elementType);
    else if (ts.isParenthesizedTypeNode(n)) ekle(n.type);
    else if (ts.isTypeReferenceNode(n)) {
      const ad = n.typeName.getText(sf);
      if ((ad === 'Array' || ad === 'NonNullable') && n.typeArguments?.[0]) ekle(n.typeArguments[0]);
      else ekle(bildirim(sf, ad));
    }
  };
  ekle(dugum);
  return alanlar;
};

/** `Arayuz.alan` (iç içe literal / dizi elemanı) → o alanın tür düğümü. */
const alanTuru = (sf: ts.SourceFile, kok: ts.Node | undefined, alan: string): ts.TypeNode | undefined => {
  const bak = (n: ts.Node | undefined): ts.TypeNode | undefined => {
    if (!n) return undefined;
    if (ts.isInterfaceDeclaration(n) || ts.isTypeLiteralNode(n)) {
      const m = n.members.find(x => uyeAdi(x, sf) === alan);
      return m && ts.isPropertySignature(m) ? m.type : undefined;
    }
    if (ts.isTypeAliasDeclaration(n)) return bak(n.type);
    if (ts.isIntersectionTypeNode(n)) return n.types.map(bak).find(Boolean);
    if (ts.isTypeReferenceNode(n)) return bak(bildirim(sf, n.typeName.getText(sf)));
    return undefined;
  };
  return bak(kok);
};

const fark = (a: Set<string>, b: Set<string>) => [...a].filter(x => !b.has(x)).sort();

// ── RN tarafı ───────────────────────────────────────────────────────────

const rnSf = ayristir('tipler.ts', fs.readFileSync(path.join(DILIM, 'tipler.ts'), 'utf8'));
const rn = (ad: string) => turAlanlari(rnSf, bildirim(rnSf, ad));
const rnAlt = (ad: string, alan: string) => turAlanlari(rnSf, alanTuru(rnSf, bildirim(rnSf, ad), alan));

// ═══ 1. Server ═══════════════════════════════════════════════════════════

const sezonSrc = gitOku(SERVER, 'src/features/season/season.service.ts');
const etkinlikSrc = gitOku(SERVER, 'src/features/events/events.service.ts');
const vipSrc = gitOku(SERVER, 'src/features/vip/vip.service.ts');
const ekonomiSrc = gitOku(SERVER, 'src/features/memoryCore/economy.service.ts');
const serverVar = !!(sezonSrc && etkinlikSrc && vipSrc && ekonomiSrc);

kosulluBlok(serverVar, 'Server')(`Server ${KS.ref} alanları = RN tipleri${serverVar ? '' : ' — ölçülemedi (Server kaynağı yok)'}`, () => {
  const sSf = ayristir('season.service.ts', sezonSrc ?? '');
  const eSf = ayristir('events.service.ts', etkinlikSrc ?? '');
  const vSf = ayristir('vip.service.ts', vipSrc ?? '');
  const ekSf = ayristir('economy.service.ts', ekonomiSrc ?? '');
  const sv = (sf: ts.SourceFile, ad: string) => turAlanlari(sf, bildirim(sf, ad));
  const svAlt = (sf: ts.SourceFile, ad: string, alan: string) => turAlanlari(sf, alanTuru(sf, bildirim(sf, ad), alan));

  /** `getEventDetail` dönüşü: `...toSummary()` (EventSummary) + literal anahtarlar; `packs` = map literali. */
  const detayDonusu = () => {
    const f = bildirim(eSf, 'getEventDetail') as ts.FunctionDeclaration;
    const alanlar = new Set<string>();
    let paket = new Set<string>();
    const gez = (n: ts.Node) => {
      if (ts.isReturnStatement(n) && n.expression && ts.isObjectLiteralExpression(n.expression)) {
        for (const p of n.expression.properties) {
          if (ts.isSpreadAssignment(p) && /toSummary/.test(p.expression.getText(eSf))) sv(eSf, 'EventSummary').forEach(a => alanlar.add(a));
          else {
            const a = uyeAdi(p, eSf);
            if (a) alanlar.add(a);
          }
        }
      }
      if (ts.isVariableDeclaration(n) && n.name.getText(eSf) === 'packs' && n.initializer) {
        const ok = n.initializer;
        if (ts.isCallExpression(ok) && ok.arguments[0] && ts.isArrowFunction(ok.arguments[0])) {
          let govde: ts.Node = ok.arguments[0].body;
          while (ts.isParenthesizedExpression(govde)) govde = govde.expression;
          if (ts.isObjectLiteralExpression(govde)) paket = new Set(govde.properties.map(p => uyeAdi(p, eSf)!).filter(Boolean));
        }
      }
      ts.forEachChild(n, gez);
    };
    gez(f);
    return { alanlar, paket };
  };

  const ESLER: Array<[string, () => Set<string>, () => Set<string>]> = [
    ['SeasonHome ↔ SezonEvi', () => sv(sSf, 'SeasonHome'), () => rn('SezonEvi')],
    ['SeasonHome.season ↔ SezonBilgisi', () => svAlt(sSf, 'SeasonHome', 'season'), () => rn('SezonBilgisi')],
    ['SeasonHome.progress ↔ SezonIlerlemesi', () => svAlt(sSf, 'SeasonHome', 'progress'), () => rn('SezonIlerlemesi')],
    ['SeasonHome.tiers[] ↔ SezonKademesi', () => svAlt(sSf, 'SeasonHome', 'tiers'), () => rn('SezonKademesi')],
    ['SeasonHome.pendingArchives[] ↔ SezonArsivi', () => svAlt(sSf, 'SeasonHome', 'pendingArchives'), () => rn('SezonArsivi')],
    ['SeasonDailyQuota ↔ SezonKotasi', () => sv(sSf, 'SeasonDailyQuota'), () => rn('SezonKotasi')],
    ['SeasonClaimResult ↔ SezonToplamaSonucu', () => sv(sSf, 'SeasonClaimResult'), () => rn('SezonToplamaSonucu')],
    ['EconomyItemGrant ↔ SezonOdulu', () => sv(ekSf, 'EconomyItemGrant'), () => rn('SezonOdulu')],
    ['EventSummary ↔ EtkinlikOzeti', () => sv(eSf, 'EventSummary'), () => rn('EtkinlikOzeti')],
    ['EventCalendar ↔ EtkinlikTakvimi', () => sv(eSf, 'EventCalendar'), () => rn('EtkinlikTakvimi')],
    ['RewardTierConfig ↔ EtkinlikOdulKademesi', () => sv(eSf, 'RewardTierConfig'), () => rn('EtkinlikOdulKademesi')],
    ['LeaderboardEntry + isMe ↔ EtkinlikSiraSatiri', () => new Set([...sv(eSf, 'LeaderboardEntry'), 'isMe']), () => rn('EtkinlikSiraSatiri')],
    ['getEventDetail dönüşü ↔ EtkinlikDetayi', () => detayDonusu().alanlar, () => rn('EtkinlikDetayi')],
    ['getEventDetail packs[] ↔ EtkinlikPaketi', () => detayDonusu().paket, () => rn('EtkinlikPaketi')],
    ['VipStatus ↔ VipDurumu', () => sv(vSf, 'VipStatus'), () => rn('VipDurumu')],
    ['VipStatus.nextTier ↔ VipDurumu.nextTier', () => svAlt(vSf, 'VipStatus', 'nextTier'), () => rnAlt('VipDurumu', 'nextTier')],
    ['VipTierRow ↔ VipKademesi', () => sv(vSf, 'VipTierRow'), () => rn('VipKademesi')],
  ];

  it.each(ESLER)('%s', (_, sunucu, istemci) => {
    const s = sunucu();
    const i = istemci();
    expect(s.size).toBeGreaterThan(0); // vakum değil: sunucu tarafı gerçekten okundu
    expect({ istemcideYok: fark(s, i), sunucudaYok: fark(i, s) }).toEqual({ istemcideYok: [], sunucudaYok: [] });
  });

  it('getEventLeaderboard dönüşü { entries, me } ↔ EtkinlikSiralamasi', () => {
    const f = bildirim(eSf, 'getEventLeaderboard')!;
    const anahtarlar = new Set<string>();
    const gez = (n: ts.Node) => {
      if (ts.isReturnStatement(n) && n.expression && ts.isObjectLiteralExpression(n.expression)) {
        n.expression.properties.forEach(p => anahtarlar.add(uyeAdi(p, eSf)!));
      }
      ts.forEachChild(n, gez);
    };
    gez(f);
    expect([...anahtarlar].sort()).toEqual([...rn('EtkinlikSiralamasi')].sort());
  });
});

// ═══ 2. iOS DTO'ları ═════════════════════════════════════════════════════

const iosKaynak = ['SeasonService', 'EventsService', 'VipService']
  .map(d => gitOku(IOS, `CryptoHighway/Service/BackendService/${d}.swift`))
  .filter((x): x is string => !!x)
  .join('\n');
const iosVar = iosKaynak.includes('struct SeasonHomeData') && iosKaynak.includes('struct VipStatusData');

/** `struct Ad: Decodable … {` gövdesindeki `let alan:` adları (hesaplanan `var` sayılmaz). */
const swiftAlanlari = (ad: string): Set<string> => {
  const bas = iosKaynak.search(new RegExp(`struct ${ad}\\b[^{]*\\{`));
  if (bas < 0) return new Set();
  let derinlik = 0;
  let i = iosKaynak.indexOf('{', bas);
  const ilk = i;
  for (; i < iosKaynak.length; i++) {
    if (iosKaynak[i] === '{') derinlik++;
    else if (iosKaynak[i] === '}' && --derinlik === 0) break;
  }
  const govde = iosKaynak.slice(ilk + 1, i);
  return new Set([...govde.matchAll(/^\s*let (\w+)\s*:/gm)].map(m => m[1]));
};

kosulluBlok(iosVar, 'IOS')(`iOS ${KI.ref} DTO alanları ⊆ RN${iosVar ? '' : ' — ölçülemedi (iOS kaynağı yok)'}`, () => {
  const ESLER: Array<[string, string, () => Set<string>]> = [
    ['SeasonItemDTO', 'SezonOdulu', () => rn('SezonOdulu')],
    ['SeasonInfoDTO', 'SezonBilgisi', () => rn('SezonBilgisi')],
    ['SeasonArchiveDTO', 'SezonArsivi', () => rn('SezonArsivi')],
    ['SeasonProgressDTO', 'SezonIlerlemesi', () => rn('SezonIlerlemesi')],
    ['SeasonTierDTO', 'SezonKademesi', () => rn('SezonKademesi')],
    ['SeasonQuotaDTO', 'SezonKotasi', () => rn('SezonKotasi')],
    ['SeasonHomeData', 'SezonEvi', () => rn('SezonEvi')],
    ['SeasonClaimData', 'SezonToplamaSonucu', () => rn('SezonToplamaSonucu')],
    ['EventSummaryDTO', 'EtkinlikOzeti', () => rn('EtkinlikOzeti')],
    ['EventCalendarData', 'EtkinlikTakvimi', () => rn('EtkinlikTakvimi')],
    ['EventRewardTierDTO', 'EtkinlikOdulKademesi', () => rn('EtkinlikOdulKademesi')],
    ['EventPackDTO', 'EtkinlikPaketi', () => rn('EtkinlikPaketi')],
    ['EventDetailData', 'EtkinlikDetayi', () => rn('EtkinlikDetayi')],
    ['EventLeaderboardEntryDTO', 'EtkinlikSiraSatiri', () => rn('EtkinlikSiraSatiri')],
    ['EventLeaderboardData', 'EtkinlikSiralamasi', () => rn('EtkinlikSiralamasi')],
    ['VipNextTierDTO', 'VipDurumu.nextTier', () => rnAlt('VipDurumu', 'nextTier')],
    ['VipTierDTO', 'VipKademesi', () => rn('VipKademesi')],
    ['VipStatusData', 'VipDurumu', () => rn('VipDurumu')],
  ];
  it.each(ESLER)('%s ⊆ %s', (swift, _, istemci) => {
    const i = swiftAlanlari(swift);
    expect(i.size).toBeGreaterThan(0);
    expect(fark(i, istemci())).toEqual([]);
  });
});

// ═══ 3. Yol ↔ Server ═════════════════════════════════════════════════════

describe('servis yolları sunucu rota tablosunda', () => {
  const { istemciYollari, eslesir } = require('../../../../services/__contract__/istemci-yollari');
  const snapshot = require('../../../../services/__contract__/server-rotalar.json');
  const benim = (istemciYollari(path.join(KOK, 'src')) as Array<{ key: string; yer: string }>).filter(c =>
    c.yer.includes(path.join('sk', 'ekranlar', 'sezon', 'servis.ts')),
  );

  it('servis.ts sekiz çağrının hepsini yapıyor (tarayıcı gerçekten gördü)', () => {
    expect(benim.map(c => c.key).sort()).toEqual(
      [
        'GET /events/calendar',
        'GET /events/{}',
        'GET /events/{}/leaderboard',
        'GET /season/home',
        'GET /vip/status',
        'POST /events/{}/enroll',
        'POST /season/claim',
        'POST /season/claim-all',
      ].sort(),
    );
  });

  it('her çağrı Server rota tablosuna uyar', () => {
    const anahtarlar = (snapshot.rotalar as Array<{ key: string }>).map(r => r.key);
    expect(benim.filter(c => !anahtarlar.some(k => eslesir(c.key, k))).map(c => c.key)).toEqual([]);
  });
});

// ═══ 4. Dil + ikon ═══════════════════════════════════════════════════════

const kaynaklar = fs
  .readdirSync(DILIM)
  .filter(d => /\.(ts|tsx)$/.test(d))
  .map(d => fs.readFileSync(path.join(DILIM, d), 'utf8'))
  .join('\n');

describe('dil tablosu', () => {
  const en: Record<string, string> = JSON.parse(fs.readFileSync(path.join(DILIM, 'dil/en.json'), 'utf8'));
  const tr: Record<string, string> = JSON.parse(fs.readFileSync(path.join(DILIM, 'dil/tr.json'), 'utf8'));

  it('EN ve TR aynı anahtar kümesi', () => {
    expect(fark(new Set(Object.keys(en)), new Set(Object.keys(tr)))).toEqual([]);
    expect(fark(new Set(Object.keys(tr)), new Set(Object.keys(en)))).toEqual([]);
  });

  it('ekranların sT() ile okuduğu her anahtar iki dilde var', () => {
    const kullanilan = new Set([...kaynaklar.matchAll(/\bsT\(\s*'([^']+)'/g)].map(m => m[1]));
    // `sT(k.anahtar, …)` (HXP) ve `sT(bosAnahtar, …)` (raf) değişkenle gelir — kaynakları da sayılır.
    for (const m of kaynaklar.matchAll(/anahtar: '([^']+)'/g)) kullanilan.add(m[1]);
    for (const m of kaynaklar.matchAll(/bosAnahtar="([^"]+)"/g)) kullanilan.add(m[1]);
    expect(kullanilan.size).toBeGreaterThan(80);
    expect(fark(kullanilan, new Set(Object.keys(en)))).toEqual([]);
    expect(fark(kullanilan, new Set(Object.keys(tr)))).toEqual([]);
  });

  const iosDil = fs.existsSync(path.join(IOS, '.git'));
  kosullu(iosDil, 'IOS')(`iOS ${KI.ref} Localizable.strings ile birebir${iosDil ? '' : ' — ölçülemedi'}`, () => {
    const cikti = execFileSync('node', [path.join(DILIM, 'dil/cikar.mjs'), '--dogrula', '--ios', IOS], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    expect(cikti).toContain('🟢');
  });
});

describe('ikonlar', () => {
  it('çizilen her SF adının yolu var (boş ikon yok)', () => {
    const adlar = new Set([
      ...[...kaynaklar.matchAll(/<SezonIkon[^>]*\bad="([^"]+)"/g)].map(m => m[1]),
      ...[...kaynaklar.matchAll(/ikon: '([^']+)'/g)].map(m => m[1]),
      ...[...kaynaklar.matchAll(/ikon="([^"]+)"/g)].map(m => m[1]),
      ...[...kaynaklar.matchAll(/'([a-z]+(?:\.[a-z0-9]+)+)'\s*:\s*'(?:[a-z]+(?:\.[a-z0-9]+)+)'/g)].flatMap(m => [m[1]]),
    ]);
    for (const m of kaynaklar.matchAll(/\? '([a-z]+(?:\.[a-z0-9]+)+)' : '([a-z]+(?:\.[a-z0-9]+)+)'/g)) {
      adlar.add(m[1]);
      adlar.add(m[2]);
    }
    expect(adlar.size).toBeGreaterThan(20);
    expect(fark(adlar, new Set(SEZON_IKONLARI))).toEqual([]);
  });
});

// ═══ 5. Rota kaydı (A-13 sözleşmesi) ═════════════════════════════════════

describe('rotalar.ts — A-13 kayıt sözleşmesi', () => {
  const { rotalar } = require('../rotalar');
  const { kayitDenetimi, skGruplari, SK_KABUK_ROTALARI } = require('../../kayit');
  const { YOL_TABANI, rnHedefi } = require('../../../kabuk/yol');

  it('yalnız bu dilimin üç SKYol vakası (ANDROID-PARITE §3 A-19); üçü tabanda boş kök, devralma yok', () => {
    const yollar = Object.keys(rotalar.yollar).sort();
    expect(yollar).toEqual(['highwayPass', 'liveEvents', 'vip']);
    yollar.forEach(y => {
      expect(SK_YOLLAR).toContain(y);
      expect('bos' in YOL_TABANI[y]).toBe(true);
    });
    expect(rotalar.devralir).toBeUndefined();
  });

  it('kayıt denetimi temiz: çift yol/ekran yok, kabuk adı alınmadı, her rota kayıtlı', () => {
    expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
    const adlar: string[] = rotalar.ekranlar.map((e: { ad: string }) => e.ad);
    expect(adlar.every(a => a.startsWith('SkSezon'))).toBe(true);
    expect(adlar.filter(a => SK_KABUK_ROTALARI.includes(a))).toEqual([]);
  });

  it('birleşik tablo: üç yol bu dilimin ekranına gider', () => {
    expect(rnHedefi('highwayPass')).toEqual({ rota: 'SkSezonHighwayPass' });
    expect(rnHedefi('liveEvents')).toEqual({ rota: 'SkSezonLiveEvents' });
    expect(rnHedefi('vip')).toEqual({ rota: 'SkSezonVip' });
  });
});
