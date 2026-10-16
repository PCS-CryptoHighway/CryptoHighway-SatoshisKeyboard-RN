#!/usr/bin/env node
/**
 * REHBER dil tablosu — iOS kaynağından düz JSON'a (A-23, 2026-10-01).
 *
 * İçerik YERELDİR (iOS'ta da sunucudan gelmez): Hub + beş rehber + Onboarding +
 * LFA mod kartı. Metnin kaynağı iOS `Localizable.strings` (SALT OKUNUR);
 * hangi anahtarların bu ekranlara ait olduğu ELLE YAZILMAZ — iOS ekran
 * dosyalarındaki dize sabitlerinden ÇIKARILIR:
 *   · sabit, EN tablosunda bir anahtarsa → o ekranın anahtarı
 *     (`AppLocale.t("…")`, `LocalizedStringKey("…")`, `titleKey: "…"`, cümle-anahtar
 *     `"Tap & swipe…"` — hepsi aynı kural);
 *   · Subscription rehberi yerel `t(k) = AppLocale.t("subsTut." + k)` → önekli eşleşme;
 *   · Streak "frames" satırı `streak.tut.frames.day.\(gun)` → `StreakTier.milestones`
 *     (StreakBadge.swift) ile açılır;
 *   · BİREBİR basılan kanonik adlar (`Text(tier.name)` gibi String değişkeni →
 *     SwiftUI yerelleştirmez) EN tablosunda anahtar olsa da ALINMAZ: `BIREBIR`.
 *
 * Çıktı: `en.json` · `tr.json` (anahtar → metin; TR'de olmayan anahtar yazılmaz,
 * `rT` EN'e düşer — iOS `AppLocale.t` ile aynı) · `ios-ekranlar.json` (ekran →
 * anahtar kümesi; RN içerik tablosu bununla birebir sınanır).
 *
 * Kullanım: node src/sk/ekranlar/rehber/dil/uret.mjs [--ios <IOS kökü>] [--dogrula]
 *   --dogrula: yazmaz; fark 🔴 1 · iOS yok ⚪ 2 · eş 🟢 0.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import cogulMetin from '../../../../../tools/jest/cogulMetin.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ustuneUygula } from '../../../../../tools/dil-ustune.mjs';
import { iosKoku } from '../../../../../tools/iosKok.mjs';

const BURASI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
// Kök: `tools/iosKok.mjs` (RN 357) — `--ios <yol>` → `SK_IOS_KOK` → açık hata; sessiz kardeş klasör varsayılanı yok.
const IOS = iosKoku(args);
const DOGRULA = args.includes('--dogrula');

/** RN ekranı → iOS kaynak dosyası (CryptoHighway/ altında). */
export const EKRANLAR = {
  hub: 'View/Main/Tutorials/TutorialHubView.swift',
  lfaMod: 'Components/LFAGame/LFAPairSelectCard.swift',
  forge: 'View/Main/Tutorials/ForgeTutorialView.swift',
  abonelik: 'View/Main/Tutorials/SubscriptionTutorialView.swift',
  kademe: 'View/Main/Tutorials/TierSystemTutorialView.swift',
  lfa: 'View/Main/Game/LFATutorialView.swift',
  seri: 'View/Main/Streak/StreakTutorialSheet.swift',
  onboarding: 'View/Onboarding/Onboarding.swift',
};
const MILESTONE_DOSYASI = 'NewComponents/Common/StreakBadge.swift';

/**
 * iOS'ta String DEĞİŞKENİYLE basılan (yerelleştirilmeyen) kanonik adlar.
 * EN tablosunda aynı adlı bir anahtar bulunsa bile o ekranda çevrilmez.
 */
const BIREBIR = new Set([
  'Laser Focus Again', 'Tier System',
  'Basic', 'Premium', 'Pro', 'Ultimate',
  'Standard', 'Paragon', 'Ancient', 'Primal Ancient',
  'LFA Hub', 'LFA Equipment', 'LFA Laser', 'LFA Core', 'LFA Rank', 'LFA Information',
  'CryptoHighway',
]);
/** Ekran başına BIREBIR istisnası: LFA rehberinde "Ultimate" `AppLocale.t(item.title)`dan geçer. */
const EKRAN_ISTISNASI = { lfa: new Set(['Ultimate']), onboarding: new Set(['CryptoHighway']) };

const yolu = p => resolve(IOS, 'CryptoHighway', p);

const stringsOku = dil => {
  const yol = yolu(`Localization/${dil}.lproj/Localizable.strings`);
  if (!existsSync(yol)) return null;
  const tablo = {};
  for (const m of readFileSync(yol, 'utf8').matchAll(/^"((?:[^"\\]|\\.)+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    const anahtar = m[1].replace(/\\"/g, '"');
    tablo[anahtar] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n').replace(/\\\\/g, '\\');
  }
  // iOS 156: çoğul şablonlar `.stringsdict`te (`other` açılımı, `tools/jest/cogulMetin.js`) — taşınan anahtar "yok" sayılmaz.
  const sozluk = cogulMetin.cogulYolu(yol);
  return { ...tablo, ...cogulMetin.cogulMetinleri(existsSync(sozluk) ? readFileSync(sozluk) : '') };
};

/** Swift yorumlarını söker (dize içi `//` bu dosyalarda yok — ölçüldü). */
const yorumsuz = kaynak => kaynak.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const sabitler = kaynak => [...yorumsuz(kaynak).matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map(m => m[1].replace(/\\"/g, '"'));

const milestonelar = () => {
  const m = readFileSync(yolu(MILESTONE_DOSYASI), 'utf8').match(/static let milestones:\s*\[Int\]\s*=\s*\[([^\]]+)\]/);
  if (!m) throw new Error('StreakTier.milestones bulunamadı');
  return m[1].split(',').map(s => Number(s.trim()));
};

export const cikar = () => {
  const en = stringsOku('en');
  const tr = stringsOku('tr');
  if (!en || !tr) return null;
  const ekranlar = {};
  for (const [ekran, dosya] of Object.entries(EKRANLAR)) {
    const kume = new Set();
    const istisna = EKRAN_ISTISNASI[ekran] ?? new Set();
    for (const s of sabitler(readFileSync(yolu(dosya), 'utf8'))) {
      if (s.includes('\\(')) {
        // Tek interpolasyonlu anahtar: streak çerçeveleri.
        if (s === 'streak.tut.frames.day.\\(gun)') milestonelar().forEach(g => kume.add(`streak.tut.frames.day.${g}`));
        continue;
      }
      if (BIREBIR.has(s) && !istisna.has(s)) continue;
      if (s in en) kume.add(s);
      else if (ekran === 'abonelik' && `subsTut.${s}` in en) kume.add(`subsTut.${s}`);
    }
    ekranlar[ekran] = [...kume].sort();
  }
  const hepsi = [...new Set(Object.values(ekranlar).flat())].sort();
  const sec = tablo => Object.fromEntries(hepsi.filter(k => k in tablo).map(k => [k, tablo[k]]));
  const sonuc = { en: sec(en), tr: sec(tr), ekranlar };
  // iOS'tan önce uygulanan ad/rol KARAR'ları (kanonik slogan · KARAR 65) — kendiliğinden kapanır.
  sonuc.ustune = ustuneUygula('rehber', sonuc);
  return sonuc;
};

const json = o => JSON.stringify(o, null, 2) + '\n';

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sonuc = cikar();
  if (!sonuc) {
    console.error(`⚪ ölçülemedi: ${IOS} altında iOS Localizable yok`);
    process.exit(2);
  }
  const hedefler = { 'en.json': sonuc.en, 'tr.json': sonuc.tr, 'ios-ekranlar.json': sonuc.ekranlar };
  let fark = 0;
  for (const [ad, icerik] of Object.entries(hedefler)) {
    const yol = resolve(BURASI, ad);
    if (DOGRULA) {
      if ((existsSync(yol) ? readFileSync(yol, 'utf8') : '') !== json(icerik)) {
        console.error(`🔴 ${ad} iOS ile uyuşmuyor`);
        fark++;
      }
    } else {
      writeFileSync(yol, json(icerik));
      console.log(`yazıldı: ${ad} (${Object.keys(icerik).length})`);
    }
  }
  for (const ileti of sonuc.ustune) {
    console.error(ileti);
    fark++;
  }
  if (DOGRULA) {
    if (fark) process.exit(1);
    console.log(`🟢 rehber dil tablosu iOS ile birebir (${Object.keys(sonuc.en).length} anahtar)`);
  }
}
