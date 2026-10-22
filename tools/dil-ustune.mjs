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
  // KAPANDI 10-23 (RN Blok 402), iOS `sk` d3d45916 (415 sefer aynası ← Server 400 25e3e010): sefer `sefer.reject.bought`
  // «Satın alınmış teçhizat …» (KARAR 120 b A4, onay 90) — iOS aynı bayt, üreteç --dogrula 🟢 — silindi. Bayt `soz_402` R1 + R1b.
  // KAPANDI 10-22 (Birleşim 1022-R), kaynak iOS `sk-birlesim-1022` 71c8b062 (iOS 266 · 319 L1 · L2 · onay 17/40 sk'ye
  // birleşimde): rehber 16 (KARAR 96 feda 8 · KARAR 99 düğme 6 · KARAR 104 a aynı seviye feda 2) · defterler 2
  // (`proving.correction.rate` KARAR 104 a · `dayLedger.day.capFull.hxp` KARAR 110 b + onay 40 A-5) — iOS aynı bayt,
  // üreteç --dogrula 🟢 — silindi (rehber ve defterler bölümü boşaldı).
  // KAPANDI 10-16 (RN Blok 357), kaynak iOS `origin/sk-ios-kesme-317` b46e3e51: rehber `Get Started` «Başla» (KARAR 92; iOS
  // e40a2b72 sen dili) · lonca `orders.mine.fault.cancel` «Geri çekme tamamlanmadı» (KARAR 101; iOS 4309252e) — iOS aynı bayt,
  // üreteç --dogrula 🟢 — silindi (lonca bölümü boşaldı).
  // KAPANDI 10-16 (RN Blok 350), kaynak iOS `origin/sk-ios-kesme-317` a250a961: lonca `orderhub.feeds.line` · `orderhub.feeds.quiet`
  // («Her zincir, her işlem», KARAR 103 a) · ayarlar `settings.notif.topic.trade` «İşlem» · `notifications.primer.body` «Sistem, Pazar,
  // İşlem,» (KARAR 103 b; iOS f5ca358c/a784c7e6/672ec061 aynı bayt) silindi · rehber `lfa.tutorial.hurts.i1.d` «İşlem kızardığındaki» parçası
  // AŞILDI: iOS 012329eb onay 50 B-2 «Pozisyon kızardığındaki» (KARAR 57) yazar → çapa kayboldu, parça silindi, RN iOS baytını alır.
  // KAPANDI 10-16 (onay 47/48 sonrası, RN), kaynak iOS `origin/sk-ios-kesme-317` 6e3e79c9 (c7214706 «4 guide rows to RN 343
  // bytes» · ed93cda4 KARAR 103 e): magaza `guide.forge.i1/i4` · `guide.subs.i2/i3` (KARAR 94 item = eşya, Blok 343) ·
  // ayarlar `settings.graphics.preset.d.performance.4` («okunurluktan ödün verilmez») · salon `identity.piecesHeld` («al ve sat») ·
  // `showcase.limit.full` («değiştirmek için») — iOS aynı bayt, üreteç --dogrula 🟢 — silindi. Onaylı metin `esya_rn`
  // E10 `ONAY_343` çivisinde bayt bayt kalır (onay 48).
  // KAPANDI 10-16 (RN Blok 343), kaynak iOS `origin/sk-ios-kesme-317` 0a89b667 (iOS 319 L1 + 296 + 317/334 aynaları) — 35 satır
  // silindi: ilerleme 6 + rehber 16 + magaza 2 + sezon 1 (KARAR 110 b düşüş) · rehber 5 (KARAR 105 e Refine Master) · magaza
  // `subs.p1xRule` (KARAR 103) · ayarlar `settings.graphics.fps.60` (110 f dōjō) · sezon `highway.earn.capReached` (onay 40 A-6) ·
  // piyasa `sk.m3.piyasa.board.bos` (110 c, Blok 334) · sefer `sefer.empty` (KARAR 91, Blok 334). Onaylı metinler `esya_rn`
  // E7 `ONAY_320` / E8 `ONAY_334` çivisinde bayt bayt kalır.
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
