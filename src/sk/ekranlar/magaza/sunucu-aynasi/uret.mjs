#!/usr/bin/env node
/**
 * Mağazanın SERVER AYNASI (A-16) — istemcinin okuduğu alanların Server
 * kaynağındaki karşılığı, düz JSON'a (`sunucu.json`).
 *
 * Kaynak Server ağacıdır (SALT OKUNUR; `git archive` ile çıkarılmış kopya da
 * olur). Betik yalnız OKUR; Server'a, DB'ye, ağa dokunmaz. Jest sözleşme
 * testi (`__tests__/sk-magaza/sozlesme.test.ts`) `sozlesme.ts › OKUNAN_ALANLAR`
 * ⊆ bu ayna kuralını ve sabit adları (bayrak, paket anahtarı) bununla sınar.
 *
 * Kullanım: node src/sk/ekranlar/magaza/sunucu-aynasi/uret.mjs --server <Server kökü> [--sha <kısa sha>] [--dogrula]
 *   çıkış: 0 🟢 · 1 🔴 (fark ya da kaynakta bulunamayan parça) · 2 ⚪ ölçülemedi
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const deger = ad => (args.indexOf(ad) >= 0 ? args[args.indexOf(ad) + 1] : undefined);
const SERVER = resolve(deger('--server') ?? resolve(BURASI, '../../../../../../Server'));
const SHA = deger('--sha') ?? null;
const DOGRULA = args.includes('--dogrula');

const oku = yol => {
  const tam = resolve(SERVER, yol);
  if (!existsSync(tam)) {
    console.error(`⚪ ölçülemedi: ${tam} yok`);
    process.exit(2);
  }
  return readFileSync(tam, 'utf8');
};

let eksik = 0;
const bul = (ad, kaynak, re) => {
  const m = re.exec(kaynak);
  if (!m) {
    console.error(`🔴 kaynakta bulunamadı: ${ad}`);
    eksik++;
    return '';
  }
  return m[1];
};
/** `{ a: true, b: true }` / `a?: T;` / `a: row.x,` gövdesinden üst düzey anahtarlar. */
const anahtarlar = govde => {
  const out = [];
  let derinlik = 0;
  let parca = '';
  for (const ch of govde) {
    if ('{([<'.includes(ch)) derinlik++;
    if ('})]>'.includes(ch)) derinlik--;
    if (derinlik === 0 && (ch === ',' || ch === ';' || ch === '\n')) {
      const m = /^\s*(?:\/\*\*[\s\S]*?\*\/\s*)?([A-Za-z_][A-Za-z0-9_]*)\??\s*:/.exec(parca.replace(/\/\/[^\n]*/g, ''));
      if (m) out.push(m[1]);
      parca = '';
    } else parca += ch;
  }
  const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\??\s*:/.exec(parca);
  if (m) out.push(m[1]);
  return [...new Set(out)];
};

const kontrolcu = oku('src/features/purchase/purchase.controller.ts');
const katalog = anahtarlar(bul('paket kataloğu select', kontrolcu, /getPackCatalogHandler[\s\S]*?select:\s*\{([\s\S]*?)\}/));
// Server-3 (sk-play-paket): select'e ek olarak kullanıcıya özel `owned` yanıtta
// `visible.map(p => ({ ...p, owned: … }))` ile eklenir — onu da say.
const katalogEki = anahtarlar(
  bul('paket kataloğu yanıt eki', kontrolcu, /getPackCatalogHandler[\s\S]*?visible\.map\(p => \(\{ \.\.\.p, ([\s\S]*?)\}\)\)/),
);
katalog.push(...katalogEki.filter(a => !katalog.includes(a)));

const teklif = oku('src/features/store-offer/store-offer.service.ts');
const teklifGovde = bul('FounderOfferResult', teklif, /export interface FounderOfferResult \{([\s\S]*?)\n\}/);
const kurucuPaket = anahtarlar(bul('FounderOfferResult.pack', teklifGovde, /pack\?:\s*\{([\s\S]*?)\};/));
const kurucu = anahtarlar(teklifGovde.replace(/pack\?:\s*\{[\s\S]*?\};/, 'pack?: X;'));
const kurucuAnahtari = bul('FOUNDER_PACK_KEY', teklif, /FOUNDER_PACK_KEY = '([^']+)'/);

const topup = oku('src/features/caravan/topup/caravan.topup.service.ts');
const topupAlanlari = anahtarlar(bul('listTopUp mapRow', topup, /mapRow: row => \(\{([\s\S]*?)\}\)/));

const vip = oku('src/features/vip/vip.service.ts');
const vipAlanlari = anahtarlar(bul('VipStatus', vip, /export interface VipStatus \{([\s\S]*?)\n\}/));

const orders = oku('src/features/orders/orders.service.ts');
const siraAlanlari = anahtarlar(bul('OrderStandings', orders, /export interface OrderStandings \{([\s\S]*?)\n\}/));

const plan = oku('src/features/subscription/plan/subscription.plan.service.ts');
const planAlanlari = anahtarlar(bul('getSubscriptionPlans map', plan, /subscriptionPlans\.map\(plan => \(\{([\s\S]*?)\}\)\)/));

const sk = oku('src/features/sk/sk.service.ts');
const semsiye = bul('SK_KAPI_BAYRAGI', sk, /SK_KAPI_BAYRAGI = '([^']+)'/);
const modul = bul('SK_IAP_H2O_BAYRAGI', sk, /SK_IAP_H2O_BAYRAGI = '([^']+)'/);

// Ödeme kapısının KAYNAĞI: şemsiye dünya değeri (skAcikMi) + modül kullanıcı değeri.
const satin = oku('src/features/purchase/purchase.service.ts');
const kapiSatiri = bul(
  'H2O ödeme kapısı',
  satin,
  /(\(await skAcikMi\(\)\) && \(await skModulAcikMi\(command\.userId, SK_IAP_H2O_BAYRAGI\)\))/,
);
const h2oKapisiKodu = bul('H2O 410 kodu', satin.slice(satin.indexOf('purchase.h2o.flag.closed')), /'(PRODUCT_NOT_DELIVERABLE)'/);

const urunler = JSON.parse(oku('src/seed/storeproduct.seed.json'));
const h2oUrunleri = urunler
  .filter(u => /h2o_tier_\d$/.test(u.googleProductId ?? ''))
  .map(u => u.googleProductId)
  .sort();
const paketler = JSON.parse(oku('src/seed/packdefinition.seed.json'));
const paketAnahtarlari = paketler.map(p => p.key).sort();

// KARAR 105 (c) · Server Blok 290: paket satırı (katalog `itemsJson[i]`, Genesis `pack.items[i]`) =
// tohumdaki alanlar + `items/esya-adi.ts › paketSatirlarinaAd` add-only eki (`name`). Ek yalnız
// yanıtı gerçekten o işlevden geçen uçta sayılır; modül yoksa (290 öncesi Server) ek yok.
const satirTohumu = [
  ...new Set(paketler.flatMap(p => (Array.isArray(p.itemsJson) ? p.itemsJson : []).flatMap(r => Object.keys(r ?? {})))),
];
const ES_ADI = 'src/features/items/esya-adi.ts';
const adModulu = existsSync(resolve(SERVER, ES_ADI)) ? readFileSync(resolve(SERVER, ES_ADI), 'utf8') : '';
const adEki = adModulu
  ? anahtarlar(bul('paketSatirlarinaAd eki', adModulu, /return \{ \.\.\.\(satir as [^)]*\), ([\s\S]*?) \};/))
  : [];
const katalogIslevi = (/export const getPackCatalogHandler[\s\S]*?(?=\nexport |$)/.exec(kontrolcu) ?? [''])[0];
const katalogAdli = /itemsJson: paketSatirlarinaAd\(p\.itemsJson/.test(katalogIslevi);
const kurucuAdli = /items: paketSatirlarinaAd\(pack\.itemsJson/.test(teklif);
const paketSatiri = [...satirTohumu, ...(katalogAdli ? adEki : [])];
const kurucuPaketSatiri = [...satirTohumu, ...(kurucuAdli ? adEki : [])];

const ayna = {
  kaynak: SHA ? `Server sk @ ${SHA}` : 'Server (sha verilmedi)',
  uretici: 'src/sk/ekranlar/magaza/sunucu-aynasi/uret.mjs',
  paketKatalogu: katalog,
  kurucuTeklifi: kurucu,
  kurucuPaketi: kurucuPaket,
  kurucuAnahtari,
  paketSatiri,
  kurucuPaketSatiri,
  topup: topupAlanlari,
  vipDurumu: vipAlanlari,
  siraDurumu: siraAlanlari,
  abonelikPlani: planAlanlari,
  h2oKapisi: { semsiye, modul, kaynak: kapiSatiri ? 'skAcikMi && skModulAcikMi' : '', kapaliKodu: h2oKapisiKodu },
  h2oUrunleri,
  paketAnahtarlari,
};

const hedef = resolve(BURASI, 'sunucu.json');
const cikti = JSON.stringify(ayna, null, 2) + '\n';
if (eksik) process.exit(1);
if (DOGRULA) {
  const eski = existsSync(hedef) ? JSON.parse(readFileSync(hedef, 'utf8')) : {};
  // `kaynak` satırı karşılaştırılmaz: aynı içerik başka bir SHA'dan da üretilebilir.
  const { kaynak: _a, ...yeni } = ayna;
  const { kaynak: _b, ...var_ } = eski;
  if (JSON.stringify(yeni) !== JSON.stringify(var_)) {
    console.error('🔴 sunucu.json Server ile uyuşmuyor');
    process.exit(1);
  }
  console.log('🟢 mağaza server aynası birebir');
} else {
  writeFileSync(hedef, cikti);
  console.log(`yazıldı: ${hedef}`);
}
