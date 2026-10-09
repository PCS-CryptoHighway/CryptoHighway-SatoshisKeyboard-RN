#!/usr/bin/env node
/**
 * DEFTERLER YANIT AYNASI — RN'nin okuduğu her alan Server kaynağında var mı (A-17).
 *
 * Ölçü dürüstçe adlandırılır: bu bir ALAN ADI aynasıdır (kaynakta `\balan\b`),
 * tip denetimi değildir. Tip/biçim denetimi istemcide (`*TelMi` korumaları +
 * jest); bu nöbet Server bir alanı YENİDEN ADLANDIRIRSA ya da kaldırırsa
 * defterin sessizce "boş" görünmesini yakalar.
 *
 * Kaynak: `git -C <Server> show <ref>:<dosya>` (salt okunur; çalışma ağacına
 * bakılmaz). Varsayılan `../Server` · `origin/sk`.
 *
 * Kullanım: node src/sk/ekranlar/defterler/sozlesme/yanit-aynasi.mjs [--server <dizin>] [--ref <ref>]
 * Çıkış: 0 🟢 · 1 🔴 · 2 ⚪ (Server deposu yok — ölçülemedi).
 */
import kardesRef from '../../../../../tools/jest/kardesRef.js';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = dirname(fileURLToPath(import.meta.url));
const RN_KOK = resolve(BURASI, '..', '..', '..', '..', '..');
const args = process.argv.slice(2);
const arg = ad => {
  const i = args.indexOf(ad);
  return i >= 0 ? args[i + 1] : undefined;
};
// Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); bayraklar önce gelir.
const KARDES = kardesRef.kardesKaynak('Server');
const SERVER = resolve(arg('--server') ?? KARDES.kok);
const REF = arg('--ref') ?? KARDES.ref;
const spec = JSON.parse(readFileSync(resolve(BURASI, 'yanit-aynasi.json'), 'utf8'));
const tablo = JSON.parse(readFileSync(resolve(BURASI, '..', 'dil', 'en.json'), 'utf8'));

if (!existsSync(resolve(SERVER, '.git'))) {
  console.error(`⚪ ölçülemedi: ${SERVER} bir git deposu değil`);
  process.exit(2);
}
const goster = dosya => {
  try {
    return execFileSync('git', ['-C', SERVER, 'show', `${REF}:${dosya}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch {
    return null;
  }
};

const kirmizi = [];
let alanSayisi = 0;
for (const u of spec.uclar) {
  const metinler = u.dosyalar.map(d => [d, goster(d)]);
  for (const [d, m] of metinler) if (m === null) kirmizi.push(`${u.uc}: Server'da ${d} yok (${REF})`);
  const birlesik = metinler.map(([, m]) => m ?? '').join('\n');
  for (const a of u.alanlar) {
    alanSayisi++;
    const re = new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
    if (!re.test(birlesik)) kirmizi.push(`${u.uc}: alan "${a}" Server kaynağında yok (okuyan ${u.okuyan})`);
  }
}

// Merdiven: sunucunun her `sayim.<x>` kademesinin RN'de cümlesi var mı.
let kademeSayisi = 0;
if (spec.kademeler) {
  const k = spec.kademeler;
  const m = goster(k.dosya);
  if (m === null) kirmizi.push(`kademeler: Server'da ${k.dosya} yok`);
  else {
    const re = new RegExp(`kimlik:\\s*['"]${k.onek.replace('.', '\\.')}([a-zA-Z]+)['"]`, 'g');
    for (const [, x] of m.matchAll(re)) {
      kademeSayisi++;
      if (!(`${k.anahtarOneki}${x}` in tablo)) kirmizi.push(`kademe ${k.onek}${x}: RN tablosunda ${k.anahtarOneki}${x} yok`);
    }
    if (kademeSayisi === 0) kirmizi.push(`kademeler: ${k.dosya} içinde ${k.onek}* kimliği bulunamadı (ayrıştırılamadı)`);
  }
}

const sha = execFileSync('git', ['-C', SERVER, 'rev-parse', '--short', REF], { encoding: 'utf8' }).trim();
if (kirmizi.length) {
  for (const k of kirmizi) console.error(`🔴 ${k}`);
  process.exit(1);
}
console.log(`🟢 defterler yanıt aynası: ${spec.uclar.length} uç · ${alanSayisi} alan · ${kademeSayisi} kademe — Server ${REF} @ ${sha}`);
