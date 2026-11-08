#!/usr/bin/env node
/**
 * Train sayımları — Server'dan üretilir (RN X66). Elle yazım yok: `sunucu.ts` bu betiğin çıktısı.
 *
 * Kaynak (`git show`, kök + ref `tools/jest/kardesRef.js`):
 *   · `src/features/sk-train/kalip.arayuz.ts` › TRAIN_KALIPLARI
 *   · `src/features/sk-train/train.schema.ts` › DERS_TURLERI · OYUNCU_DERS_DURUMLARI
 *   · `prisma/schema.prisma` › enum SkTrainTurDurum · SkTrainSeferDurum
 * Alan şekli (`tipler.ts`) burada değil: Server'da kalıba özgü alanlar `z.record(z.unknown())`,
 * istemci yalnız kabuğun dayandığı alanları sınar.
 *
 * Kullanım: node src/sk/ekranlar/train/sozlesme/uret.mjs [--dogrula]
 *   --dogrula: yazmaz; fark 1 🔴 · Server okunamazsa 2 ⚪ · eş 0 🟢.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const BURASI = dirname(fileURLToPath(import.meta.url));
const { kardesKaynak } = createRequire(import.meta.url)('../../../../../tools/jest/kardesRef.js');
const SERVER = kardesKaynak('Server');
const CIKTI = resolve(BURASI, 'sunucu.ts');
const DOGRULA = process.argv.includes('--dogrula');

const oku = yol => {
  try {
    return execFileSync('git', ['-C', SERVER.kok, 'show', `${SERVER.ref}:${yol}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  } catch {
    console.error(`⚪ Server okunamadı: ${SERVER.kok} @ ${SERVER.ref} ${yol}`);
    process.exit(2);
  }
};

const dizi = (kaynak, ad) => {
  const m = kaynak.match(new RegExp(`export const ${ad} = \\[([^\\]]*)\\] as const`));
  const d = m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]) : [];
  if (d.length === 0) { console.error(`🔴 ${ad} ayrıştırılamadı`); process.exit(1); }
  return d;
};

const sayim = (kaynak, ad) => {
  const m = kaynak.match(new RegExp(`^enum ${ad} \\{\\n([\\s\\S]*?)^\\}`, 'm'));
  const d = m ? [...m[1].matchAll(/^\s+([A-Z_]+)\s*$/gm)].map(x => x[1]) : [];
  if (d.length === 0) { console.error(`🔴 ${ad} ayrıştırılamadı`); process.exit(1); }
  return d;
};

const arayuz = oku('src/features/sk-train/kalip.arayuz.ts');
const sema = oku('src/features/sk-train/train.schema.ts');
const prisma = oku('prisma/schema.prisma');

const satir = (ad, d) => `export const ${ad} = [\n${d.map(x => `  '${x}',`).join('\n')}\n] as const;\n`;
const metin = `/**
 * ÜRETİLDİ — elle düzenlenmez: \`node src/sk/ekranlar/train/sozlesme/uret.mjs\` (RN X66).
 * Kaynak: Server \`kalip.arayuz.ts\` · \`train.schema.ts\` · \`schema.prisma\`. Sıra Server'ınki.
 */
${satir('TRAIN_KALIPLARI', dizi(arayuz, 'TRAIN_KALIPLARI'))}
${satir('DERS_TURLERI', dizi(sema, 'DERS_TURLERI'))}
${satir('OYUNCU_DERS_DURUMLARI', dizi(sema, 'OYUNCU_DERS_DURUMLARI'))}
${satir('TUR_DURUMLARI', sayim(prisma, 'SkTrainTurDurum'))}
${satir('SEFER_DURUMLARI', sayim(prisma, 'SkTrainSeferDurum'))}`;

if (DOGRULA) {
  let mevcut = '';
  try { mevcut = readFileSync(CIKTI, 'utf8'); } catch { /* yok = fark */ }
  if (mevcut !== metin) { console.error('🔴 train/sozlesme/sunucu.ts Server ile uyuşmuyor — üreticiyi koş ve farkı oku'); process.exit(1); }
  console.log(`🟢 Train sayımları Server ile birebir (${SERVER.ref})`);
} else {
  writeFileSync(CIKTI, metin);
  console.log(`yazıldı: ${CIKTI}`);
}
