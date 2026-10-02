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
import { execFileSync } from 'child_process';
import ts from 'typescript';
import { ALANLAR, PAKET_BAYRAGI, UCLAR } from '../sozlesme';
import { acilisKimligiUret } from '../servis';
import { kosullu } from '../../../../tools/jest/kardesDepo';

const { rotaTablosu } = require('../../../services/__contract__/rotalar-uret');

const SERVER = process.env.SK_SERVER_DIR || path.resolve(__dirname, '../../../../../Server');
const IOS = path.resolve(__dirname, '../../../../../IOS');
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
    return execFileSync('git', ['-C', IOS, 'show', `origin/sk:${yol}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
};
const IOS_SERVIS = iosDosya('CryptoHighway/SK/Paket/SKPaketServisi.swift');

const sunucuda = kosullu(serverVar, 'Server');
const iosta = kosullu(!!IOS_SERVIS, 'IOS');
const S = serverVar ? `Server ${serverSurum}` : 'ÖLÇÜLEMEDİ: Server kaynağı yok';
const I = IOS_SERVIS ? 'iOS origin/sk' : 'ÖLÇÜLEMEDİ: iOS deposu yok';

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
  sunucuda('dört uç Express rota tablosunda var (method + yol)', () => {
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
    ]);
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
  });

  sunucuda('istek gövdesi: openingId · packId · currency (+ Server-3 isteğe bağlı gift); üretilen kimlik Server desenine uyar', () => {
    const den = serverDosya('src/features/sk-paket/paket.controller.ts');
    const bas = den.indexOf('export const paketAcSchema');
    const son = den.indexOf('export ', bas + 1);
    const govde = den.slice(bas, son < 0 ? undefined : son);
    // Server-3 (S2-k): şema `body: z.object({...}).superRefine` biçiminde; `gift`
    // (hediye Cosmetic paketi, cüzdan başına bir kez) isteğe bağlı — iOS da RN de
    // göndermiyor (hediye açılışı ikisinde de yok, parite). Yeni alan karar ister.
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
    for (const kod of ['INSUFFICIENT_GOLD', 'INSUFFICIENT_H2O', 'BUYBACK_CLOSED', 'OPENING_NOT_FOUND']) {
      expect(`${servis}\n${den}`).toContain(`'${kod}'`);
    }
    // KARAR 36: `ACCOUNT_REQUIRED` artık tek yerden (`sk-ilerleme/hesap.ts › hesapGerekli`);
    // paket servisi onu çağırır. Kod ve tek metin oradan ölçülür (RN sheet'i bu cevaba açılır).
    expect(servis).toMatch(/import \{[^}]*\bhesapGerekli\b[^}]*\} from '\.\.\/sk-ilerleme\/hesap'/);
    expect(servis).toMatch(/throw hesapGerekli\(\)/);
    expect(serverDosya('src/features/sk-ilerleme/hesap.ts')).toMatch(/new HttpError\(409, HESAP_GEREKLI_METNI, undefined, 'ACCOUNT_REQUIRED'\)/);
    // Hata gövdesi `{status, message, code}` — `apiClient` bunu `error.code`a yayar.
    expect(serverDosya('src/core/middlewares/error.ts')).toMatch(/code: httpError\.code \?\? code/);
  });
});

describe(`A-24 iOS aynası — ${I}`, () => {
  iosta('iOS SKPaketServisi aynı dört ucu çağırıyor', () => {
    const yollar = [...IOS_SERVIS!.matchAll(/Endpoint\(path: "([^"]+)", method: \.(GET|POST)\)/g)].map(
      m => `${m[2]} ${m[1].replace(/\\\([^)]*\)/g, '{}')}`,
    );
    expect(kume(yollar)).toEqual(kume(Object.values(UCLAR).map(anahtar)));
  });

  iosta('iOS hata eşlemesindeki her kod istemcide de ayrılıyor', () => {
    const kodlar = [...IOS_SERVIS!.matchAll(/\((\d{3}), "([A-Z0-9_]+)"\)/g)].map(m => `${m[1]} ${m[2]}`);
    expect(kume(kodlar)).toEqual(
      kume(['409 INSUFFICIENT_GOLD', '409 INSUFFICIENT_H2O', '409 BUYBACK_CLOSED', '409 ACCOUNT_REQUIRED',
        '403 ACCOUNT_LINK_REQUIRED', '404 OPENING_NOT_FOUND']),
    );
  });

  iosta('iOS DTO alanları istemcinin okuduklarıyla aynı', () => {
    const struct = (ad: string) => {
      const i = IOS_SERVIS!.indexOf(`struct ${ad}:`);
      const govde = IOS_SERVIS!.slice(i, IOS_SERVIS!.indexOf('\n}', i));
      return [...govde.matchAll(/^\s{4}let (\w+):/gm)].map(m => m[1]);
    };
    expect(kume(struct('SKPaketDTO'))).toEqual(kume(ALANLAR.paket.okunan));
    expect(kume(struct('SKPaketOranDTO'))).toEqual(kume(ALANLAR.oran.okunan));
    expect(kume(struct('SKPaketAcilisiDTO'))).toEqual(kume(ALANLAR.acilis.okunan));
    expect(kume(struct('SKPaketBakiyeDTO'))).toEqual(kume(ALANLAR.bakiye.okunan));
  });
});
