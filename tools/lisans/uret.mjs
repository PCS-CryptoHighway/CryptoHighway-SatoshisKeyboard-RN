#!/usr/bin/env node
/**
 * Açık kaynak lisansları üreteci (X151) — Android uygulamasının DAĞITTIĞI üçüncü taraf yazılım.
 *
 *   node tools/lisans/uret.mjs             üret: lisanslar.html + kayit.json yazılır
 *   node tools/lisans/uret.mjs --dogrula   nöbet: liste bayat mı (yazmaz; 0 🟢 · 1 🔴 · 2 ⚪)
 *   seçenekler (üret): --map <sourcemap>  hazır release sourcemap'i · --pom <tsv>  hazır POM çıktısı
 *
 * Kaynaklar (elle liste YOK):
 *   1. JS: release paketinin (`react-native bundle --dev false`) sourcemap'indeki node_modules paketleri.
 *   2. Yerel modüller: `react-native config` autolink'inde android platformu olan paketler.
 *   3. Maven: :app releaseRuntimeClasspath (Gradle init betiği `pom.gradle`, POM + üst POM lisansları);
 *      Google AAR'larının kendi `third_party_licenses` bildirimleri.
 *   4. `sabit/sabit.json`: npm/Maven dışından giren bileşenler + paketinde metin gelmeyenlerin upstream metni.
 * Nöbet (`--dogrula`) Gradle/Metro koşmaz: girdilerin izini (yarn.lock'un üretim kapanışı, Gradle
 * dosyaları, yamalar, sabit metinler, bu betik) kayıtla karşılaştırır; HTML'in baytını ve kurulu
 * paketlerin sürüm + lisans metnini denetler. Yeni bağımlılık → iz değişir → 🔴 «üreteci koş».
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const KOK = path.resolve(BURASI, '../..');
const HTML_YOLU = 'android/app/src/main/assets/lisanslar/lisanslar.html';
const KAYIT_YOLU = 'tools/lisans/kayit.json';
const SABIT_KOK = path.join(BURASI, 'sabit');
const GRADLE_DOSYALARI = ['android/build.gradle', 'android/app/build.gradle', 'android/settings.gradle', 'android/gradle.properties'];
const GRADLE_ONBELLEK = path.join(os.homedir(), '.gradle/caches/modules-2/files-2.1');

const sha = (b) => createHash('sha256').update(b).digest('hex');
const oku = (p) => fs.readFileSync(path.resolve(KOK, p));
const okuMetin = (p) => fs.readFileSync(path.resolve(KOK, p), 'utf8');
const sabit = () => JSON.parse(fs.readFileSync(path.join(SABIT_KOK, 'sabit.json'), 'utf8'));
const argDeger = (ad) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : null; };

// ─── Girdi izi ──────────────────────────────────────────────────────────────

/** yarn.lock (v1) içinden package.json `dependencies`in üretim kapanışı: sıralı «ad@sürüm». */
export function yarnKapanisi(kilit, bagimliliklar) {
  const harita = new Map();
  for (const blok of kilit.split(/\n(?=\S)/)) {
    if (!blok.trim() || blok.startsWith('#')) continue;
    const satirlar = blok.split('\n');
    const basliklar = satirlar[0].replace(/:\s*$/, '').split(/,\s*/).map((s) => s.replace(/^"|"$/g, ''));
    let surum = null; let bolum = false; const alt = {};
    for (const s of satirlar.slice(1)) {
      let m;
      if ((m = s.match(/^ {2}version "?([^"\s]+)"?/))) surum = m[1];
      else if (/^ {2}(dependencies|optionalDependencies):/.test(s)) bolum = true;
      else if (/^ {2}\S/.test(s)) bolum = false;
      else if (bolum && (m = s.match(/^ {4}"?([^"\s]+)"? "?([^"]+?)"?\s*$/))) alt[m[1]] = m[2];
    }
    for (const b of basliklar) harita.set(b, { surum, alt });
  }
  const gorulen = new Set(); const cikti = new Set();
  const gez = (ad, aralik) => {
    const anahtar = `${ad}@${aralik}`;
    if (gorulen.has(anahtar)) return;
    gorulen.add(anahtar);
    const g = harita.get(anahtar);
    if (!g) { cikti.add(`${anahtar} (kilitte yok)`); return; }
    cikti.add(`${ad}@${g.surum}`);
    for (const [a, r] of Object.entries(g.alt)) gez(a, r);
  };
  for (const [a, r] of Object.entries(bagimliliklar)) gez(a, r);
  return [...cikti].sort();
}

function dizinIzi(kok, suz = () => true) {
  if (!fs.existsSync(kok)) return sha('');
  const dosyalar = [];
  const yuru = (d) => {
    for (const ad of fs.readdirSync(d).sort()) {
      const p = path.join(d, ad);
      if (fs.statSync(p).isDirectory()) yuru(p);
      else if (suz(p)) dosyalar.push(p);
    }
  };
  yuru(kok);
  return sha(dosyalar.map((p) => `${path.relative(KOK, p)}\0${sha(fs.readFileSync(p))}`).join('\n'));
}

export function girdiIzi() {
  const pkg = JSON.parse(okuMetin('package.json'));
  const kapanis = yarnKapanisi(okuMetin('yarn.lock'), pkg.dependencies || {});
  return {
    yarn: sha(kapanis.join('\n')),
    yarnPaketSayisi: kapanis.length,
    gradle: sha(GRADLE_DOSYALARI.map((p) => `${p}\0${fs.existsSync(path.resolve(KOK, p)) ? sha(oku(p)) : '-'}`).join('\n')),
    yamalar: dizinIzi(path.resolve(KOK, 'patches')),
    sabit: dizinIzi(SABIT_KOK),
    uretec: sha(Buffer.concat([oku('tools/lisans/uret.mjs'), oku('tools/lisans/pom.gradle')])),
  };
}

// ─── Bileşen toplama ────────────────────────────────────────────────────────

const LISANS_DOSYASI = /^(licen[cs]e|copying)([.\-_].*)?$/i;
const BILDIRIM_DOSYASI = /^notice([.\-_].*)?$/i;

function paketDizinleriSourcemap(harita) {
  const dizinler = new Set();
  for (const kaynak of JSON.parse(fs.readFileSync(harita, 'utf8')).sources) {
    const i = kaynak.lastIndexOf('node_modules/');
    if (i < 0) continue;
    const parca = kaynak.slice(i + 13).split('/');
    const ad = parca[0].startsWith('@') ? `${parca[0]}/${parca[1]}` : parca[0];
    dizinler.add(path.resolve(KOK, kaynak.slice(0, i + 13) + ad));
  }
  return dizinler;
}

function autolinkDizinleri() {
  const cikti = execFileSync('npx', ['react-native', 'config'], { cwd: KOK, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const j = JSON.parse(cikti.slice(cikti.indexOf('{')));
  return Object.values(j.dependencies).filter((d) => d.platforms && d.platforms.android).map((d) => d.root);
}

function lisansAdi(pj) {
  let l = pj.license ?? (Array.isArray(pj.licenses) ? pj.licenses.map((x) => x.type || x).join(' OR ') : null);
  if (l && typeof l === 'object') l = l.type;
  return l || null;
}

/** Bir npm paket dizininin lisans dosyaları (adla sıralı) — yoksa boş. */
export function paketMetinleri(dizin) {
  const adlar = fs.readdirSync(dizin).sort();
  const al = (re) => adlar.filter((a) => re.test(a) && fs.statSync(path.join(dizin, a)).isFile())
    .map((a) => ({ dosya: path.join(dizin, a), metin: fs.readFileSync(path.join(dizin, a), 'utf8') }));
  return [...al(LISANS_DOSYASI), ...al(BILDIRIM_DOSYASI)];
}

function sabitMetin(ref) {
  if (ref.startsWith('paket:')) return fs.readFileSync(path.resolve(KOK, 'node_modules', ref.slice(6), 'LICENSE'), 'utf8');
  return fs.readFileSync(path.join(SABIT_KOK, ref), 'utf8');
}

function npmBilesenleri(dizinler, s) {
  const cikti = [];
  for (const dizin of [...dizinler].sort()) {
    const pj = JSON.parse(fs.readFileSync(path.join(dizin, 'package.json'), 'utf8'));
    const ek = s.npm[pj.name] || {};
    let metinler = paketMetinleri(dizin).map((m) => m.metin);
    let kaynak = 'paket';
    if (!metinler.length && ek.metin) { metinler = [sabitMetin(ek.metin)]; kaynak = ek.kaynak; }
    cikti.push({
      tur: 'npm', ad: pj.name, surum: pj.version, lisans: ek.lisans || lisansAdi(pj),
      metinler, kaynak, dizin: path.relative(KOK, dizin),
      metinSha: sha(paketMetinleri(dizin).map((m) => m.metin).join('\0')),
    });
  }
  // Aynı ad iki sürümle (iç içe node_modules) gelebilir: ikisi de dağıtılır, ikisi de yazılır.
  return cikti;
}

function lisansEsle(ad, s) {
  const k = ad.toLowerCase();
  for (const e of s.lisansAdlari) if (new RegExp(e.desen).test(k)) return e;
  return null;
}

function aarBildirimleri(g, a, v) {
  const desen = path.join(GRADLE_ONBELLEK, g, a, v);
  if (!fs.existsSync(desen)) return [];
  const cikti = [];
  for (const h of fs.readdirSync(desen)) {
    const aar = path.join(desen, h, `${a}-${v}.aar`);
    if (!fs.existsSync(aar)) continue;
    let liste;
    try { liste = execFileSync('unzip', ['-Z1', aar], { encoding: 'utf8' }).split('\n'); } catch { continue; }
    if (!liste.includes('third_party_licenses.json') || !liste.includes('third_party_licenses.txt')) continue;
    const dizin = JSON.parse(execFileSync('unzip', ['-p', aar, 'third_party_licenses.json'], { encoding: 'utf8' }));
    const metin = execFileSync('unzip', ['-p', aar, 'third_party_licenses.txt'], { maxBuffer: 64 << 20 });
    for (const [ad, { start, length }] of Object.entries(dizin)) {
      cikti.push({ ad, metin: metin.subarray(start, start + length).toString('utf8') });
    }
  }
  return cikti;
}

function mavenBilesenleri(pomTsv, s) {
  const satirlar = new Map();
  for (const satir of fs.readFileSync(pomTsv, 'utf8').split('\n')) {
    if (!satir.trim()) continue;
    const [koord, ad, url] = satir.split('\t');
    if (!satirlar.has(koord)) satirlar.set(koord, []);
    if (ad) satirlar.get(koord).push({ ad, url });
  }
  const bilesenler = []; const bildirimler = new Map(); const hatalar = [];
  for (const koord of [...satirlar.keys()].sort()) {
    const [g, a, v] = koord.split(':');
    const lisanslar = satirlar.get(koord);
    if (!lisanslar.length) { hatalar.push(`${koord}: POM'da lisans yok`); continue; }
    const kural = s.maven.find((k) => koord.startsWith(k.desen));
    const eslesen = lisanslar.map((l) => ({ ...l, e: lisansEsle(l.ad, s) }));
    const sartlar = eslesen.filter((l) => l.e && l.e.sartlar);
    const spdx = [...new Set(eslesen.filter((l) => l.e && l.e.spdx).map((l) => l.e.spdx))];
    const bilinmeyen = eslesen.filter((l) => !l.e).map((l) => l.ad);
    if (bilinmeyen.length) hatalar.push(`${koord}: eşlenmeyen lisans adı ${JSON.stringify(bilinmeyen)} (sabit.json › lisansAdlari)`);
    const b = { tur: 'maven', ad: `${g}:${a}`, surum: v, lisans: [...spdx, ...sartlar.map((l) => l.ad)].join(' / '), metinler: [], ortak: [], sartlar: sartlar.map((l) => l.url), kaynak: kural ? kural.kaynak : 'POM' };
    if (kural) b.metinler.push(sabitMetin(kural.metin));
    else if (spdx.length && spdx.every((x) => s.standartMetin[x])) b.ortak.push(...spdx);
    else if (!sartlar.length || spdx.length) hatalar.push(`${koord}: ${b.lisans || '?'} için metin yok (sabit.json › maven)`);
    bilesenler.push(b);
    for (const n of aarBildirimleri(g, a, v)) {
      const anahtar = `${n.ad}\0${sha(n.metin)}`;
      if (!bildirimler.has(anahtar)) bildirimler.set(anahtar, { tur: 'bildirim', ad: n.ad, surum: '', lisans: '', metinler: [n.metin], kaynakAar: new Set() });
      bildirimler.get(anahtar).kaynakAar.add(`${g}:${a}`);
    }
  }
  const bildirim = [...bildirimler.values()].map((b) => ({ ...b, kaynak: [...b.kaynakAar].sort().join(', '), kaynakAar: undefined }));
  return { bilesenler, bildirim, hatalar };
}

function gomuluBilesenler(s) {
  return s.gomulu.map((g) => ({
    tur: 'gomulu', ad: g.ad, surum: g.surum, lisans: g.lisans, kaynak: g.kaynak, nerede: g.nerede,
    metinler: [...(g.telif ? [g.telif] : []), ...g.metin.map(sabitMetin)],
  }));
}

// ─── HTML ───────────────────────────────────────────────────────────────────

const kacis = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const bosluksuz = (t) => t.replace(/\s+/g, ' ').trim();
const TUR_ETIKETI = { gomulu: 'bundled', npm: 'npm', maven: 'Maven', bildirim: 'notice' };

const APACHE_BAS = /^[^\S\n]*Apache License[^\S\n]*\n?\s*Version 2\.0, January 2004/gm;
const APACHE_SON = 'END OF TERMS AND CONDITIONS';
const APACHE_EK = /^\s*APPENDIX: How to apply the Apache License to your work\.[\s\S]*?limitations under the License\.[^\S\n]*\n?/;

/**
 * Bir lisans metnini parçalar: Apache 2.0'ın standart gövdesi (başlıktan «END OF TERMS AND
 * CONDITIONS»a, ardından gelen standart APPENDIX şablonuyla) ortak metne bağlantı olur; gövde
 * dışındaki her bayt (NOTICE, telif, başka lisanslar) ve APPENDIX'te DOLDURULMUŞ telif satırı
 * yerinde kalır. Döner: [{ metin } | { ortak: 'Apache-2.0' }].
 */
export function parcala(t) {
  const cikti = []; let i = 0;
  APACHE_BAS.lastIndex = 0;
  let m;
  while ((m = APACHE_BAS.exec(t))) {
    const son = t.indexOf(APACHE_SON, m.index);
    if (son < 0) break;
    let bitis = son + APACHE_SON.length;
    const ek = t.slice(bitis).match(APACHE_EK);
    let dolu = [];
    if (ek) {
      // Yalnız «Copyright» ile BAŞLAYAN doldurulmuş satır: şablonun kendi cümlesi («…as the copyright notice…») sızmaz.
      dolu = ek[0].split('\n').filter((s) => /^\s*copyright\b/i.test(s) && !/[[{]yyyy[\]}]/i.test(s)).map((s) => s.trim());
      bitis += ek[0].length;
    }
    if (m.index > i) cikti.push({ metin: t.slice(i, m.index) });
    cikti.push({ ortak: 'Apache-2.0' });
    if (dolu.length) cikti.push({ metin: `${dolu.join('\n')}\n` });
    i = bitis; APACHE_BAS.lastIndex = bitis;
  }
  if (i < t.length) cikti.push({ metin: t.slice(i) });
  return cikti.filter((p) => p.ortak || p.metin.trim());
}

/**
 * Okuma için paragraf akışı (X177): lisans metni blok dizisine döner; sözcük, noktalama ve sıra aynen kalır —
 * yalnız sabit satır sonları (72–80 sütun) gider, telefonda taraklı satır kalmaz.
 *   { t: 'p', g, i, x }  düz paragraf akar: g devam satırlarının girintisi, i ilk satırın ondan farkı (boşluk).
 *   { t: 'm', g, m, x }  madde (`2.` · `(a)` · `ii)` · `-` · `*`): işaret + gövde, gövde asılı girintiyle akar;
 *                        iç içe madde kendi girintisinde (g) ayrı blok.
 *   { t: 'v', x, c? }    aynen: tablo (iç sütun boşluğu), devamı karışık girintili ya da bütün satırları kısa
 *                        (başlık, adres) olan madde imsiz paragraf — satırları yeniden kırılmaz, gerekirse blok
 *                        kendi içinde yana kayar; ortak girintisi sökülür. `c` çizgi satırı, taşanı kırpılır.
 * Girintiler metnin en sığ akan bloğuna göre görelidir. CRLF → LF; sekme 8 sütuna açılır.
 */
const MADDE = /^([-*•+]|\d+(?:\.\d+)*[.)]|\d+(?:\.\d+)+|\(\d+\)|\(?[a-z]{1,4}\)|[IVX]+\.)\s+(?=\S)/;
const CUMLE_SONU = /[.:;!?"')\]]\s*$/;
const CIZGI = /^\s*[-=_*~#]{3,}/;
const BOSLUK = /\S( {3,}|\t+)(?=\S)/g;
/** Tablo: bir satırda iki sütun boşluğu ya da iki satırda aynı sütunda biten boşluk (madde işaretinden sonraki sekme sayılmaz). */
function tabloMu(s) {
  const bitisler = new Map();
  for (const y of s) {
    const m = y.trimStart().match(MADDE);
    const govde = sutun(y).slice(m ? girintisi(y) + m[0].length : 0);
    const kayma = sutun(y).length - govde.length;
    const bosluklar = [...govde.matchAll(BOSLUK)];
    if (bosluklar.length >= 2) return true;
    for (const b of bosluklar) {
      const sutunu = kayma + b.index + b[0].length;
      if (bitisler.has(sutunu)) return true;
      bitisler.set(sutunu, true);
    }
  }
  return false;
}
const BOLUM_SONU = /([.:;,!?)]|\b(?:and|or))\s*$/i;
const KISA = 50;
const sutun = (x) => { let o = ''; for (const c of x) o += c === '\t' ? ' '.repeat(8 - (o.length % 8)) : c; return o; };
const girintisi = (x) => sutun(x).match(/^ */)[0].length;
/** Aynen blok: satırlar yeniden kırılmaz; ortak girinti sökülür (ortalanmış başlık telefona sığar), hizalar kalır. */
const aynen = (satirlar) => {
  const s = satirlar.map(sutun); const g = Math.min(...s.map((y) => y.match(/^ */)[0].length));
  return { t: 'v', x: s.map((y) => y.slice(g)).join('\n') };
};

function duzBlok(satirlar) {
  const g0 = girintisi(satirlar[0]);
  const x = satirlar.map((y) => y.trim()).join(' ');
  if (satirlar.length === 1) return { t: 'p', g: g0, i: 0, x };
  const devam = new Set(satirlar.slice(1).map(girintisi));
  if (devam.size !== 1 || satirlar.every((y) => sutun(y).length <= KISA)) return aynen(satirlar);
  const [g] = [...devam];
  return { t: 'p', g, i: g0 - g, x };
}

function paragrafBloklari(s) {
  if (!s.length) return [];
  if (tabloMu(s)) return [aynen(s)];
  const gruplar = [];
  s.forEach((y, k) => {
    const m = y.trimStart().match(MADDE);
    const son = gruplar[gruplar.length - 1];
    if (m && (k === 0 || BOLUM_SONU.test(s[k - 1]) || (son && son.m && girintisi(y) <= son.g))) {
      gruplar.push({ g: girintisi(y), m: m[1], satirlar: [y.trimStart().slice(m[0].length)] });
    } else if (son && !son.m && girintisi(y) > girintisi(s[k - 1]) && CUMLE_SONU.test(s[k - 1]) && son.satirlar.length > 1) {
      // Boş satırsız paragraf dizisi (GPL kopyaları): cümle bitip ilk satır içeri girince yeni paragraf.
      gruplar.push({ satirlar: [y] });
    } else if (son) son.satirlar.push(y);
    else gruplar.push({ satirlar: [y] });
  });
  return gruplar.map((gr) => (gr.m ? { t: 'm', g: gr.g, m: gr.m, x: gr.satirlar.map((y) => y.trim()).join(' ') } : duzBlok(gr.satirlar)));
}

export function bloklar(t) {
  const cikti = [];
  for (const p of t.replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/)) {
    // Çizgi satırı (`-----`, `=====`) kendi bloğudur: paragrafın kalanını aynen tutmaz, kesip ayırır.
    const parcalar = [[]];
    for (const y of p.split('\n').filter((z) => z.trim()).map((z) => z.replace(/\s+$/, ''))) {
      if (CIZGI.test(y) && !y.trimStart().match(MADDE)) { cikti.push(...paragrafBloklari(parcalar.pop()), { t: 'v', c: true, x: y.trim() }); parcalar.push([]); }
      else parcalar[parcalar.length - 1].push(y);
    }
    cikti.push(...paragrafBloklari(parcalar.pop()));
  }
  const akan = cikti.filter((b) => b.t !== 'v');
  const taban = akan.length ? Math.min(...akan.map((b) => Math.min(b.g, b.g + (b.i || 0)))) : 0;
  for (const b of akan) b.g -= taban;
  return cikti;
}

/** Sözcük kaybı sınavı: blokların sözcük dizisi kaynağınkiyle aynı değilse üretim durur. */
export const sozcukleri = (t) => t.split(/\s+/).filter(Boolean);
export function blokMetni(bl) { return bl.map((b) => (b.t === 'm' ? `${b.m} ${b.x}` : b.x)).join('\n\n'); }
export function sozcukDenetimi(kaynak, bl) {
  const a = sozcukleri(kaynak); const b = sozcukleri(blokMetni(bl));
  const k = a.findIndex((w, j) => w !== b[j]);
  if (k >= 0 || a.length !== b.length) {
    const j = k >= 0 ? k : Math.min(a.length, b.length);
    throw new Error(`akış sözcük kaybetti (${a.length} → ${b.length}) ilk sapma #${j}: «${a.slice(j, j + 6).join(' ')}» ≠ «${b.slice(j, j + 6).join(' ')}»`);
  }
  return bl;
}

const EM = 0.5;
function blokHtml(b) {
  if (b.t === 'v') return b.c ? `<pre class="c">${kacis(b.x)}</pre>` : `<pre>${kacis(b.x)}</pre>`;
  const st = [];
  if (b.g) st.push(`margin-left:${b.g * EM}em`);
  if (b.t === 'p' && b.i) st.push(`text-indent:${b.i * EM}em`);
  const s = st.length ? ` style="${st.join(';')}"` : '';
  return b.t === 'p' ? `<p class="d"${s}>${kacis(b.x)}</p>` : `<div class="m"${s}><span class="i">${kacis(b.m)}</span><span>${kacis(b.x)}</span></div>`;
}
export const metinHtml = (t) => sozcukDenetimi(t, bloklar(t)).map(blokHtml).join('');

const siraAnahtari = (ad) => ad.replace(/^[^a-z0-9]+/i, '').toLowerCase();

/** Tek, kendine yeten sayfa. Renkleri uygulama `--zemin/--metin/--soluk/--cizgi/--vurgu` ile verir. */
export function htmlUret(bilesenler, s) {
  const standart = Object.fromEntries(Object.entries(s.standartMetin).map(([k, v]) => [k, sabitMetin(v.metin)]));
  const standartSha = Object.fromEntries(Object.entries(standart).map(([k, v]) => [sha(bosluksuz(v)), k]));
  const kullanilan = new Set();
  const sirali = [...bilesenler].sort((x, y) => siraAnahtari(x.ad).localeCompare(siraAnahtari(y.ad), 'en') || x.surum.localeCompare(y.surum, 'en') || x.tur.localeCompare(y.tur, 'en'));
  const satirlar = sirali.map((b) => {
    const parcalar = [];
    const ortak = new Set(b.ortak || []);
    for (const m of b.metinler) {
      const st = standartSha[sha(bosluksuz(m))];
      if (st) { ortak.add(st); continue; }
      const p = parcala(m);
      if (p.every((x) => x.ortak)) { for (const x of p) ortak.add(x.ortak); continue; }
      for (const x of p) if (x.ortak) kullanilan.add(x.ortak);
      parcalar.push(`<div class="l">${p.map((x) => (x.ortak ? `<p><a href="#lisans-${kacis(x.ortak)}">${kacis(x.ortak)}</a></p>` : metinHtml(x.metin))).join('')}</div>`);
    }
    for (const o of [...ortak].sort()) { kullanilan.add(o); parcalar.push(`<p><a href="#lisans-${kacis(o)}">${kacis(o)}</a></p>`); }
    for (const u of b.sartlar || []) parcalar.push(`<p><a href="${kacis(u)}">${kacis(u)}</a></p>`);
    if (b.kaynak && b.tur === 'bildirim') parcalar.push(`<p class="k">${kacis(b.kaynak)}</p>`);
    const ust = [`<span class="ad">${kacis(b.ad)}</span>`];
    if (b.surum) ust.push(`<span class="s">${kacis(b.surum)}</span>`);
    if (b.lisans) ust.push(`<span class="s">${kacis(b.lisans)}</span>`);
    ust.push(`<span class="t">${TUR_ETIKETI[b.tur]}</span>`);
    return `<details><summary>${ust.join(' ')}</summary>${parcalar.join('')}</details>`;
  });
  const ekler = [...kullanilan].sort().map((k) => `<section id="lisans-${kacis(k)}"><h2>${kacis(k)}</h2><div class="l">${metinHtml(standart[k])}</div></section>`);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--zemin:#0b0c10;--metin:#ecedf1;--soluk:#9096a3;--cizgi:rgba(255,255,255,.08);--vurgu:#f5b70a}
html{background:var(--zemin)}body{margin:0;padding:0 16px 40px;background:var(--zemin);color:var(--metin);font:14px/1.45 -apple-system,system-ui,Roboto,sans-serif;-webkit-text-size-adjust:100%}
details{border-bottom:1px solid var(--cizgi)}summary{list-style:none;padding:12px 0;cursor:pointer}summary::-webkit-details-marker{display:none}
.ad{font-weight:600;word-break:break-word}.s,.t{color:var(--soluk);margin-left:6px;font-size:12px}.t{text-transform:uppercase;letter-spacing:.04em}
pre{white-space:pre-wrap;word-break:break-word;font:12px/1.5 -apple-system,system-ui,Roboto,sans-serif;color:var(--soluk);margin:0 0 12px}
p{margin:0 0 12px;font-size:12px}.l{margin:0 0 12px;color:var(--soluk);font-size:12px;line-height:1.5}.l pre{margin:0 0 8px;white-space:pre;word-break:normal;overflow-x:auto}.l p,.l .m{margin:0 0 8px;overflow-wrap:anywhere}.l pre.c{white-space:pre;overflow:hidden}.m{display:flex}.m .i{flex:none;min-width:2em;padding-right:.4em}.k{color:var(--soluk)}a{color:var(--vurgu);word-break:break-all}h2{font-size:15px;margin:28px 0 8px}
</style></head><body>
${satirlar.join('\n')}
${ekler.join('\n')}
</body></html>
`;
}

// ─── Üret / doğrula ─────────────────────────────────────────────────────────

function uret() {
  const s = sabit();
  const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'lisans-'));
  let harita = argDeger('--map');
  if (!harita) {
    harita = path.join(gecici, 'rn.map');
    console.log('· release JS paketi (sourcemap)…');
    execFileSync('npx', ['react-native', 'bundle', '--platform', 'android', '--dev', 'false', '--minify', 'false', '--entry-file', 'index.js',
      '--bundle-output', path.join(gecici, 'rn.js'), '--sourcemap-output', harita, '--assets-dest', path.join(gecici, 'a')], { cwd: KOK, stdio: 'ignore' });
  }
  let pom = argDeger('--pom');
  if (!pom) {
    pom = path.join(gecici, 'pom.tsv');
    console.log('· Gradle releaseRuntimeClasspath POM lisansları…');
    execFileSync('./gradlew', ['-q', '--no-daemon', '--init-script', '../tools/lisans/pom.gradle', ':app:lisansPomlari', `-Plisans.cikti=${pom}`],
      { cwd: path.resolve(KOK, 'android'), stdio: 'inherit' });
  }
  const dizinler = paketDizinleriSourcemap(harita);
  for (const d of autolinkDizinleri()) dizinler.add(path.resolve(d));
  const npm = npmBilesenleri(dizinler, s);
  const { bilesenler: maven, bildirim, hatalar } = mavenBilesenleri(pom, s);
  for (const b of npm) {
    if (!b.lisans) hatalar.push(`${b.ad}@${b.surum}: lisans adı yok (sabit.json › npm)`);
    if (!b.metinler.length) hatalar.push(`${b.ad}@${b.surum}: lisans metni yok (sabit.json › npm)`);
  }
  if (hatalar.length) { for (const h of hatalar) console.error(`🔴 ${h}`); process.exit(1); }
  const gomulu = gomuluBilesenler(s);
  const hepsi = [...gomulu, ...npm, ...maven, ...bildirim];
  const html = htmlUret(hepsi, s);
  fs.mkdirSync(path.dirname(path.resolve(KOK, HTML_YOLU)), { recursive: true });
  fs.writeFileSync(path.resolve(KOK, HTML_YOLU), html);
  const kayit = {
    _not: 'tools/lisans/uret.mjs üretir; elle düzenlenmez. `--dogrula` nöbeti bununla karşılaştırır.',
    izi: girdiIzi(),
    html: { yol: HTML_YOLU, sha256: sha(html), bayt: Buffer.byteLength(html) },
    sayim: { gomulu: gomulu.length, npm: npm.length, maven: maven.length, bildirim: bildirim.length },
    npm: npm.map((b) => ({ ad: b.ad, surum: b.surum, lisans: b.lisans, dizin: b.dizin, metinSha: b.metinSha })),
    maven: maven.map((b) => ({ ad: b.ad, surum: b.surum, lisans: b.lisans })),
  };
  fs.writeFileSync(path.resolve(KOK, KAYIT_YOLU), `${JSON.stringify(kayit, null, 2)}\n`);
  fs.rmSync(gecici, { recursive: true, force: true });
  console.log(`🟢 ${HTML_YOLU} (${kayit.html.bayt} bayt) · gömülü ${gomulu.length} · npm ${npm.length} · Maven ${maven.length} · AAR bildirimi ${bildirim.length}`);
}

/** Nöbet: [kod, satırlar]. 0 yeşil · 1 kırmızı · 2 ölçülemedi. */
export function dogrula() {
  const satir = []; let kirmizi = 0; let olculemedi = 0;
  if (!fs.existsSync(path.resolve(KOK, KAYIT_YOLU)) || !fs.existsSync(path.resolve(KOK, HTML_YOLU))) {
    return [1, [`kayıt ya da HTML yok (${KAYIT_YOLU}, ${HTML_YOLU}) — node tools/lisans/uret.mjs`]];
  }
  const kayit = JSON.parse(okuMetin(KAYIT_YOLU));
  const simdi = girdiIzi();
  const degisen = Object.keys(simdi).filter((k) => simdi[k] !== kayit.izi[k]);
  if (degisen.length) { kirmizi++; satir.push(`bağımlılık girdisi değişti (${degisen.join(', ')}) — liste bayat: node tools/lisans/uret.mjs`); }
  const html = oku(HTML_YOLU);
  if (sha(html) !== kayit.html.sha256) { kirmizi++; satir.push(`${HTML_YOLU} kayıttaki bayt değil (elle düzenlendi ya da eksik üretildi)`); }
  const metin = html.toString('utf8');
  for (const b of [...kayit.npm, ...kayit.maven]) {
    if (!metin.includes(`<span class="ad">${kacis(b.ad)}</span>`)) { kirmizi++; satir.push(`${b.ad}: kayıtta var, HTML'de yok`); }
  }
  if (!fs.existsSync(path.resolve(KOK, 'node_modules'))) {
    olculemedi++; satir.push('node_modules yok — kurulu paket sürümü/lisans metni ölçülemedi');
  } else {
    for (const b of kayit.npm) {
      const pj = path.resolve(KOK, b.dizin, 'package.json');
      if (!fs.existsSync(pj)) { kirmizi++; satir.push(`${b.ad}: kurulu değil (${b.dizin})`); continue; }
      const surum = JSON.parse(fs.readFileSync(pj, 'utf8')).version;
      if (surum !== b.surum) { kirmizi++; satir.push(`${b.ad}: kurulu ${surum}, listede ${b.surum}`); continue; }
      const m = sha(paketMetinleri(path.resolve(KOK, b.dizin)).map((x) => x.metin).join('\0'));
      if (m !== b.metinSha) { kirmizi++; satir.push(`${b.ad}@${b.surum}: lisans dosyası değişti`); }
    }
  }
  const ozet = `${kayit.sayim.gomulu} gömülü · ${kayit.sayim.npm} npm · ${kayit.sayim.maven} Maven · ${kayit.sayim.bildirim} AAR bildirimi`;
  if (kirmizi) return [1, [...satir, ozet]];
  if (olculemedi) return [2, [...satir, ozet]];
  return [0, [ozet]];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--dogrula')) {
    const [kod, satirlar] = dogrula();
    const isaret = ['🟢', '🔴', '⚪'][kod];
    console.log(`${isaret} acik_kaynak: ${satirlar[satirlar.length - 1]}`);
    for (const s of satirlar.slice(0, -1)) console.log(`   ${s}`);
    process.exit(kod);
  } else {
    uret();
  }
}
