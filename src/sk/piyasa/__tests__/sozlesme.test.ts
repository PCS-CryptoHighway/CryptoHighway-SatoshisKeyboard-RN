/**
 * Piyasa SÖZLEŞME testi (A-25) — RN ↔ Server ↔ iOS.
 *
 *  1. Yol: `servis.ts`in attığı her çağrı (paylaşılan REST tarayıcısıyla,
 *     `src/services/__contract__/istemci-yollari.js`) Server `sk` rota
 *     tablosunda VAR ve iOS `SKPiyasaServisi`nin uç kümesiyle AYNI.
 *  2. Yanıt: her çağrının tip argümanı (`apiClient.get<T>`) `tipler.ts`ten
 *     okunur ve Server servis fonksiyonunun dönüş tipiyle derin eşit
 *     (alan adları, null'lanabilirlik, enum değerleri).
 *  3. İstek: gövde nesnesinin alanları Server zod `body` anahtarlarıyla aynı.
 *  4. Dil: koddaki her `piyasaT('sk.m3.piyasa.*', varsayılan)` anahtarı EN ve
 *     TR tablosunda var ve varsayılan metin EN değeriyle aynı (iOS'la tek dil).
 * Kaynak dondurulmuş: `sozlesme/server.json` (üretici `sozlesme/uret.mjs`;
 * tazeliği nöbette `--dogrula` ile canlı Server/iOS'a karşı ölçülür).
 */
import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const { okuyucu, yolNormal, farklar, yaz } = require('../sozlesme/sekil.js');
const { istemciYollari } = require('../../../services/__contract__/istemci-yollari.js');
const server = require('../sozlesme/server.json');
const en: Record<string, string> = require('../dil/en.json');
const tr: Record<string, string> = require('../dil/tr.json');

const KLASOR = path.resolve(__dirname, '..');
const SRC = path.resolve(KLASOR, '../../');
const SERVIS = path.join(KLASOR, 'servis.ts');

type Cagri = { anahtar: string; tip: ts.TypeNode | undefined; govde: string[] | null; satir: number };

/** `servis.ts`teki `apiClient.<m><T>(yol, gövde?)` çağrıları. */
const cagrilar = (): Cagri[] => {
  const sf = ts.createSourceFile(SERVIS, fs.readFileSync(SERVIS, 'utf8'), ts.ScriptTarget.Latest, true);
  const out: Cagri[] = [];
  const gez = (n: ts.Node) => {
    if (
      ts.isCallExpression(n) &&
      ts.isPropertyAccessExpression(n.expression) &&
      n.expression.expression.getText(sf) === 'apiClient'
    ) {
      const yontem = n.expression.name.text.toUpperCase();
      const yolMetni = n.arguments[0].getText(sf).replace(/^[`'"]|[`'"]$/g, '');
      const ikinci = yontem === 'POST' ? n.arguments[1] : undefined;
      const govde = ikinci && ts.isObjectLiteralExpression(ikinci)
        ? ikinci.properties.map(p => (p.name ? p.name.getText(sf) : '?')).sort()
        : null;
      out.push({
        anahtar: `${yontem} ${yolNormal(yolMetni)}`,
        tip: n.typeArguments?.[0],
        govde,
        satir: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1,
      });
    }
    ts.forEachChild(n, gez);
  };
  gez(sf);
  return out;
};

const rnOkuyucu = okuyucu([{ ad: 'tipler.ts', metin: fs.readFileSync(path.join(KLASOR, 'tipler.ts'), 'utf8') }]);

describe('piyasa sözleşmesi: yollar', () => {
  const liste = cagrilar();
  const anahtarlar = liste.map(c => c.anahtar).sort();

  it('servis 18 uç çağırır, her biri bir kez (16 piyasa + 2 geçmiş, X41)', () => {
    expect(liste).toHaveLength(18);
    expect(new Set(anahtarlar).size).toBe(18);
  });

  it('paylaşılan REST tarayıcısı aynı 18 yolu görür (gizli çağrı yok)', () => {
    const tarayici = istemciYollari(SRC)
      .filter((c: { yer: string }) => c.yer.startsWith('src/sk/piyasa/'))
      .map((c: { key: string }) => c.key)
      .sort();
    expect(tarayici).toEqual(anahtarlar);
  });

  it('iOS SKPiyasaServisi ile AYNI uç kümesi', () => {
    expect(anahtarlar).toEqual([...server.iosUclari].sort());
  });

  it('her uç Server `sk` rota tablosunda var', () => {
    const yok = anahtarlar.filter(a => !(a in server.uclar));
    expect(yok).toEqual([]);
    expect(Object.keys(server.uclar).sort()).toEqual(anahtarlar);
  });
});

describe('piyasa sözleşmesi: yanıt şekli = Server dönüş tipi', () => {
  for (const c of cagrilar()) {
    it(`${c.anahtar} (servis.ts:${c.satir})`, () => {
      expect(c.tip).toBeDefined();
      const rn = rnOkuyucu.tip(c.tip);
      const sv = server.uclar[c.anahtar].yanit;
      const fark = farklar(rn, sv);
      if (fark.length) throw new Error(`RN ≠ Server\n  ${fark.join('\n  ')}\n  RN: ${yaz(rn)}\n  Server: ${yaz(sv)}`);
    });
  }

  it('çözülemeyen tip adı yok (iki tarafta da)', () => {
    const json = JSON.stringify(server.uclar);
    expect(json).not.toMatch(/"t":"ref"/);
    for (const c of cagrilar()) expect(JSON.stringify(rnOkuyucu.tip(c.tip))).not.toMatch(/"t":"ref"/);
  });
});

describe('piyasa sözleşmesi: istek gövdesi = zod body', () => {
  for (const c of cagrilar().filter(x => x.anahtar.startsWith('POST'))) {
    it(c.anahtar, () => {
      expect(c.govde).toEqual(server.uclar[c.anahtar].istek);
    });
  }
});

describe('piyasa dili (iOS Localizable.strings → dil/*.json)', () => {
  const kodlar = fs
    .readdirSync(KLASOR)
    .filter(f => /\.(ts|tsx)$/.test(f))
    .map(f => fs.readFileSync(path.join(KLASOR, f), 'utf8'))
    .join('\n');
  const kullanim = [...kodlar.matchAll(/piyasaT\(\s*'(sk\.m3\.piyasa\.[^']+)',\s*'((?:[^'\\]|\\.)*)'\)/g)].map(m => ({
    anahtar: m[1],
    varsayilan: m[2].replace(/\\'/g, "'"),
  }));
  // Karta verilen anahtar (`dilAnahtari="sk.m3.piyasa.…"` + `baslik="…"`/`metin="…"`).
  const kart = [...kodlar.matchAll(/(?:baslik|metin)="([^"]+)"\s+dilAnahtari="(sk\.m3\.piyasa\.[^"]+)"/g)].map(m => ({
    anahtar: m[2],
    varsayilan: m[1],
  }));

  it('EN ve TR aynı anahtarlar, boş değer yok', () => {
    expect(Object.keys(tr).sort()).toEqual(Object.keys(en).sort());
    expect(Object.values(tr).filter(v => !v.trim())).toEqual([]);
    expect(Object.keys(en).length).toBeGreaterThan(100);
  });

  it('koddaki her anahtar tabloda, varsayılan = EN değeri', () => {
    const hepsi = [...kullanim, ...kart];
    expect(hepsi.length).toBeGreaterThan(100);
    const eksik = hepsi.filter(k => !(k.anahtar in en)).map(k => k.anahtar);
    expect(eksik).toEqual([]);
    const farkli = hepsi.filter(k => en[k.anahtar] !== k.varsayilan).map(k => `${k.anahtar}: "${k.varsayilan}" ≠ "${en[k.anahtar]}"`);
    expect(farkli).toEqual([]);
  });
});
