/// <reference types="node" />
/**
 * NÖBET · cdn_yok — uygulama kodu ve paketlenen varlıklar dış CDN'e ya da
 * Binance'e doğrudan gitmez (A-2; ANDROID-MIMARI-NOTU §3.3, §5 B2).
 * Fiyat yalnız Server'dan; grafik kütüphanesi ve coin ikonları yereldir.
 * Hedef: 0 isabet.
 */
import * as fs from 'fs';
import * as path from 'path';

const kok = path.resolve(__dirname, '../../../..');
const TARANAN = ['src', 'App.tsx', 'index.js', 'android/app/src/main/assets'];
const UZANTI = /\.(tsx?|jsx?|html|css|json)$/;

const YASAK: [string, RegExp][] = [
  ['unpkg', /unpkg\.com/i],
  ['jsdelivr', /jsdelivr\.(net|com)/i],
  ['cdnjs', /cdnjs\.cloudflare\.com/i],
  ['esm.sh / skypack', /\b(esm\.sh|cdn\.skypack\.dev)\b/i],
  ['google fonts', /fonts\.(googleapis|gstatic)\.com/i],
  ['binance', /binance\.(com|vision|us)/i],
  ['uzak <script src>', /<script[^>]+src=["']https?:/i],
  ['uzak @import', /@import\s+url\(\s*["']?https?:/i],
];

const gez = (p: string, out: string[]) => {
  if (!fs.existsSync(p)) return;
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    if (/node_modules|__tests__/.test(p)) return;
    fs.readdirSync(p).forEach(a => gez(path.join(p, a), out));
  } else if (UZANTI.test(p)) {
    out.push(p);
  }
};

describe('cdn_yok', () => {
  const dosyalar: string[] = [];
  TARANAN.forEach(t => gez(path.join(kok, t), dosyalar));

  it('taranacak dosya var (boş tarama yeşil sayılmaz)', () => {
    expect(dosyalar.length).toBeGreaterThan(100);
  });

  it('0 isabet', () => {
    const isabet: string[] = [];
    for (const f of dosyalar) {
      const satirlar = fs.readFileSync(f, 'utf8').split('\n');
      satirlar.forEach((s, i) => {
        for (const [ad, re] of YASAK) {
          if (re.test(s)) isabet.push(`${path.relative(kok, f)}:${i + 1} [${ad}]`);
        }
      });
    }
    console.log(`cdn_yok: ${dosyalar.length} dosya tarandı, ${isabet.length} isabet`);
    expect(isabet).toEqual([]);
  });
});
