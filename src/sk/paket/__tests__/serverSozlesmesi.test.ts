/**
 * A-24 · yol↔Server ve iOS sözleşmesi — KAYNAKTAN, çalışma anı olmadan.
 *
 * Server: `SK_SERVER_DIR` ya da `../Server` çalışma kopyası (merkezi REST
 * nöbetiyle aynı kaynak). Rota tablosu `src/services/__contract__/rotalar-uret.js`
 * (Express AST; salt kullanılır). Tipler TypeScript AST'iyle okunur.
 * iOS: `../IOS` deposunun `origin/sk` dalı `git show` ile (çalışma ağacı ne
 * olursa olsun). Kaynak yoksa test ATLANIR ve adında ÖLÇÜLEMEDİ yazar —
 * "geçti" sayılmaz.
 *
 * Neden ayrı test: merkezi nöbetin anlık görüntüsü (`server-rotalar.json`,
 * Server sk @ 13a91769) `/sk/packs*`i henüz taşımıyor ve o dosya bu dilimin
 * sahipliğinde değil; bu yüzden servis `apiClient.request` kullanır ve dört
 * uç burada, canlı Server'a karşı ölçülür.
 */
jest.mock('@env', () => ({ API_URL: undefined }), { virtual: true });

import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';
import ts from 'typescript';
import { ALANLAR, HATA_METNI, KEYS_KAYNAK_METNI, PAKET_BAYRAGI, PAKET_PARALARI, UCLAR } from '../sozlesme';
import { acilisKimligiUret } from '../servis';
import { kosullu, kardesKaynak } from '../../../../tools/jest/kardesDepo';

const { rotaTablosu } = require('../../../services/__contract__/rotalar-uret');

// Kök + ref filo env'inden (`kardesKaynak`, Blok 162).
const SERVER = kardesKaynak('Server').kok;
const { kok: IOS, ref: IOS_REF } = kardesKaynak('IOS');
const serverVar = fs.existsSync(path.join(SERVER, 'src', 'app.ts'));
const serverDosya = (yol: string) => fs.readFileSync(path.join(SERVER, yol), 'utf8');
const serverSurum = (() => {
  try {
    return execFileSync('git', ['-C', SERVER, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return '?';
  }
})();
const iosDosya = (yol: string): string | null => {
  try {
    return execFileSync('git', ['-C', IOS, 'show', `${IOS_REF}:${yol}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
};
const IOS_SERVIS = iosDosya('CryptoHighway/SK/Paket/SKPaketServisi.swift');
// iOS Blok 455: `/sk/wallet` gövdesinin TEK aynası (`SKCuzdanDurumuDTO`) uyanış cüzdan servisinde.
const IOS_CUZDAN = iosDosya('CryptoHighway/SK/Uyanis/SKUyanisCuzdanServisi.swift');
// RN aynası: uyanış sözleşmesi `CuzdanDurumu` (A-8) — `GET /sk/wallet` · link · defer üçü de.
const RN_TIPLER = fs.readFileSync(path.join(__dirname, '../../uyanis/servis/tipler.ts'), 'utf8');
const RN_SOZLESME = fs.readFileSync(path.join(__dirname, '../sozlesme.ts'), 'utf8');

const sunucuda = kosullu(serverVar, 'Server');
const iosta = kosullu(!!IOS_SERVIS, 'IOS');
const S = serverVar ? `Server ${serverSurum}` : 'ÖLÇÜLEMEDİ: Server kaynağı yok';
const I = IOS_SERVIS ? `iOS ${IOS_REF}` : 'ÖLÇÜLEMEDİ: iOS deposu yok';

/** `UCLAR` → merkezi nöbetin anahtar biçimi (`:param` → `{}`). */
const anahtar = (u: { yontem: string; yol: string }) => `${u.yontem} ${u.yol.replace(/\{[^}]+\}/g, '{}')}`;

/** Bir TS dosyasındaki `interface Ad { … }` üye adları. */
const arayuzAlanlari = (metin: string, ad: string): string[] => {
  const sf = ts.createSourceFile('x.ts', metin, ts.ScriptTarget.Latest, true);
  let alanlar: string[] | null = null;
  const gez = (n: ts.Node) => {
    if (ts.isInterfaceDeclaration(n) && n.name.text === ad) {
      alanlar = n.members.filter(ts.isPropertySignature).map(m => m.name.getText(sf));
    }
    ts.forEachChild(n, gez);
  };
  gez(sf);
  if (!alanlar) throw new Error(`interface ${ad} bulunamadı`);
  return alanlar;
};

/** `interface Ad { … }` ya da `type Ad = { … }` üye adları, kaynaktaki sırayla. */
const tipGovdesi = (metin: string, ad: string): { sf: ts.SourceFile; uyeler: ts.NodeArray<ts.TypeElement> } => {
  const sf = ts.createSourceFile('x.ts', metin, ts.ScriptTarget.Latest, true);
  let uyeler: ts.NodeArray<ts.TypeElement> | null = null;
  const gez = (n: ts.Node) => {
    if (ts.isInterfaceDeclaration(n) && n.name.text === ad) uyeler = n.members;
    if (ts.isTypeAliasDeclaration(n) && n.name.text === ad && ts.isTypeLiteralNode(n.type)) uyeler = n.type.members;
    ts.forEachChild(n, gez);
  };
  gez(sf);
  if (!uyeler) throw new Error(`tip ${ad} bulunamadı`);
  return { sf, uyeler };
};
const tipAlanlari = (metin: string, ad: string): string[] => {
  const { sf, uyeler } = tipGovdesi(metin, ad);
  return uyeler.filter(ts.isPropertySignature).map(m => m.name.getText(sf));
};
/** `Ad.uye` satır içi nesne tipinin alanları (`{ … } | null` açılır). */
const uyeAlanlari = (metin: string, ad: string, uye: string): string[] => {
  const { sf, uyeler } = tipGovdesi(metin, ad);
  const m = uyeler.filter(ts.isPropertySignature).find(u => u.name.getText(sf) === uye);
  if (!m?.type) throw new Error(`${ad}.${uye} bulunamadı`);
  let tip: ts.TypeNode | undefined = ts.isUnionTypeNode(m.type) ? m.type.types.find(ts.isTypeLiteralNode) : m.type;
  // `Array<{ … }>` ya da `{ … }[]` → satır tipi.
  if (tip && ts.isTypeReferenceNode(tip) && tip.typeName.getText(sf) === 'Array') tip = tip.typeArguments?.[0];
  if (tip && ts.isArrayTypeNode(tip)) tip = tip.elementType;
  const lit = tip;
  if (!lit || !ts.isTypeLiteralNode(lit)) throw new Error(`${ad}.${uye} satır içi nesne değil`);
  return lit.members.filter(ts.isPropertySignature).map(p => p.name.getText(sf));
};
/** Swift `struct Ad:` gövdesindeki `let` alanları, sırayla (4 boşluk = üye düzeyi). */
const swiftAlanlari = (metin: string, ad: string): string[] => {
  const i = metin.indexOf(`struct ${ad}:`);
  if (i < 0) throw new Error(`struct ${ad} bulunamadı`);
  const govde = metin.slice(i, metin.indexOf('\n}', i));
  return [...govde.matchAll(/^\s{4}let (\w+):/gm)].map(m => m[1]);
};

/** `export async function ad(…) { … return { a, b, c } }` — dönen nesnenin anahtarları. */
const donenAnahtarlar = (metin: string, fonksiyon: string): string[] => {
  const sf = ts.createSourceFile('x.ts', metin, ts.ScriptTarget.Latest, true);
  let anahtarlar: string[] | null = null;
  const gez = (n: ts.Node) => {
    if (ts.isFunctionDeclaration(n) && n.name?.text === fonksiyon && n.body) {
      const don = n.body.statements.find(ts.isReturnStatement);
      if (don?.expression && ts.isObjectLiteralExpression(don.expression)) {
        anahtarlar = don.expression.properties.map(p => p.name!.getText(sf));
      }
    }
    ts.forEachChild(n, gez);
  };
  gez(sf);
  if (!anahtarlar) throw new Error(`${fonksiyon} dönüşü bulunamadı`);
  return anahtarlar;
};

const kume = (a: readonly string[]) => [...a].sort();

describe(`A-24 sözleşmesi — ${S}`, () => {
  sunucuda('beş uç Express rota tablosunda var (dört paket ucu + /sk/wallet, KARAR 55 e)', () => {
    const tablo = rotaTablosu(SERVER);
    expect(tablo.cozulemeyen).toEqual([]);
    const anahtarlar = new Set(tablo.rotalar.map((r: { key: string }) => r.key));
    const eksik = Object.values(UCLAR).map(anahtar).filter(k => !anahtarlar.has(k));
    expect(eksik).toEqual([]);
    expect(Object.values(UCLAR).map(anahtar).sort()).toEqual([
      'GET /sk/packs',
      'GET /sk/packs/openings',
      'POST /sk/packs/open',
      'POST /sk/packs/{}/sell-back',
      'GET /sk/wallet',
    ].sort());
  });

  sunucuda('bayrak kapısı: /packs SK_PACKS_ENABLED ile kapılı ve bayrak KAPALI DOĞAR', () => {
    const rota = serverDosya('src/features/sk/sk.kimlikli.route.ts');
    expect(rota).toContain(`export const SK_PAKET_BAYRAGI = '${PAKET_BAYRAGI}';`);
    expect(rota).toMatch(/router\.use\('\/packs', skModulKapisi\(SK_PAKET_BAYRAGI\)\)/);
    const bayrak = serverDosya('src/features/configuration/feature-flag.service.ts');
    const tohum = bayrak.slice(bayrak.indexOf('PHASE_FLAG_SEED'), bayrak.indexOf('];', bayrak.indexOf('PHASE_FLAG_SEED')));
    expect(tohum).toContain(`key: '${PAKET_BAYRAGI}'`);
    expect(bayrak).toMatch(/data: \{ key: seed\.key, enabled: false/);
    // Modül kapısı kapalıyken 404 `{message}` — istemci bunu "modül kapalı" okur.
    const kapi = serverDosya('src/features/sk/sk.controller.ts');
    expect(kapi).toMatch(/export function skModulKapisi[\s\S]*?res\.status\(404\)/);
  });

  sunucuda('gövde alanları: Server tipleri = okunan ∪ okunmayan (yeni alan karar ister)', () => {
    const kural = serverDosya('src/features/sk-paket/paket.rules.ts');
    const servis = serverDosya('src/features/sk-paket/paket.service.ts');
    const cuzdan = serverDosya('src/features/sk-cuzdan/cuzdan.service.ts');
    const birlesim = (a: { okunan: readonly string[]; okunmayan: readonly string[] }) => kume([...a.okunan, ...a.okunmayan]);
    expect(kume(arayuzAlanlari(kural, 'PaketDTO'))).toEqual(birlesim(ALANLAR.paket));
    expect(kume(arayuzAlanlari(kural, 'PaketOranDTO'))).toEqual(birlesim(ALANLAR.oran));
    expect(kume(arayuzAlanlari(servis, 'PaketAcilisiDTO'))).toEqual(birlesim(ALANLAR.acilis));
    expect(kume(donenAnahtarlar(cuzdan, 'skBakiyeleri'))).toEqual(birlesim(ALANLAR.bakiye));
    // `/sk/wallet` gövdesi: paket ekranının okuduğu iki alan Server tipinde var (KARAR 55 c).
    expect(arayuzAlanlari(cuzdan, 'CuzdanGovdesi')).toEqual(expect.arrayContaining([...ALANLAR.cuzdan.okunan]));
  });

  sunucuda('cüzdan aynası (Blok 468): RN CuzdanDurumu = Server CuzdanDurumu ∪ CuzdanGovdesi (+ link `created`), iç gövdeler + SkKeyboardDTO alan alan', () => {
    const cuzdan = serverDosya('src/features/sk-cuzdan/cuzdan.service.ts');
    const klavye = serverDosya('src/features/sk-klavye/klavye.service.ts');
    // `created` yalnız `POST /sk/wallet/link` cevabında (201 = ilk yazım).
    expect(cuzdan).toMatch(/Promise<CuzdanGovdesi & \{ created: boolean \}>/);
    expect(kume(tipAlanlari(RN_TIPLER, 'CuzdanDurumu'))).toEqual(
      kume([...tipAlanlari(cuzdan, 'CuzdanDurumu'), ...tipAlanlari(cuzdan, 'CuzdanGovdesi'), 'created']),
    );
    const icler: Array<[string, string]> = [
      ['CuzdanDurumu', 'account'], ['CuzdanDurumu', 'starterPack'], ['CuzdanDurumu', 'connectPrompt'],
      ['CuzdanGovdesi', 'balances'], ['CuzdanGovdesi', 'keyboard'], ['CuzdanGovdesi', 'starterKit'],
    ];
    for (const [ad, uye] of icler) {
      expect([uye, uyeAlanlari(RN_TIPLER, 'CuzdanDurumu', uye)]).toEqual([uye, uyeAlanlari(cuzdan, ad, uye)]);
    }
    expect(tipAlanlari(RN_TIPLER, 'CuzdanKlavyesi')).toEqual(tipAlanlari(klavye, 'SkKeyboardDTO'));
    expect(tipAlanlari(RN_SOZLESME, 'CuzdanHareketi')).toEqual(uyeAlanlari(cuzdan, 'CuzdanGovdesi', 'activity'));
  });

  sunucuda('para listesi: Server PAKET_PARALARI = istemci; katalog `keys`i yalnız yüklemle verir (KARAR 55 c)', () => {
    const kural = serverDosya('src/features/sk-paket/paket.rules.ts');
    const liste = kural.match(/export const PAKET_PARALARI = \[([^\]]+)\] as const/)?.[1];
    expect(liste?.split(',').map(x => x.trim().replace(/'/g, ''))).toEqual([...PAKET_PARALARI]);
    expect(kural).toMatch(/keysAcik \? PAKET_PARALARI : PAKET_PARALARI\.filter\(\(p\) => p !== 'keys'\)/);
    expect(kural).toMatch(/export type PaketFiyatlari = Record<Exclude<PaketParasi, 'keys'>, number> & \{ keys\?: number \}/);
  });

  sunucuda('istek gövdesi: openingId · packId · currency (+ Server-3 isteğe bağlı gift); üretilen kimlik Server desenine uyar', () => {
    const den = serverDosya('src/features/sk-paket/paket.controller.ts');
    const bas = den.indexOf('export const paketAcSchema');
    const son = den.indexOf('export ', bas + 1);
    const govde = den.slice(bas, son < 0 ? undefined : son);
    // Server-3 (S2-k): şema `body: z.object({...}).superRefine` biçiminde; `gift`
    // (hediye Cosmetic paketi, cüzdan başına bir kez) isteğe bağlı — iOS d57474b2 I3
    // ve RN hediyede `gift: true` gönderir (KARAR 55 h). Yeni alan karar ister.
    expect([...govde.matchAll(/^\s+(\w+): z[.(]/gm)].map(m => m[1]).filter(a => a !== 'body')).toEqual([
      'openingId', 'packId', 'currency', 'gift',
    ]);
    expect(govde).toMatch(/gift: z\.boolean\([^)]*\)[^\n]*\.optional\(\)/);
    const desen = den.match(/const ACILIS_KIMLIGI = \/(.+)\/;/)?.[1];
    expect(desen).toBeDefined();
    const re = new RegExp(desen!);
    const kimlikler = Array.from({ length: 500 }, acilisKimligiUret);
    expect(kimlikler.filter(k => !re.test(k))).toEqual([]);
    expect(new Set(kimlikler).size).toBe(500);
  });

  sunucuda('istemcinin ayırdığı hata kodları Server kaynağında doğuyor', () => {
    const servis = serverDosya('src/features/sk-paket/paket.service.ts');
    const den = serverDosya('src/features/sk-paket/paket.controller.ts');
    for (const kod of ['INSUFFICIENT_GOLD', 'INSUFFICIENT_H2O', 'INSUFFICIENT_KEYS', 'PACK_CURRENCY_CLOSED',
      'GIFT_PACK_USED', 'GIFT_PACK_COSMETIC_ONLY', 'BUYBACK_CLOSED', 'OPENING_NOT_FOUND']) {
      expect(`${servis}\n${den}`).toContain(`'${kod}'`);
    }
    expect(servis).toMatch(/new HttpError\(400, 'The gift pack is a Cosmetic Pack\.', undefined, 'GIFT_PACK_COSMETIC_ONLY'\)/);
    expect(servis).toMatch(/new HttpError\(409, 'The gift pack is already open\.', undefined, 'GIFT_PACK_USED'\)/);
    // KARAR 36: `ACCOUNT_REQUIRED` artık tek yerden (`sk-ilerleme/hesap.ts › hesapGerekli`);
    // paket servisi onu çağırır. Kod ve tek metin oradan ölçülür (RN sheet'i bu cevaba açılır).
    expect(servis).toMatch(/import \{[^}]*\bhesapGerekli\b[^}]*\} from '\.\.\/sk-ilerleme\/hesap'/);
    expect(servis).toMatch(/throw hesapGerekli\(\)/);
    expect(serverDosya('src/features/sk-ilerleme/hesap.ts')).toMatch(/new HttpError\(409, HESAP_GEREKLI_METNI, undefined, 'ACCOUNT_REQUIRED'\)/);
    // Hata gövdesi `{status, message, code}` — `apiClient` bunu `error.code`a yayar.
    expect(serverDosya('src/core/middlewares/error.ts')).toMatch(/code: httpError\.code \?\? code/);
  });

  sunucuda('PACK_CURRENCY_CLOSED ve KEYS kaynak satırı: istemci kopyası Server cümlesiyle birebir', () => {
    const engel = serverDosya('src/features/sk-forge/engel.rules.ts');
    const servis = serverDosya('src/features/sk-paket/paket.service.ts');
    // `keysKaynakSatiri(true|false)` EN cümleleri = istemci tablosu (iOS SKPaket.strings → dil/en.json).
    const govde = engel.slice(engel.indexOf('export function keysKaynakSatiri'));
    const enler = [...govde.slice(0, govde.indexOf('\n}\n')).matchAll(/en: (?:'([^']+)'|"([^"]+)")/g)].map(m => m[1] ?? m[2]);
    // KARAR 91 geçiş istisnası (RN Blok 214) birleşim 1022'de kapandı: Server 16c91987 iki dosyada da düz ' — karşılaştırma ham.
    expect(enler).toEqual([KEYS_KAYNAK_METNI.kazanilir[1], KEYS_KAYNAK_METNI.kazanilmaz[1]]);
    // `keysKapali()`: önek + `keysKaynakSatiri(false)` — istemci yedeği aynı birleştirme (dil.ts `hataMetni`).
    expect(servis).toContain(`en: \`${HATA_METNI.paraKapali[1]} \${kaynak.en}\``);
    expect(servis).toMatch(/const kaynak = keysKaynakSatiri\(false\)/);
    // Hata gövdesinde `details`: Server 136 (KARAR 85) öncesi hiç YAZILMAZ — TR cümle istemci
    // kopyasından; 136'dan beri YALNIZ hatanın kendisi istemciye açıksa yazılır ve
    // PACK_CURRENCY_CLOSED `oyuncuHatasi` ile açık doğar (`details.en/tr`). İstemci iki hâlde de
    // aynı sırayla okur (`details.en` ?? `message`, `details.tr` ?? kopya — `sozlesme.ts`).
    // Server Blok 125 (KARAR 85): `keysKapali()` `oyuncuHatasi` ile atar → gövde `{currency, en, tr}`
    // düz, istemci `details.tr`yi okur (RN Blok 141b `details_acik` nöbeti D2).
    const hataGovdesi = serverDosya('src/core/middlewares/error.ts');
    const json = hataGovdesi.slice(hataGovdesi.indexOf('res.status(httpError.statusCode).json('));
    const govdeJson = json.slice(0, json.indexOf('});'));
    if (govdeJson.includes('details')) {
      expect(govdeJson).toContain('httpError.istemciyeAcik && httpError.details ? { details: httpError.details } : {}');
      expect(govdeJson).toMatch(/httpError\.istemciyeAcik && httpError\.details \? \{ details: httpError\.details \}/);
      expect(servis).toMatch(/return oyuncuHatasi\(409, 'PACK_CURRENCY_CLOSED', \{ currency: 'keys' \}, metin\)/);
    } else {
      expect(govdeJson).not.toContain('details');
    }
  });
});

describe(`A-24 iOS aynası — ${I}`, () => {
  iosta('iOS SKPaketServisi aynı uçları çağırıyor (dört paket ucu + /sk/wallet)', () => {
    const yollar = [...IOS_SERVIS!.matchAll(/Endpoint\(path: "([^"]+)", method: \.(GET|POST)\)/g)].map(
      m => `${m[2]} ${m[1].replace(/\\\([^)]*\)/g, '{}')}`,
    );
    // iOS `/sk/packs`i iki yerden çağırır (`yukle` + `katalogYenile`): küme karşılaştırılır.
    expect(kume([...new Set(yollar)])).toEqual(kume(Object.values(UCLAR).map(anahtar)));
  });

  iosta('iOS hata eşlemesindeki her kod istemcide de ayrılıyor', () => {
    const kodlar = [...IOS_SERVIS!.matchAll(/\((\d{3}), "([A-Z0-9_]+)"\)/g)].map(m => `${m[1]} ${m[2]}`);
    expect(kume(kodlar)).toEqual(
      kume(['409 INSUFFICIENT_GOLD', '409 INSUFFICIENT_H2O', '409 INSUFFICIENT_KEYS', '409 PACK_CURRENCY_CLOSED',
        '409 GIFT_PACK_USED', '400 GIFT_PACK_COSMETIC_ONLY', '409 BUYBACK_CLOSED', '409 ACCOUNT_REQUIRED',
        '403 ACCOUNT_LINK_REQUIRED', '404 OPENING_NOT_FOUND']),
    );
  });

  iosta('iOS DTO alanları istemcinin okuduklarıyla aynı', () => {
    const struct = (ad: string) => swiftAlanlari(IOS_SERVIS!, ad);
    expect(kume(struct('SKPaketDTO'))).toEqual(kume(ALANLAR.paket.okunan));
    expect(kume(struct('SKPaketOranDTO'))).toEqual(kume(ALANLAR.oran.okunan));
    expect(kume(struct('SKPaketAcilisiDTO'))).toEqual(kume(ALANLAR.acilis.okunan));
    expect(kume(struct('SKPaketBakiyeDTO'))).toEqual(kume(ALANLAR.bakiye.okunan));
    // Para kayıtları ve para enum'u: iOS'un okuduğu paralar = RN `PAKET_PARALARI` (KEYS dahil).
    expect(struct('SKPaketFiyatDTO')).toEqual([...PAKET_PARALARI]);
    const i = IOS_SERVIS!.indexOf('enum SKPaketParasi:');
    const enumGovde = IOS_SERVIS!.slice(i, IOS_SERVIS!.indexOf('func metin', i));
    expect([...enumGovde.matchAll(/^\s{4}case (\w+)$/gm)].map(m => m[1])).toEqual([...PAKET_PARALARI]);
    expect(kume(struct('SKPaketHediyeDTO'))).toEqual(kume(['available', 'valueGold', 'buyback']));
  });

  iosta('iOS Blok 455: paket ekranı /sk/wallet\'ı TEK aynadan (SKCuzdanDurumuDTO) okur; okuduğu alanlar = RN', () => {
    const bas = IOS_SERVIS!.indexOf('func cuzdaniYukle');
    expect(bas).toBeGreaterThan(-1);
    const govde = IOS_SERVIS!.slice(bas, IOS_SERVIS!.indexOf('\n    }\n', bas));
    expect(govde).toMatch(/let c: SKCuzdanDurumuDTO\? = try\? await istek\(Endpoint\(path: "\/sk\/wallet", method: \.GET\)/);
    expect(kume([...new Set([...govde.matchAll(/\bc\?\.(\w+)/g)].map(m => m[1]))])).toEqual(kume(ALANLAR.cuzdan.okunan));
    // Dar ikinci ayna geri gelmez (iOS 455 sildi).
    expect(IOS_SERVIS).not.toContain('SKPaketCuzdanDTO');
  });

  iosta('iOS SKCuzdanDurumuDTO = RN CuzdanDurumu alan alan, aynı sıra; iç DTO\'lar da (Blok 468)', () => {
    expect(IOS_CUZDAN).not.toBeNull();
    const ios = (ad: string) => swiftAlanlari(IOS_CUZDAN!, ad);
    expect(ios('SKCuzdanDurumuDTO')).toEqual(tipAlanlari(RN_TIPLER, 'CuzdanDurumu'));
    const icler: Array<[string, string]> = [
      ['SKCuzdanHesapDTO', 'account'], ['SKCuzdanBaslangicPaketiDTO', 'starterPack'],
      ['SKCuzdanSoruHakkiDTO', 'connectPrompt'], ['SKCuzdanBakiyeleriDTO', 'balances'],
      ['SKCuzdanKlavyeYuvasiDTO', 'keyboard'], ['SKCuzdanKitDTO', 'starterKit'],
    ];
    for (const [dto, uye] of icler) {
      expect([dto, ios(dto)]).toEqual([dto, uyeAlanlari(RN_TIPLER, 'CuzdanDurumu', uye)]);
    }
    expect(ios('SKCuzdanKlavyeDTO')).toEqual(tipAlanlari(RN_TIPLER, 'CuzdanKlavyesi'));
    expect(ios('SKCuzdanHareketDTO')).toEqual(tipAlanlari(RN_SOZLESME, 'CuzdanHareketi'));
  });
});
