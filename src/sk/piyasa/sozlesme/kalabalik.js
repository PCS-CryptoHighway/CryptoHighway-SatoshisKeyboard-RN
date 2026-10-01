/**
 * SAHTE KALABALIK NÖBETİ (A-25; DERSLER KARAR 29, plan §0.3 "kurgusal piyasa
 * yapıcı YOK").
 *
 * Ölçüt (KARAR 29 (b)): "bu sayı/olay bir başka oyuncunun yaptığı bir şey gibi
 * okunuyor mu? — evet ise ve gerçek oyuncudan gelmiyorsa, gider." İstemci bu
 * yüzden HİÇBİR piyasa aktörü üretemez. Nöbet `src/sk/piyasa/**` ürün
 * dosyalarını (test ve bu klasör hariç) tarar ve üç iz arar:
 *   1. RASTGELELİK — `Math.random`, `getRandomValues`, tohum/zar: üretimin
 *      ön koşulu; piyasa ekranında yeri yok.
 *   2. ÜRETİCİ ADLARI — web'in `sim/*` üreticileri ve prototipin adları
 *      (`botImpacts`, `crowdReaction`, `flowsAt`, `PANIC_SHARE`, `bookAt`,
 *      `tapeAt`, `recentAlarms`, `walkBook`, `basePrice`, `playerLaunch`,
 *      `demoMarkets`, `demoAddress`, `MANIP_INSTRUMENTS`, sniper/crowd akışı…).
 *   3. HOLDERS / DERİNLİK UYDURMA — `holders` üzerinde aritmetik ya da atama
 *      (`holders + 1`, `holders++`, `holders: x + …`), defter kademesi
 *      sentezi (`bids.push`, `asks.push`, `whales.push`, `tape.push`,
 *      `rows.push`, `launches.push`).
 * Davranış tarafı ayrıca jest'te ölçülür: boş sunucuya karşı N tik → üretilmiş
 * satır 0 (`__tests__/kalabalik.test.ts`).
 */
const fs = require('fs');
const path = require('path');

const IZLER = [
  { ad: 'rastgelelik', re: /\bMath\.random\b|getRandomValues|\bseedrandom\b|\bmulberry32\b|\bmakeRng\b/ },
  {
    ad: 'üretici adı',
    re: /\b(botImpacts|crowdReaction|crowdFlow|crowdBuys?|flowsAt|sniperFlows?|PANIC_SHARE|bookAt|tapeAt|recentAlarms|walkBook|basePrice|playerLaunch|demoMarkets|demoAddress|MANIP_INSTRUMENTS|SIM_CROWD|perpsFlow|fateRoll|hypeRoll)\b/,
  },
  { ad: 'holders uydurma', re: /\bholders\s*(\+\+|--|\+=|-=|[+-]\s*\d)|\bholders\s*:\s*[^,;}\n]*[+-]\s*\d/ },
  { ad: 'sentetik satır', re: /\b(bids|asks|whales|tape|rows|launches|instruments|candles)\.(push|unshift|splice)\(/ },
];

/** Bir metindeki izler: `[{ ad, satir, metin }]`. Yorum satırları da sayılır (ad bile kalmasın). */
const izBul = metin => {
  const out = [];
  metin.split('\n').forEach((s, i) => {
    for (const iz of IZLER) if (iz.re.test(s)) out.push({ ad: iz.ad, satir: i + 1, metin: s.trim() });
  });
  return out;
};

/** Taranan ürün dosyaları (test, test yardımı, sözleşme klasörü ve dil tabloları hariç). */
const urunDosyalari = kok => {
  const klasor = path.join(kok, 'src/sk/piyasa');
  const yuru = d =>
    fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) return ['__tests__', '__yardim__', 'sozlesme', 'dil'].includes(e.name) ? [] : yuru(p);
      return /\.(ts|tsx|js)$/.test(e.name) ? [p] : [];
    });
  return yuru(klasor);
};

const tara = kok =>
  urunDosyalari(kok).flatMap(f => izBul(fs.readFileSync(f, 'utf8')).map(x => ({ ...x, dosya: path.relative(kok, f) })));

module.exports = { IZLER, izBul, urunDosyalari, tara };

if (require.main === module) {
  const kok = path.resolve(__dirname, '../../../..');
  const dosyalar = urunDosyalari(kok);
  if (dosyalar.length === 0) {
    console.log('⚪ kalabalik: taranacak dosya yok');
    process.exit(2);
  }
  const iz = tara(kok);
  if (iz.length) {
    for (const x of iz) console.log(`   ${x.dosya}:${x.satir} [${x.ad}] ${x.metin}`);
    console.log(`🔴 kalabalik: ${iz.length} iz (${dosyalar.length} dosya)`);
    process.exit(1);
  }
  console.log(`🟢 kalabalik: sahte kalabalık izi 0 (${dosyalar.length} dosya)`);
  process.exit(0);
}
