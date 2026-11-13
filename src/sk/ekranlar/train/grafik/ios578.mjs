#!/usr/bin/env node
/**
 * X152 — RN Train grafiğinin `gecmisBirlestir` ve `sonGorulen` kuralı iOS 578'e ÇİVİLİ (SK_IOS_REF).
 *
 *  A. iOS nöbetinin elle beklenen tabloları (`tools/numbers/sk_train_grafik_578_guard.py`: BIRLESTIR ·
 *     BIRLESTIR_BEKLENEN · GORULEN · GORULEN_BEKLENEN; iOS'ta Swift probe'u aynı tabloyu `SKTrainGrafigi`ne koşar)
 *     RN'nin `sunum.ts` işlevlerine koşulur — RN sonucu iOS beklenenine birebir eşit olmalı.
 *  B. iOS `SKTrainGrafigi.swift` gövdelerinde kuralın kendisi (birleşik mumun alanları · son mumun dışlanması ·
 *     yeni olanın seçimi) aranır: iOS kuralı değişirse RN nöbeti kırmızı yanar, RN eşi elle güncellenir.
 *
 * Çıkış (tools/nobet/ortak.py ile aynı): 0 🟢 · 1 🔴 · 2 ⚪ (yalnız iOS deposu YOKSA).
 * iOS deposu var ama ref'te tablo/kaynak yoksa (ör. 578 öncesi 25d54998) bu ⚪ DEĞİL, açık 🔴'dir.
 *
 * Kullanım: node src/sk/ekranlar/train/grafik/ios578.mjs [--ios-repo <yol>] [--ref <ref>] [--ios-dosya <klasör>]
 *   --ios-dosya: iOS dosyaları git yerine bu klasörden okunur (yalnız mutasyon sınavı).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import kardesRef from '../../../../../tools/jest/kardesRef.js';

const BURA = dirname(fileURLToPath(import.meta.url));
const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(ad);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : varsayilan;
};
const KARDES = kardesRef.kardesKaynak('IOS');
const IOS = resolve(arg('--ios-repo', KARDES.kok));
const REF = arg('--ref', KARDES.ref);
const DOSYA = arg('--ios-dosya', null);
const TABLO = 'tools/numbers/sk_train_grafik_578_guard.py';
const SWIFT = 'CryptoHighway/SK/Train/SKTrainGrafigi.swift';
const ETIKET = DOSYA ? `iOS dosyaları ${DOSYA}` : `iOS ${REF}`;

if (!DOSYA && spawnSync('git', ['-C', IOS, 'rev-parse', '--git-dir']).status !== 0) {
  console.log(`⚪ train_grafik_578: iOS deposu yok (${IOS}) — çivi ölçülemedi`);
  process.exit(2);
}

const hatalar = [];
const oku = yol => {
  if (DOSYA) {
    const p = join(DOSYA, yol);
    return existsSync(p) ? readFileSync(p, 'utf8') : null;
  }
  const r = spawnSync('git', ['-C', IOS, 'show', `${REF}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};

const { gecmisBirlestir, sonGorulen } = await import(join(BURA, 'sunum.ts'));

// ── A · iOS tabloları RN işlevlerine ───────────────────────────────────────
const tablo = oku(TABLO);
if (tablo === null) {
  hatalar.push(`${TABLO} ${ETIKET}'te yok — 578 öncesi iOS: çivi kurulamaz (kırmızı, ölçülemedi değil)`);
} else {
  const i = tablo.indexOf('A0 = ');
  const j = tablo.indexOf('\ndef yorumsuz', i);
  if (i < 0 || j < 0) {
    hatalar.push(`${TABLO}: tablo sınırı yok (A0 = … def yorumsuz)`);
  } else {
    const py =
      'from __future__ import annotations\n' +
      tablo.slice(i, j) +
      '\nimport json\nprint(json.dumps({"b": BIRLESTIR, "bb": BIRLESTIR_BEKLENEN, "g": GORULEN, "gb": GORULEN_BEKLENEN}))';
    const r = spawnSync('python3', ['-I', '-c', py], { encoding: 'utf8' });
    if (r.status !== 0) {
      hatalar.push(`${TABLO}: python koşmadı — ${r.stderr.trim().slice(-200)}`);
    } else {
      const t = JSON.parse(r.stdout);
      const mum = d => ({ acilis: d[0], open: d[1], high: d[2], low: d[3], close: d[4], hacim: d[5], kapanis: d[6] });
      const dizi = m => [m.acilis, m.open, m.high, m.low, m.close, m.hacim, m.kapanis];
      if (t.b.length === 0 || t.b.length !== t.bb.length) hatalar.push(`BIRLESTIR: ${t.b.length} vaka · ${t.bb.length} beklenen`);
      if (t.g.length === 0 || t.g.length !== t.gb.length) hatalar.push(`GORULEN: ${t.g.length} vaka · ${t.gb.length} beklenen`);
      t.b.forEach((v, k) => {
        const cikan = gecmisBirlestir(v.yerel.map(mum), v.yeni.map(mum), v.n).map(dizi);
        if (JSON.stringify(cikan) !== JSON.stringify(t.bb[k]))
          hatalar.push(`BIRLESTIR vaka ${k}: RN ${JSON.stringify(cikan)} · iOS ${JSON.stringify(t.bb[k])}`);
      });
      t.g.forEach((v, k) => {
        const tik = v.tik ? { fiyat: v.tik[0], zaman: v.tik[1] * 1000 } : null;
        const n = sonGorulen(tik, v.mumlar.map(mum), v.simdi * 1000);
        const cikan = n ? [n.fiyat, n.zaman] : null;
        const bek = t.gb[k] ? [t.gb[k][0], t.gb[k][1] * 1000] : null;
        if (JSON.stringify(cikan) !== JSON.stringify(bek))
          hatalar.push(`GORULEN vaka ${k}: RN ${JSON.stringify(cikan)} · iOS ${JSON.stringify(bek)}`);
      });
      if (!hatalar.length) console.log(`  BIRLESTIR ${t.b.length}/${t.b.length} · GORULEN ${t.g.length}/${t.g.length} RN = iOS`);
    }
  }
}

// ── B · iOS kaynağında kuralın kendisi ──────────────────────────────────────
const swift = oku(SWIFT);
const govde = (t, imza) => {
  const i = t.indexOf(imza);
  if (i < 0) return null;
  let d = 0;
  for (let k = t.indexOf('{', i); k < t.length; k++) {
    if (t[k] === '{') d++;
    else if (t[k] === '}' && --d === 0) return t.slice(i, k + 1).replace(/\/\/[^\n]*/g, '').replace(/\s+/g, '');
  }
  return null;
};
const KURAL = [
  ['static func gecmisBirlestir(', [
    ['ek = yanıtın son açılışından yeni yerel mumlar', 'yerel.filter{$0.acilis>sonYeni.acilis}'],
    ['ek yoksa yanıt aynen', 'guard!ek.isEmptyelse{returnyeni}'],
    ['birleşen mum: aynı açılışlı yerel mum', 'yerel.last(where:{$0.acilis==sonYeni.acilis})'],
    ['open yanıtın', 'open:sonYeni.open'],
    ['high en büyük', 'high:max(sonYeni.high,y.high)'],
    ['low en küçük', 'low:min(sonYeni.low,y.low)'],
    ['close YERELİN', 'close:y.close'],
    ['hacim en büyük', 'hacim:max(sonYeni.hacim,y.hacim)'],
    ['kapanış anı yanıtın', 'kapanis:sonYeni.kapanis'],
    ['pencere n', 'birlesik.suffix(n)'],
  ]],
  ['static func sonGorulen(', [
    ['yanıtın son mumu dışarıda, kapanmış mum', 'mumlar.dropLast().last(where:{$0.kapanis<=simdi})'],
    ['kaynak close + kapanış anı', 'Gozlem(fiyat:$0.close,an:$0.kapanis)'],
    ['yeni olan, eşitte tik', 'tik.an>=mum.an?tik:mum'],
  ]],
];
if (swift === null) {
  hatalar.push(`${SWIFT} ${ETIKET}'te yok`);
} else {
  for (const [imza, parcalar] of KURAL) {
    const g = govde(swift, imza);
    if (g === null) {
      hatalar.push(`iOS ${imza.trim()} gövdesi yok — kural değişti ya da taşındı`);
      continue;
    }
    for (const [ad, parca] of parcalar) if (!g.includes(parca)) hatalar.push(`iOS ${imza.trim()} «${ad}» yok: ${parca}`);
  }
}

if (hatalar.length) {
  console.log(`🔴 train_grafik_578 (${ETIKET}): RN Train grafik kuralı iOS 578'den ayrıştı ya da çivi kurulamadı`);
  for (const h of hatalar) console.log(`   · ${h}`);
  process.exit(1);
}
console.log(`🟢 train_grafik_578 (${ETIKET}): gecmisBirlestir + sonGorulen RN = iOS (tablo + kaynak)`);
process.exit(0);
