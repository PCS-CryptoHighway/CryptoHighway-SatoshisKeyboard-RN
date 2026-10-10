#!/usr/bin/env node
/**
 * SOSYAL dilimi (A-14) — iOS + Server'dan DİL ve SÖZLEŞME üreticisi.
 *
 * Kaynaklar SALT OKUNUR ve ağaçtan değil DALDAN okunur (`git show <ref>:<yol>`):
 * çalışma kopyası hangi dalda durursa dursun ölçü `origin/sk`dir.
 *
 *   iOS  `origin/sk`  Localizable.strings (en/tr) · Assets renkleri ·
 *                     `ChatViewModel.cumle` + `ErrorMapper` sohbet kodları ·
 *                     `azamiUzunluk`
 *   Server `origin/sk` `features/chat/*` + `sockets/wssOnline.ts` + `app.ts`:
 *                     REST yolları · WS tipleri · `chat:message` alanları ·
 *                     hata kodları · `MAX_UZUNLUK` · `dmKey` biçimi
 *
 * Çıktı (hepsi bu klasörde, ortak dosyaya yazılmaz):
 *   ../dil/{en,tr}.json        ekranların metni (`sosyalT`)
 *   ./ios-sosyal.json          iOS'un renk/sınır/kod tablosu
 *   ./server-sohbet.json       Server sözleşmesi (testler bununla eşler)
 *
 * Kullanım:
 *   node src/sk/ekranlar/sosyal/sozlesme/uret.js [--ios <dir>] [--server <dir>]
 *        [--ref origin/sk] [--server-ref origin/sk] [--dogrula]
 * Çıkış: 0 yeşil · 1 fark (🔴) · 2 kaynak yok (⚪ ölçülemedi).
 *
 * CJS bilerek: jest aynı saf fonksiyonları (`iosCikar`, `serverCikar`)
 * çağırır (A-1 `rotalar-uret.js` emsali).
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { kardesKaynak } = require('../../../../../tools/jest/kardesRef');
const { cogulMetinleri, cogulYolu } = require('../../../../../tools/jest/cogulMetin');

const BURASI = __dirname;
const DILIM = path.resolve(BURASI, '..');
const KOK = path.resolve(DILIM, '../../../..');

// ── iOS ───────────────────────────────────────────────────────────────────

/** Ekranların okuduğu anahtarlar — iOS `View/Main/Chat/**` + VM'lerin çağırdığı her `AppLocale.t`. */
const DIL_DESENI = /^(chat\.|dm\.|page\.chat$|page\.dm$|page\.dm\.inbox$)/;

const IOS_YOLLARI = {
  en: 'CryptoHighway/Localization/en.lproj/Localizable.strings',
  tr: 'CryptoHighway/Localization/tr.lproj/Localizable.strings',
  primary2: 'CryptoHighway/Assets.xcassets/Colors/color-primary2.colorset/Contents.json',
  error: 'CryptoHighway/Assets.xcassets/Colors/color-error.colorset/Contents.json',
  vm: 'CryptoHighway/ViewModel/ChatViewModel.swift',
  hata: 'CryptoHighway/Utils/ErrorMapper.swift',
};

/** `cogul` — tablonun `.stringsdict` açılımı (iOS 156 çoğul taşıması; taşınan anahtar "yok" sayılmaz). */
const stringsOku = (metin, cogul = {}) => {
  const t = {};
  for (const m of metin.matchAll(/^"([^"]+)"\s*=\s*"((?:[^"\\]|\\.)*)";/gm)) {
    if (DIL_DESENI.test(m[1])) t[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  for (const [k, v] of Object.entries(cogul)) if (DIL_DESENI.test(k)) t[k] = v;
  return Object.fromEntries(Object.entries(t).sort(([a], [b]) => a.localeCompare(b)));
};

/** Asset kataloğu rengi → `RRGGBB` (0xAB ya da 0..1 kesir biçimi). */
const renkOku = metin => {
  const c = JSON.parse(metin).colors[0].color.components;
  const kanal = v => {
    const s = String(v);
    const n = s.startsWith('0x') ? parseInt(s, 16) : Math.round(parseFloat(s) * 255);
    return n.toString(16).padStart(2, '0').toUpperCase();
  };
  return kanal(c.red) + kanal(c.green) + kanal(c.blue);
};

/** `ChatViewModel.cumle(for:)` switch'i → kod → anahtar. */
const cumleOku = vm => {
  const govde = vm.slice(vm.indexOf('static func cumle'), vm.indexOf('static func susturmaCumlesi'));
  const harita = {};
  for (const m of govde.matchAll(/case ((?:"[A-Z_]+",?\s*)+):\s*\n?\s*return ([^\n]+)/g)) {
    const kodlar = [...m[1].matchAll(/"([A-Z_]+)"/g)].map(x => x[1]);
    const anahtar = (m[2].match(/AppLocale\.t\("([^"]+)"\)/) || [])[1]
      ?? (/susturmaCumlesi/.test(m[2]) ? 'chat.error.muted' : null);
    for (const k of kodlar) harita[k] = anahtar;
  }
  const varsayilan = (govde.match(/default:\s*return AppLocale\.t\("([^"]+)"\)/) || [])[1] ?? null;
  return { harita, varsayilan };
};

/** `ErrorMapper` — anahtarı `chat.` ile başlayan REST kodları (rapor/engelle cevapları). */
const hataEslemesiOku = metin => {
  const h = {};
  for (const m of metin.matchAll(/"([A-Z_]+)":\s*\(\s*code:\s*\.\w+,\s*key:\s*"(chat\.[^"]+)"/g)) h[m[1]] = m[2];
  return h;
};

const iosCikar = oku => {
  /** Tablonun `.stringsdict`i `other` açılımıyla (`tools/jest/cogulMetin.js`); yoksa boş. */
  const cogul = yol => {
    try {
      return cogulMetinleri(oku(cogulYolu(yol)));
    } catch {
      return {};
    }
  };
  const vm = oku(IOS_YOLLARI.vm);
  const { harita, varsayilan } = cumleOku(vm);
  return {
    dil: { en: stringsOku(oku(IOS_YOLLARI.en), cogul(IOS_YOLLARI.en)), tr: stringsOku(oku(IOS_YOLLARI.tr), cogul(IOS_YOLLARI.tr)) },
    tablo: {
      renk: { colorPrimary2: renkOku(oku(IOS_YOLLARI.primary2)), colorError: renkOku(oku(IOS_YOLLARI.error)) },
      azamiUzunluk: Number((vm.match(/static let azamiUzunluk = (\d+)/) || [])[1]),
      gonderimKodlari: harita,
      gonderimVarsayilani: varsayilan,
      restKodlari: hataEslemesiOku(oku(IOS_YOLLARI.hata)),
      raporSebebi: (vm.match(/reason:\s*AppLocale\.t\("([^"]+)"\)/) || [])[1]
        ?? 'chat.report.reason',
    },
  };
};

// ── Server ────────────────────────────────────────────────────────────────

const SERVER_YOLLARI = {
  app: 'src/app.ts',
  route: 'src/features/chat/chat.route.ts',
  controller: 'src/features/chat/chat.controller.ts',
  service: 'src/features/chat/chat.service.ts',
  socket: 'src/features/chat/chat.socket.ts',
  wss: 'src/sockets/wssOnline.ts',
};

const sirali = a => [...new Set(a)].sort();

/** Bir nesne literalinin üst düzey anahtarları (`{ a, b: x, c }`). */
const anahtarlar = literal => {
  const ic = literal.replace(/\/\/[^\n]*/g, '');
  const out = [];
  let derinlik = 0;
  let parca = '';
  for (const ch of ic) {
    if ('{[('.includes(ch)) derinlik++;
    if ('}])'.includes(ch)) derinlik--;
    if (ch === ',' && derinlik === 0) { out.push(parca); parca = ''; continue; }
    parca += ch;
  }
  out.push(parca);
  return out.map(p => (p.trim().match(/^(\w+)/) || [])[1]).filter(Boolean);
};

/** `ac` konumundaki `{`ın eşi olan `}`a kadar içerik. */
const blok = (metin, ac) => {
  let d = 0;
  for (let i = ac; i < metin.length; i++) {
    if (metin[i] === '{') d++;
    if (metin[i] === '}') { d--; if (d === 0) return metin.slice(ac + 1, i); }
  }
  return '';
};

const serverCikar = oku => {
  const app = oku(SERVER_YOLLARI.app);
  const route = oku(SERVER_YOLLARI.route);
  const socket = oku(SERVER_YOLLARI.socket);
  const service = oku(SERVER_YOLLARI.service);
  const controller = oku(SERVER_YOLLARI.controller);
  const wss = oku(SERVER_YOLLARI.wss);

  const onek = (app.match(/app\.use\(\s*'([^']+)'\s*,\s*chatRouter\s*\)/) || [])[1] ?? null;
  const rest = sirali([...route.matchAll(/router\.(get|post|put|patch|delete)\(\s*'([^']+)'/g)]
    .map(m => `${m[1].toUpperCase()} ${onek}${m[2].replace(/:\w+/g, '{}')}`));

  const wsKabul = sirali([...wss.matchAll(/case '(chat:[\w]+)'/g)].map(m => m[1]));
  const wsGonderim = sirali([...wss.matchAll(/type: '(chat:[\w]+)'/g), ...socket.matchAll(/type: '(chat:[\w]+)'/g)]
    .map(m => m[1]));

  // `chat:message` yükünün alanları (chat.socket.ts › handleChatSend yayını).
  const mIx = socket.indexOf("type: 'chat:message'");
  const mesajAlanlari = mIx < 0 ? [] : sirali(anahtarlar(blok(socket, socket.indexOf('payload: {', mIx) + 'payload: '.length)));
  // Geçmiş satırı (`listMessages` dönüşü — düzleştirilmiş şekil).
  const lIx = service.indexOf('return satirlar.map(m => ({');
  const gecmisAlanlari = lIx < 0 ? [] : sirali(anahtarlar(blok(service, service.indexOf('({', lIx) + 1)));
  // Gönderim sonucu (`ChatGonderimSonucu` iki kolu).
  const sonucTip = (socket.match(/export type ChatGonderimSonucu =([\s\S]*?);\n\n/) || [])[1] ?? '';
  const sonucAlanlari = sirali([...sonucTip.matchAll(/(\w+)\??:/g)].map(m => m[1]));
  // DM gelen kutusu satırı (`DmOzeti`).
  const dmIx = service.indexOf('export interface DmOzeti');
  const dmAlanlari = dmIx < 0 ? [] : sirali([...blok(service, service.indexOf('{', dmIx)).matchAll(/^\s*(\w+):/gm)].map(m => m[1]));
  // `chat:subscribe` yükü (wssOnline › kanalListesiCoz).
  const aboneAlanlari = sirali([...((wss.match(/const p = payload as \{([^}]*)\}/) || [])[1] ?? '').matchAll(/(\w+)\?:/g)]
    .map(m => m[1]));

  const kodlar = {};
  for (const [ad, metin] of [['service', service], ['socket', socket], ['controller', controller]]) {
    for (const m of metin.matchAll(/'((?:CHAT|BLOCK|REPORT)_[A-Z_]+)'/g)) {
      kodlar[m[1]] = sirali([...(kodlar[m[1]] ?? []), ad]);
    }
  }

  return {
    restOneki: onek,
    rest,
    ws: {
      kabulEdilen: wsKabul,
      gonderilen: wsGonderim,
      aboneAlanlari,
      mesajAlanlari,
      gecmisAlanlari,
      sonucAlanlari,
    },
    dmAlanlari,
    dmAnahtari: (service.match(/return `(dm:\$\{\[a, b\]\.sort\(\)\.join\('\|'\)\})`/) || [])[1] ?? null,
    azamiUzunluk: Number((service.match(/const MAX_UZUNLUK = (\d+)/) || [])[1]),
    hataKodlari: Object.fromEntries(Object.entries(kodlar).sort(([a], [b]) => a.localeCompare(b))),
  };
};

// ── git okuyucu ───────────────────────────────────────────────────────────

const gitSha = (dir, ref) => {
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', '--short=8', ref], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
};

const gitOkuyucu = (dir, ref) => yol =>
  execFileSync('git', ['-C', dir, 'show', `${ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

const kaynaklar = argv => {
  const al = (ad, vars) => {
    const i = argv.indexOf(ad);
    return i >= 0 ? argv[i + 1] : vars;
  };
  return {
    // Kök + ref filo env'inden (`tools/jest/kardesRef.js`, Blok 162); bayraklar önce gelir.
    ios: path.resolve(al('--ios', kardesKaynak('IOS').kok)),
    server: path.resolve(al('--server', kardesKaynak('Server').kok)),
    ref: al('--ref', kardesKaynak('IOS').ref),
    serverRef: al('--server-ref', kardesKaynak('Server').ref),
  };
};

const json = o => JSON.stringify(o, null, 2) + '\n';
/** `kaynak` (sha) karşılaştırmaya girmez: aynı içerik yeni commit'te de yeşildir. */
const govdesi = metin => {
  try {
    const o = JSON.parse(metin);
    delete o.kaynak;
    return JSON.stringify(o);
  } catch {
    return '';
  }
};

const ana = () => {
  const argv = process.argv.slice(2);
  const dogrula = argv.includes('--dogrula');
  const k = kaynaklar(argv);
  const iosSha = gitSha(k.ios, k.ref);
  const serverSha = gitSha(k.server, k.serverRef);
  if (!iosSha || !serverSha) {
    console.error(`⚪ ölçülemedi: ${!iosSha ? `iOS ${k.ios} @ ${k.ref}` : ''} ${!serverSha ? `Server ${k.server} @ ${k.serverRef}` : ''} okunamadı`);
    process.exit(2);
  }
  const ios = iosCikar(gitOkuyucu(k.ios, k.ref));
  const server = serverCikar(gitOkuyucu(k.server, k.serverRef));
  const dosyalar = {
    [path.join(DILIM, 'dil/en.json')]: json(ios.dil.en),
    [path.join(DILIM, 'dil/tr.json')]: json(ios.dil.tr),
    [path.join(BURASI, 'ios-sosyal.json')]: json({ kaynak: `iOS ${k.ref} @ ${iosSha}`, ...ios.tablo }),
    [path.join(BURASI, 'server-sohbet.json')]: json({ kaynak: `Server ${k.serverRef} @ ${serverSha}`, ...server }),
  };
  let fark = 0;
  for (const [hedef, cikti] of Object.entries(dosyalar)) {
    const rel = path.relative(KOK, hedef);
    if (dogrula) {
      const var_ = fs.existsSync(hedef) ? fs.readFileSync(hedef, 'utf8') : '';
      const ayni = hedef.endsWith('.json') && /ios-sosyal|server-sohbet/.test(hedef) ? govdesi(var_) === govdesi(cikti) : var_ === cikti;
      if (!ayni) {
        console.error(`🔴 ${rel} kaynakla uyuşmuyor`);
        fark++;
      }
    } else {
      fs.mkdirSync(path.dirname(hedef), { recursive: true });
      fs.writeFileSync(hedef, cikti);
      console.log(`yazıldı: ${rel}`);
    }
  }
  if (dogrula) {
    if (fark) process.exit(1);
    console.log(`🟢 sosyal sözleşmesi birebir (iOS ${iosSha} · Server ${serverSha})`);
  }
};

if (require.main === module) ana();

module.exports = { iosCikar, serverCikar, gitOkuyucu, gitSha, kaynaklar, DIL_DESENI, IOS_YOLLARI, SERVER_YOLLARI };
