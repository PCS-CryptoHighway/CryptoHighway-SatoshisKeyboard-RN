/**
 * DİL ÜSTÜNE YAZMA (2026-10-07) — RN'in iOS'tan ÖNCE uyguladığı ad/rol KARAR'ları.
 * Dar ve kendiliğinden kapanır; açık istisnalar tablosu `DURUM.md`de.
 *
 * Dil tabloları iOS'tan ÜRETİLİR (elle düzenlenmez). iOS bir KARAR'ı henüz
 * uygulamadıysa üretici, iOS'tan kurduğu tabloya burayı uygular. Her satır
 * `[eski, yeni]` parçası: iOS değeri `eski`yi taşıyorsa `yeni` yazılır. Aynı dilde birden çok
 * parça gerekiyorsa (iki karar aynı değerde ya da söz iki kez geçiyor) `[[eski, yeni], …]` dizisi.
 *   · iOS değeri artık `yeni`yi taşıyor ve `eski` yok → 🔴 KAPANDI: satırı sil.
 *   · iOS değeri ikisini de taşımıyor → 🔴 ÇAPA KAYBOLDU: iOS metni değişti, satırı yeniden ölç.
 *   · anahtar tabloda yok → 🔴.
 * Böylece üstüne yazma iOS'la ayrışmayı saklayamaz; yalnız bilinen tek farkı taşır.
 *
 * Dayanaklar: plan §0.3 satır 31 (slogan) · DERSLER KARAR 60 (Daily Streak) ·
 * KARAR 64 (CH 1.3 "seri" = Streak; Sefer penceresi `currentStreak` okur —
 * Server `features/sefer/sefer.service.ts` `seriGun: currentStreak`) · KARAR 65
 * (Daily Operation · Günlük Operasyon) · KARAR 59 n (board rolü: tablo · pano · skor tablosu).
 */

export const USTUNE = {
  // KARAR 96 (sacrifice = feda) · 95 ek (trade → "al ve sat") — RN Blok 255 (denetim Blok 250
  // DENETIM-ESYA-ISLEM-YUZEY-2026-10-15 §B · §C metni, bayt bayt). iOS kurban dilimi (250 §L (4)) ve
  // 255'in bulduğu iOS ikizleri (`identity.piecesHeld` Localizable.stringsdict · `proving.correction.rate`
  // Proving.stringsdict) `sk`ye inince her satır KAPANDI diye kırmızıya düşer → sil.
  rehber: {
    'forge.tut.fail.burned.title': { tr: ['Kurban ve', 'Feda ve'] },
    'forge.tut.hero.desc': { tr: ['Aynı seviye kurban ve', 'Aynı seviye feda ve'] },
    'forge.tut.path.math.desc': { tr: ['aynı seviye kurban,', 'aynı seviye feda,'] },
    'forge.tut.rate.sacrifice.title': { tr: ['Aynı seviye kurban', 'Aynı seviye feda'] },
    'forge.tut.rate.sacrifice.desc': { tr: ['Tier tabanı kurban kabul', 'Tier tabanı feda kabul'] },
    'tier.tut.ancient.desc': { tr: ['Aynı seviye kurbanı +50', 'Aynı seviye feda +50'] },
    'tier.tut.rule.ancient.desc': {
      tr: ['Tier tabanı kurban yeter; aynı seviye kurbanı +50', 'Tier tabanı feda yeter; aynı seviye feda +50'],
    },
    'subsTut.premium.note': { tr: ['kurban etmek', 'feda etmek'] },
    // KARAR 99 (button = düğme · "buton" 0 · tuş yalnız klavye/aksiyon tuşu) — RN Blok 272 (Denetim 270
    // DENETIM-ROL-SOZU-2026-10-15 §B (b), metin bayt bayt). iOS L2 dilimi `sk`ye inince KAPANDI → sil.
    'forge.tut.gate.desc': {
      tr: [
        ['Reforge butonu ölü kalır', 'Reforge düğmesi ölü kalır'],
        // KARAR 105 e (aşağıdaki blok): «Refine Master» boşluklu
        ["RefineMaster'ın, eşyanın", "Refine Master'ın, eşyanın"],
        ["RefineMaster, Omegatsu'dan", "Refine Master, Omegatsu'dan"],
      ],
      en: [
        ['Your RefineMaster must', 'Your Refine Master must'],
        ['RefineMaster drops from', 'Refine Master drops from'],
      ],
    },
    'forge.tut.transparency.rate.desc': { tr: ['Reforge butonunun üstünde', 'Reforge düğmesinin üstünde'] },
    'tier.tut.rule.max.desc': { tr: ['Reforge butonu ölür', 'Reforge düğmesi ölür'] },
    'lfa.tut.chain.ulti.d': { tr: ['Sol tuş 1,9 sn parlar', 'Sol düğme 1,9 sn parlar'] },
    'lfa.tut.chain.omeg.d': { tr: ['sağ tuş parlar', 'sağ düğme parlar'] },
    'lfa.tut.flow.s2.d': { tr: ['Parlayan sol tuşa bas', 'Parlayan sol düğmeye bas'] },
    'lfa.tut.flow.s3.d': { tr: ['Sağ tuş parlar', 'Sağ düğme parlar'] },
    // KARAR 105 e (Master yazımı boşluklu tek biçim) — RN Blok 299 eki (Denetim 33 DENETIM-TR-ONAY-33-IOS-2026-10-15 §E-1;
    // iOS 296 `sk-ios-ad-296` 57e731e9 sözü, bayt bayt; `forge.tut.gate.desc` yukarıda). iOS 296 `sk`ye inince KAPANDI → sil.
    'forge.tut.gate.row.title': { en: ['RefineMaster level', 'Refine Master level'], tr: ['RefineMaster seviyesi', 'Refine Master seviyesi'] },
    'forge.tut.gate.title': { en: [': RefineMaster', ': Refine Master'], tr: [': RefineMaster', ': Refine Master'] },
    'tier.tut.rule.refinemaster.desc': {
      en: [
        ['Your RefineMaster must', 'Your Refine Master must'],
        ['Only RefineMaster itself', 'Only Refine Master itself'],
      ],
      tr: [
        ["RefineMaster'ın, eşyanın", "Refine Master'ın, eşyanın"],
        ["Yalnız RefineMaster'ın kendisi", "Yalnız Refine Master'ın kendisi"],
      ],
    },
    'tier.tut.rule.refinemaster.title': {
      en: ['RefineMaster gates every rung', 'Refine Master gates every rung'],
      tr: ['Her basamağı RefineMaster açar', 'Her basamağı Refine Master açar'],
    },
    // KARAR 103 (a) trade = işlem — RN Blok 272 eki 2 (Denetim 274 DENETIM-KARAR95-SAYIM-2026-10-15 §A I11/R9,
    // metin bayt bayt). iOS L1 dilimi (`sk-ios-feda-266`) `sk`ye inince KAPANDI → sil.
    'lfa.tutorial.hurts.i1.d': { tr: ['Trade kızardığındaki', 'İşlem kızardığındaki'] },
    // KARAR 104 (a) "aynı seviye feda" — iOS 266 02acfae6 sözü, bayt bayt (ek 7). iOS 266 `sk`ye inince KAPANDI → sil.
    'lfa.tut.forge.path.d': { tr: ['Eş-seviye feda', 'Aynı seviye feda'] },
    'tier.tut.rule.paragon.desc': { tr: ['Burada gerçek bir eş-seviye eşya yanar.', 'Burada aynı seviye gerçek bir eşya yanar.'] },
    // KARAR 110 b (drop = düşüş; aynı satırda item → eşya, KARAR 94) — RN Blok 320 (Denetim 316 DENETIM-ROL-SOZU-2-2026-10-16
    // §B (b), metin bayt bayt). iOS L1 dilimi (Blok 319) `sk`ye inince KAPANDI → sil.
    "lfa.tut.flow.s4.d": { tr: ["drop'ları topla", "düşüşleri topla"] },
    "lfa.tut.mech.odds.d": { tr: ["iyi drop şansı", "iyi düşüş şansı"] },
    "lfa.tut.mech.odds.t": { tr: ["Drop Şansını Besler", "Düşüş Şansını Besler"] },
    "lfa.tut.moves.drops.t": { tr: ["Drop'lar", "Düşüşler"] },
    "lfa.tut.nav.hub.sub": { tr: ["Streak Protokolü & drop analizi", "Streak Protokolü ve düşüş analizi"] },
    "lfa.tut.rates.ancient.t": { tr: ["Ancient drop — Ancient item", "Ancient düşüş — Ancient eşya"] },
    "lfa.tut.rates.basic.t": { tr: ["Basic drop — Gold", "Basic düşüş — Gold"] },
    "lfa.tut.rates.normal.t": { tr: ["Normal drop — Standard item", "Normal düşüş — Standard eşya"] },
    "lfa.tut.rates.paragon.t": { tr: ["Paragon drop — Paragon item", "Paragon düşüş — Paragon eşya"] },
    "lfa.tut.rates.primal.t": { tr: ["Primal drop — Primal Ancient item", "Primal düşüş — Primal Ancient eşya"] },
    "lfa.tut.rates.title": { tr: ["Drop Oranları", "Düşüş Oranları"] },
    "onboarding.point.streak.multiplies": { tr: ["zengin Omegatsu drop'u", "zengin Omegatsu düşüşü"] },
    "streak.tut.anticheat.3": { tr: ["Drop yine ödül verir", "Düşüş yine ödül verir"] },
    "streak.tut.drop.5": { tr: ["drop kilidi kombodan", "düşüş kilidi kombodan"] },
    "streak.tut.sec.drop": { tr: ["DROP ÇARPANI", "DÜŞÜŞ ÇARPANI"] },
    "streak.tut.tips.2": { tr: ["daha zengin drop", "daha zengin düşüş"] },
  },
  salon: {
    'identity.piecesHeld': { tr: ["Terminal'de takas et.", "Terminal'de al ve sat."] },
    // KARAR 103 (e) barter dışı "takas" 0 (yuva değişimi; iOS `item.swap` "Eşyayı değiştir") — Denetim 274 §A I18.
    'showcase.limit.full': { tr: ['Dolu — takas için', 'Dolu — değiştirmek için'] },
  },
  // KARAR 103 — RN Blok 272 eki 2 (Denetim 274 §A I2 · I3 · I17 · I9 · I10 · R8, metin bayt bayt). iOS L1 dilimi
  // `sk`ye inince (magaza `subs.p1xRule`: iOS 244 8519ff23 zaten «el değiştirir») KAPANDI → sil.
  ayarlar: {
    'settings.notif.topic.trade': { tr: ['Trade', 'İşlem'] },
    'notifications.primer.body': { tr: ['Sistem, Pazar, Trade,', 'Sistem, Pazar, İşlem,'] },
    'settings.graphics.preset.d.performance.4': { tr: ['okunurluk takas edilmez', 'okunurluktan ödün verilmez'] },
    // KARAR 110 f (dōjō tek yazım, EN) — RN Blok 320 (Denetim 316 §F (a)). iOS L1 (Blok 319) `sk`ye inince KAPANDI → sil.
    'settings.graphics.fps.60': { en: ['(dojo warp emblem', '(dōjō warp emblem'] },
  },
  lonca: {
    // KARAR 101 ("didn't settle" = tamamlanmadı) — onay 17 §D-5 (iOS B7 ile bayt bayt; iOS 266 inince KAPANDI → sil).
    'orders.mine.fault.cancel': { tr: ['Geri çekme tamamlanamadı', 'Geri çekme tamamlanmadı'] },
    'orderhub.feeds.line': { tr: ['Her zincir, her trade', 'Her zincir, her işlem'] },
    'orderhub.feeds.quiet': { tr: ['Her zincir, her trade', 'Her zincir, her işlem'] },
  },
  magaza: {
    'subs.p1xRule': { tr: ["scroll ve item'lar takas görür.", 'scroll ve eşyalar el değiştirir.'] },
    // KARAR 110 b (drop = düşüş; aynı satırda item → eşya, KARAR 94) — RN Blok 320 (Denetim 316 DENETIM-ROL-SOZU-2-2026-10-16
    // §B (b), metin bayt bayt). iOS L1 dilimi (Blok 319) `sk`ye inince KAPANDI → sil.
    "guide.drop.title": { tr: ["DROP SİSTEMİ", "DÜŞÜŞ SİSTEMİ"] },
    "purchase.drop.title": { tr: ["LASER FOCUS AGAIN DROP ORANLARI", "LASER FOCUS AGAIN DÜŞÜŞ ORANLARI"] },
  },
  defterler: {
    // KARAR 104 (a) "aynı seviye feda" — onay 17 §A #18 (iOS DÜZELT ile bayt bayt; Blok 255'in «eşit seviyeli bir feda»sının yerine).
    // iOS 224 tabanında hâlâ «kurban»; 266 «eşit seviyeli bir feda» yazar → o hâlde ÇAPA KAYBOLDU (yeniden ölç), onay 17 inince KAPANDI → sil.
    'proving.correction.rate': { tr: ['eşit seviyeli bir kurban ve', 'aynı seviye bir feda ve'] },
    // KARAR 110 b (drop = düşüş; aynı satırda item → eşya, KARAR 94) — RN Blok 320 (Denetim 316 DENETIM-ROL-SOZU-2-2026-10-16
    // §B (b), metin bayt bayt). iOS L1 dilimi (Blok 319) `sk`ye inince KAPANDI → sil.
    // + onay 40 A-5 (DENETIM-TR-ONAY-40-RN-2026-10-15; KARAR 57 skor · 91 düz kesme): Server `kota-doldu-hxp` + iOS DayLedger
    // düzelince KAPANDI → sil.
    "dayLedger.day.capFull.hxp": {
      tr: [
        ["Sanal $ ve drop etkilenmiyor", "Sanal $ ve düşüş etkilenmiyor"],
        ["ediyor: score, Sanal", "ediyor: skor, Sanal"],
        ["UTC’de açılıyor", "UTC'de açılıyor"],
      ],
    },
  },
  // KARAR 110 b (drop = düşüş) — RN Blok 320 (Denetim 316 §B (b), metin bayt bayt). iOS L1 (Blok 319) `sk`ye inince KAPANDI → sil.
  ilerleme: {
    "streak.drop.title": { tr: ["DROP ORANI — TABAN", "DÜŞÜŞ ORANI — TABAN"] },
    "streak.how.body": { tr: ["daha iyi drop.", "daha iyi düşüş."] },
    "streak.tut.anticheat.3": { tr: ["Drop yine ödül verir", "Düşüş yine ödül verir"] },
    "streak.tut.drop.5": { tr: ["drop kilidi kombodan", "düşüş kilidi kombodan"] },
    "streak.tut.sec.drop": { tr: ["DROP ÇARPANI", "DÜŞÜŞ ÇARPANI"] },
    "streak.tut.tips.2": { tr: ["daha zengin drop", "daha zengin düşüş"] },
  },
  sezon: {
    // + onay 40 A-6 (DENETIM-TR-ONAY-40-RN-2026-10-15; KARAR 57 run = koşu; tur = Clash turn). iOS aynası inince KAPANDI → sil.
    "highway.earn.capReached": {
      tr: [
        ["Sanal $ ve drop etkilenmiyor", "Sanal $ ve düşüş etkilenmiyor"],
        ["Turların sayılmaya", "Koşuların sayılmaya"],
      ],
    },
    "highway.earn.drop": { tr: ["LFA drop", "LFA düşüşü"] },
  },
  // KARAR 110 c (realize = sonuçlanmış; onay 40 D-3) — RN Blok 334. iOS `sk.m3.piyasa.board.bos` (c57542e9/1c6aec29) hâlâ
  // «GERÇEKLEŞEN»; iOS aynası inince KAPANDI → sil. Üretici `src/sk/piyasa/sozlesme/uret.mjs` (Blok 334'ten beri uygular).
  piyasa: {
    'sk.m3.piyasa.board.bos': { tr: ['BUGÜN GERÇEKLEŞEN İŞLEM YOK', 'BUGÜN SONUÇLANMIŞ İŞLEM YOK'] },
  },
  // KARAR 91 (düz kesme; onay 42 §C d) — RN Blok 334: Server `sefer.icerik.ts:357` (2bd2c66a) «LFA'da» düz; iOS `Sefer.strings`
  // hâlâ kıvrık. Server `sk`ye + iOS aynası inince KAPANDI → sil.
  sefer: {
    'sefer.empty': { tr: ['LFA\u2019da düşen', "LFA'da düşen"] },
  },
  // KAPANDI 10-08, iOS 59799879: rehber (onboarding.s1.position · streak.tut.streak.1) ·
  // ilerleme (6) · defterler (4) · kabuk (2) · uyanis (1) · sefer (3) — iOS kararları uyguladı.
  // KARAR 59 n (RN-tr-pano 10-08): çekmece BOARDS → TABLOLAR — KAPANDI: iOS b6 7ffed752 (tur 15) +
  // Server birlesim-7 `cekmece.json` d142a421 TABLOLAR yazıyor; kabuk tr.json artık iOS'tan düz gelir.
  // KAPANDI 10-09 (RN Blok 138), iOS 61efb4c0: ilerleme `daily.ch.rewardScale` (×%@ → %@) ·
  // `daily.ch.subtitle` (Tahta → Pano, KARAR 59 n) — iOS kararı uyguladı, satırlar silindi.
  // KARAR 62 b·c (RN-abonelik-dil 10-08): çarpan = sayı + ASCII x, sonda; × ve önde x yok;
  // TR ondalık virgül. Yeni metin iOS `sk-k6-birlesim-4` dizeleriyle BAYT EŞİT (I-K6-7);
  // iOS `sk`ye birleşince her satır KAPANDI diye kırmızıya düşer → sil.
  // KAPANDI 10-08 (RN Blok 99), iOS birlesim-6 4189979e — iOS kararı uyguladı, satırlar silindi:
  // uyanis (`uyanis.arcade.kat` ×%@ → %@ · `uyanis.kimlik.klavye.alt` 1.0x → 1,0x) · magaza
  // (`purchase.starter.item2/3` 3× → 3x) · salon (`fight.bout.bestChain` ×%d → %dx) · sefer (14: Streak 64,
  // chain → streak, tahta → tablo/pano 59 n) · rehber (9: Liderlik Tablosu 59 n, ×60 → 60x, 1× → 1x).
  // KAPANDI 10-09 (RN Blok 162), iOS 72a330b9 (Blok 150): sezon (4: `vip.guardrail` · `vip.perk.frame`
  // KARAR 59 n · `highway.earn.cap/double` KARAR 62) · defterler (8: `dayLedger.cap.counts` · `dayLedger.lore` ·
  // `kanit.channel.forge` · `kanit.cond.seal` · `kanit.gate.board` · `kanit.rule.seal` · `sicil.gate.board` ·
  // `sicil.rule.rank`) — iOS kararları uyguladı, satırlar silindi. Görünür oldu: üreteçler artık filo
  // env'indeki iOS ref'ini okuyor (`tools/jest/kardesRef.js`); önce sabit origin/sk okuyorlardı.
};

/**
 * KARAR 69 b·c (RN-kombo 10-08; 59 d): TR mekanik söz **kombo** — sayaç, cümle, ⓘ,
 * KOMBO KADEMESİ, Kombo Merdiveni, "+1 kombo". Tablo geneli: TR değerdeki her
 * combo / Combo / COMBO → kombo / Kombo / KOMBO; "kombo" artık Türkçe söz, ek önündeki
 * kesme kalkar (combo'yu → komboyu). İstisna 69 a: merdiven basamak unvanı
 * (`◇  COMBO  ◇`, `◇  HIGH COMBO  ◇`) iki dilde EN, dokunulmaz. EN değişmez, kod adı değişmez.
 * iOS TR'si bir tabloda artık combo taşımıyorsa → 🔴 KAPANDI: tabloyu listeden sil.
 */
// KAPANDI 10-08 (RN Blok 99), iOS birlesim-6 4189979e: ayarlar · lonca · magaza · rehber · salon TR'si combo taşımıyor.
// KAPANDI 10-09 (RN Blok 138), iOS 61efb4c0: ilerleme TR'si combo taşımıyor.
// KAPANDI 10-09 (RN Blok 162), iOS 72a330b9: defterler TR'si combo taşımıyor.
export const KOMBO_TABLOLARI = [];
const KOMBO_UNVAN = /[◇✦]\s+(?:HIGH )?COMBO\s+[◇✦]/g;
export const trKombo = metin => {
  const korunan = [];
  const ara = metin.replace(KOMBO_UNVAN, m => `\u0000${korunan.push(m) - 1}\u0000`);
  return ara
    .replace(/COMBO/g, 'KOMBO')
    .replace(/Combo/g, 'Kombo')
    .replace(/combo/g, 'kombo')
    .replace(/(kombo|KOMBO)'(?=[a-zçğıöşüA-ZÇĞİÖŞÜ])/gi, '$1')
    .replace(/\u0000(\d+)\u0000/g, (_, i) => korunan[Number(i)]);
};

/**
 * `tablolar` = { en: {...}, tr: {...} } (yerinde değişir). Döner: 🔴 iletileri
 * (boşsa temiz). Üretici iletileri basar ve `--dogrula`da kırmızıya düşer.
 */
export const ustuneUygula = (ad, tablolar) => {
  const sorun = [];
  for (const [anahtar, diller] of Object.entries(USTUNE[ad] ?? {})) {
    const durum = [];
    for (const [dil, parca] of Object.entries(diller)) {
      const t = tablolar[dil];
      if (!t || !(anahtar in t)) {
        sorun.push(`🔴 dil-ustune ${ad}/${dil}: "${anahtar}" tabloda yok`);
        continue;
      }
      // Tek parça `[eski, yeni]` ya da çok parça `[[eski, yeni], …]` (aynı değerde iki karar / iki geçiş).
      for (const [eski, yeni] of Array.isArray(parca[0]) ? parca : [parca]) {
        const deger = t[anahtar];
        if (deger.includes(eski)) {
          t[anahtar] = deger.replace(eski, yeni);
          durum.push('acik');
        } else if (deger.includes(yeni)) durum.push('kapali');
        else {
          sorun.push(`🔴 dil-ustune ${ad}/${dil}: "${anahtar}" çapası kayboldu — iOS metni değişti, yeniden ölç`);
          durum.push('kayip');
        }
      }
    }
    if (durum.length && durum.every(d => d === 'kapali')) {
      sorun.push(`🔴 dil-ustune ${ad}: "${anahtar}" KAPANDI — iOS kararı uyguladı, tools/dil-ustune.mjs'den sil`);
    }
  }
  if (KOMBO_TABLOLARI.includes(ad) && tablolar.tr) {
    let degisen = 0;
    for (const [anahtar, deger] of Object.entries(tablolar.tr)) {
      const yeni = trKombo(deger);
      if (yeni !== deger) {
        tablolar.tr[anahtar] = yeni;
        degisen += 1;
      }
    }
    if (degisen === 0) {
      sorun.push(`🔴 dil-ustune ${ad}/tr: KARAR 69 kombo KAPANDI — iOS TR'de combo kalmadı, KOMBO_TABLOLARI'ndan sil`);
    }
  }
  return sorun;
};
