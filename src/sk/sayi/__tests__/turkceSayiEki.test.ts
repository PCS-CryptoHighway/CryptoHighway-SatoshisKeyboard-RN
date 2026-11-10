/**
 * TR SAYI EKİ TABLOSU — iOS `tools/i18n/tr_sayi_eki_probe.swift` (1c68141c, Blok 117; ilk hâli a97b2142, Blok 106) BİREBİR:
 * her satır canlı TR şablonu (ya da yapısı) + gerçek argüman → oyuncunun okuyacağı metin.
 * 85 + 1 (çoğul yolu) = 86 iddia (RN Blok 120: ondalık + -ki 22 satır, `fight.bout.answered` konumlu sıra 4 satır). Nöbet `tools/nobet/tr_sayi_eki.py` S1 bu dosyayı koşar ve sayar.
 * RN Blok 126 ← iOS Blok 122 (ac30b063): `CANLI` = probe'un "Canlı şablonlar (Blok 122)" bölümü BİREBİR (78 satır) + çoğul
 * yolu 3 satır → 163 + 3 = 166 iddia (iOS ile aynı). RN Blok 138 ← iOS Blok 132 (61efb4c0): a11y sayaçları 8 satır → 171 + 3 = 174. RN Blok 157 ← iOS Blok 150 (72a330b9 ⊇ 143): relic kesri 2 satır → 173 + 3 = 176. RN X31 ← iOS 2a9a72b2: P12 `sonraVardi` 3 satır → 176 + 3 = 179. S6: RN TR tablolarındaki sayı+ekli HER şablon burada canlı dizesiyle
 * ≥ 3 iddia / ≥ 2 ek biçimiyle koşar; `daily.claimDay` 1–28. Nöbet iOS probe'unu makineyle karşılaştırır (RN ⊇ iOS).
 */
import * as fs from 'fs';
import * as path from 'path';
import { sayiEkiBicimle, ciktiyiDuzelt } from '../turkceSayiEki';

type Iddia = [string, Array<string | number>, string, ('tr' | 'en')?];

const TABLO: Iddia[] = [
  // Belirtme (-(y)I) — daily.claimDay "GÜN %d'İ AL" (büyük harf korunur)
  ["GÜN %d'İ AL", [1], "GÜN 1'İ AL"],
  ["GÜN %d'İ AL", [2], "GÜN 2'Yİ AL"],
  ["GÜN %d'İ AL", [3], "GÜN 3'Ü AL"],
  ["GÜN %d'İ AL", [4], "GÜN 4'Ü AL"],
  ["GÜN %d'İ AL", [5], "GÜN 5'İ AL"],
  ["GÜN %d'İ AL", [6], "GÜN 6'YI AL"],
  ["GÜN %d'İ AL", [7], "GÜN 7'Yİ AL"],
  ["GÜN %d'İ AL", [8], "GÜN 8'İ AL"],
  ["GÜN %d'İ AL", [9], "GÜN 9'U AL"],
  ["GÜN %d'İ AL", [10], "GÜN 10'U AL"],
  ["GÜN %d'İ AL", [20], "GÜN 20'Yİ AL"],
  ["GÜN %d'İ AL", [30], "GÜN 30'U AL"],
  ["GÜN %d'İ AL", [40], "GÜN 40'I AL"],
  ["GÜN %d'İ AL", [0], "GÜN 0'I AL"],
  // Yönelme (-(y)A) — pass.notif.tierUp · equip.toSlot · footing.locked.II
  ["Kademe %d'ye Ulaşıldı", [2], "Kademe 2'ye Ulaşıldı"],
  ["Kademe %d'ye Ulaşıldı", [3], "Kademe 3'e Ulaşıldı"],
  ["Kademe %d'ye Ulaşıldı", [6], "Kademe 6'ya Ulaşıldı"],
  ["Yuva %d'e Kuşan", [2], "Yuva 2'ye Kuşan"],
  ["Yuva %d'e Kuşan", [1], "Yuva 1'e Kuşan"],
  ["ilk %d'e girince", [100], "ilk 100'e girince"],
  ["ilk %d'e girince", [10], "ilk 10'a girince"],
  ["ilk %d'e girince", [25], "ilk 25'e girince"],
  ["ilk %d'e girince", [9], "ilk 9'a girince"],
  // Bulunma (-DA) — tally.locked · rift.nextKey · dojo.worn.locked (sertleşme)
  ["%1$d'DE", [3], "3'TE"],
  ["%1$d'DE", [5], "5'TE"],
  ["%1$d'DE", [6], "6'DA"],
  ["%1$d'DE", [10], "10'DA"],
  ["%1$d'DE", [1000], "1000'DE"],
  ["%1$d'DE", [1000000], "1000000'DA"],
  ["%1$d/%2$d RELIC · %3$d'TE AÇILIR", [1, 5, 2], "1/5 RELIC · 2'DE AÇILIR"],
  ["%1$d/%2$d RELIC · %3$d'TE AÇILIR", [1, 5, 4], "1/5 RELIC · 4'TE AÇILIR"],
  ["hat %1$d'de biter", [50], "hat 50'de biter"],
  ["hat %1$d'de biter", [40], "hat 40'ta biter"],
  // Ayrılma (-DAn) — daily.return.trackKept (ikinci argüman)
  ["Gün %d/%d'den devam", [3, 7], "Gün 3/7'den devam"],
  ["Gün %d/%d'den devam", [3, 30], "Gün 3/30'dan devam"],
  ["Gün %d/%d'den devam", [3, 4], "Gün 3/4'ten devam"],
  // Bulunma + 2. tekil (-DAsIn) ve yönelme — daily.nudge.momentum (konumlu)
  ["Kademe %1$d'desin · Kademe %3$d'ye %2$d HXP.", [3, 120, 4], "Kademe 3'tesin · Kademe 4'e 120 HXP."],
  ["Kademe %1$d'desin · Kademe %3$d'ye %2$d HXP.", [6, 120, 7], "Kademe 6'dasın · Kademe 7'ye 120 HXP."],
  ["Kademe %d'desin — zirve.", [9], "Kademe 9'dasın — zirve."],
  // İyelik (-(s)I) — "M X'in N'i" kesir yapısı (footing.result.partial · highway.earn.usedA11y)
  ["%2$d parçanın %1$d'i kuruldu.", [2, 5], "5 parçanın 2'si kuruldu."],
  ["%2$d parçanın %1$d'i kuruldu.", [3, 5], "5 parçanın 3'ü kuruldu."],
  ["%2$d parçanın %1$d'i kuruldu.", [6, 9], "9 parçanın 6'sı kuruldu."],
  ["%1$@: bugün %3$d hakkın %2$d'i", ["Arena", 2, 5], "Arena: bugün 5 hakkın 2'si"],
  // İyelik + yönelme (-(s)InA) — fight.bout.answered
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [2, 5], "5 vuruşun 2'sine karşılık verdin."],
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [3, 5], "5 vuruşun 3'üne karşılık verdin."],
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [6, 9], "9 vuruşun 6'sına karşılık verdin."],
  ["%2$d vuruşun %1$d'ine karşılık verdin.", [9, 9], "9 vuruşun 9'una karşılık verdin."],
  // Metin argümanı — saat (streak.dayBoundary), ay + yıl (subs.tenure.dayOne), yüzde (sk.ajan.likMesafesi)
  ["Gün %@'te kapanır", ["03:00"], "Gün 03:00'te kapanır"],
  ["Gün %@'te kapanır", ["21:00"], "Gün 21:00'de kapanır"],
  ["Gün %@'te kapanır", ["22:30"], "Gün 22:30'da kapanır"],
  ["Gün %@'te kapanır", ["00:00"], "Gün 00:00'da kapanır"],
  ["%@ yerini %@'den beri tutuyor", ["Pro", "Mayıs 2026"], "Pro yerini Mayıs 2026'dan beri tutuyor"],
  ["%@ yerini %@'den beri tutuyor", ["Pro", "Ekim 2025"], "Pro yerini Ekim 2025'ten beri tutuyor"],
  ["%%1'lik hareket marjın %%%@'si.", ["2"], "%1'lik hareket marjın %2'si."],
  ["%%1'lik hareket marjın %%%@'si.", ["10"], "%1'lik hareket marjın %10'u."],
  ["%%1'lik hareket marjın %%%@'si.", ["2,5"], "%1'lik hareket marjın %2,5'i."],
  ["%%1'lik hareket marjın %%%@'si.", ["1.000"], "%1'lik hareket marjın %1.000'i."],
  // Ondalık (iOS Blok 117): virgülden sonrası KENDİ sayısı — "1,00" sıfır, "2,50" elli; nokta binlik.
  ["%@'den sonra", ["1,00"], "1,00'dan sonra"],
  ["%@'den sonra", ["2,00"], "2,00'dan sonra"],
  ["%@'den sonra", ["0,00"], "0,00'dan sonra"],
  ["%@'den sonra", ["2,50"], "2,50'den sonra"],
  ["%@'den sonra", ["1,05"], "1,05'ten sonra"],
  ["%@'den sonra", ["3,10"], "3,10'dan sonra"],
  ["%@'den sonra", ["12,5"], "12,5'ten sonra"],
  ["%@'den sonra", ["1.000,00"], "1.000,00'dan sonra"],
  ["%@'den sonra", ["1.000,40"], "1.000,40'tan sonra"],
  ["%%%@'si", ["2,00"], "%2,00'ı"],
  ["%%%@'si", ["0,25"], "%0,25'i"],
  // -ki ünlü uyumuna girmez (iOS Blok 117): bulunma + ki, ilgi + ki; arkasındaki ek ki'nin i'sine uyar.
  ["%d'deki", [0], "0'daki"],
  ["%d'deki", [6], "6'daki"],
  ["%d'deki", [10], "10'daki"],
  ["%d'deki", [3], "3'teki"],
  ["%d'deki", [1000], "1000'deki"],
  ["%d'DEKİ", [6], "6'DAKİ"],
  ["%d'dekiler", [6], "6'dakiler"],
  ["%d'inki", [5], "5'inki"],
  ["%d'inki", [2], "2'ninki"],
  ["%d'inki", [6], "6'nınki"],
  ["%d'inki", [3], "3'ünki"],
  // İşaret ve sözcük
  ["GÜN %d'İ AL", [-3], "GÜN -3'Ü AL"],
  ["%@'den beri", ["Ekim"], "Ekim'den beri"],
  ["%@'den beri", ["Mayıs"], "Mayıs'tan beri"],
  // EN ve tanınmayan ek dokunulmaz
  ["CLAIM DAY %d", [3], "CLAIM DAY 3", 'en'],
  ["%@'s day %d'e", ["Bob", 2], "Bob's day 2'e", 'en'],
  ["%d'xyz", [3], "3'xyz"],
  // a11y ilerleme sayaçları (iOS Blok 132, 61efb4c0; RN Blok 138) — TalkBack "N of M" → TR "M X'in N'i"
  ["%2$d zincirin %1$d'i", [1, 12], "12 zincirin 1'i"],
  ["%2$d zincirin %1$d'i", [2, 12], "12 zincirin 2'si"],
  ["%2$d zincirin %1$d'i", [3, 12], "12 zincirin 3'ü"],
  ["%2$d zincirin %1$d'i", [6, 12], "12 zincirin 6'sı"],
  ["%2$d zincirin %1$d'i", [10, 12], "12 zincirin 10'u"],
  ["%2$d görevin %1$d'i toplandı", [1, 3], "3 görevin 1'i toplandı"],
  ["%2$d görevin %1$d'i toplandı", [2, 3], "3 görevin 2'si toplandı"],
  ["%2$d görevin %1$d'i toplandı", [3, 3], "3 görevin 3'ü toplandı"],
  // a11y.relics.owned (iOS Blok 143, RN Blok 157; onay 70 L3 KARAR 57 d): ekli kesir yazılmaz (A7); İngilizce
  // relic eksiz, ayrılma eki Türkçe sözde («içinden»), sayı eksiz — motor dokunmaz (iOS probe f43a8c76 aynası)
  ["%2$d relic içinden %1$d elde", [3, 5], "5 relic içinden 3 elde"],
  ["%2$d relic içinden %1$d elde", [6, 9], "9 relic içinden 6 elde"],
];

// Canlı şablonlar (Blok 122): TR tablolarındaki sayı+ekli HER şablon BİREBİR (iOS probe aynası; nöbet S6).
const CANLI: Iddia[] = [
  // daily.claimDay
  ["GÜN %d'İ AL", [11], "GÜN 11'İ AL"],
  ["GÜN %d'İ AL", [12], "GÜN 12'Yİ AL"],
  ["GÜN %d'İ AL", [13], "GÜN 13'Ü AL"],
  ["GÜN %d'İ AL", [14], "GÜN 14'Ü AL"],
  ["GÜN %d'İ AL", [15], "GÜN 15'İ AL"],
  ["GÜN %d'İ AL", [16], "GÜN 16'YI AL"],
  ["GÜN %d'İ AL", [17], "GÜN 17'Yİ AL"],
  ["GÜN %d'İ AL", [18], "GÜN 18'İ AL"],
  ["GÜN %d'İ AL", [19], "GÜN 19'U AL"],
  ["GÜN %d'İ AL", [21], "GÜN 21'İ AL"],
  ["GÜN %d'İ AL", [22], "GÜN 22'Yİ AL"],
  ["GÜN %d'İ AL", [23], "GÜN 23'Ü AL"],
  ["GÜN %d'İ AL", [24], "GÜN 24'Ü AL"],
  ["GÜN %d'İ AL", [25], "GÜN 25'İ AL"],
  ["GÜN %d'İ AL", [26], "GÜN 26'YI AL"],
  ["GÜN %d'İ AL", [27], "GÜN 27'Yİ AL"],
  ["GÜN %d'İ AL", [28], "GÜN 28'İ AL"],
  // footing.a11y.locked
  ["Kilitli. %1$@. %3$d parçanın %2$d'i.", ["Kale", 2, 9], "Kilitli. Kale. 9 parçanın 2'si."],
  ["Kilitli. %1$@. %3$d parçanın %2$d'i.", ["Kale", 3, 9], "Kilitli. Kale. 9 parçanın 3'ü."],
  ["Kilitli. %1$@. %3$d parçanın %2$d'i.", ["Kale", 6, 9], "Kilitli. Kale. 9 parçanın 6'sı."],
  // footing.locked.II
  ["II. dizilim haftalık tabloda ilk %d'e girince açılır.", [2], "II. dizilim haftalık tabloda ilk 2'ye girince açılır."],
  ["II. dizilim haftalık tabloda ilk %d'e girince açılır.", [3], "II. dizilim haftalık tabloda ilk 3'e girince açılır."],
  ["II. dizilim haftalık tabloda ilk %d'e girince açılır.", [6], "II. dizilim haftalık tabloda ilk 6'ya girince açılır."],
  ["II. dizilim haftalık tabloda ilk %d'e girince açılır.", [10], "II. dizilim haftalık tabloda ilk 10'a girince açılır."],
  // footing.result.partial
  ["%2$d parçanın %1$d'i kuruldu. %3$d yuva boş kaldı.", [2, 9, 1], "9 parçanın 2'si kuruldu. 1 yuva boş kaldı."],
  ["%2$d parçanın %1$d'i kuruldu. %3$d yuva boş kaldı.", [3, 9, 1], "9 parçanın 3'ü kuruldu. 1 yuva boş kaldı."],
  ["%2$d parçanın %1$d'i kuruldu. %3$d yuva boş kaldı.", [6, 9, 1], "9 parçanın 6'sı kuruldu. 1 yuva boş kaldı."],
  ["%2$d parçanın %1$d'i kuruldu. %3$d yuva boş kaldı.", [0, 9, 1], "9 parçanın 0'ı kuruldu. 1 yuva boş kaldı."],
  // hunt.compass.board
  ["Günlük tablo ilk %d'ye eşya öder. Sıran: %d.", [3, 4], "Günlük tablo ilk 3'e eşya öder. Sıran: 4."],
  ["Günlük tablo ilk %d'ye eşya öder. Sıran: %d.", [6, 4], "Günlük tablo ilk 6'ya eşya öder. Sıran: 4."],
  ["Günlük tablo ilk %d'ye eşya öder. Sıran: %d.", [10, 4], "Günlük tablo ilk 10'a eşya öder. Sıran: 4."],
  // daily.nudge.momentum
  ["Highway Pass'te Kademe %1$d'desin · Kademe %3$d'ye %2$d HXP.", [1, 50, 2], "Highway Pass'te Kademe 1'desin · Kademe 2'ye 50 HXP."],
  ["Highway Pass'te Kademe %1$d'desin · Kademe %3$d'ye %2$d HXP.", [3, 50, 4], "Highway Pass'te Kademe 3'tesin · Kademe 4'e 50 HXP."],
  ["Highway Pass'te Kademe %1$d'desin · Kademe %3$d'ye %2$d HXP.", [6, 50, 7], "Highway Pass'te Kademe 6'dasın · Kademe 7'ye 50 HXP."],
  ["Highway Pass'te Kademe %1$d'desin · Kademe %3$d'ye %2$d HXP.", [5, 50, 6], "Highway Pass'te Kademe 5'tesin · Kademe 6'ya 50 HXP."],
  // daily.nudge.top
  ["Kademe %d'desin — Highway Pass'in zirvesi.", [1], "Kademe 1'desin — Highway Pass'in zirvesi."],
  ["Kademe %d'desin — Highway Pass'in zirvesi.", [3], "Kademe 3'tesin — Highway Pass'in zirvesi."],
  ["Kademe %d'desin — Highway Pass'in zirvesi.", [6], "Kademe 6'dasın — Highway Pass'in zirvesi."],
  ["Kademe %d'desin — Highway Pass'in zirvesi.", [40], "Kademe 40'tasın — Highway Pass'in zirvesi."],
  // daily.return.trackKept
  ["Streak sıfırlandı. Parkur sıfırlanmadı — Gün %d/%d'den devam ediyorsun.", [5, 7], "Streak sıfırlandı. Parkur sıfırlanmadı — Gün 5/7'den devam ediyorsun."],
  ["Streak sıfırlandı. Parkur sıfırlanmadı — Gün %d/%d'den devam ediyorsun.", [5, 4], "Streak sıfırlandı. Parkur sıfırlanmadı — Gün 5/4'ten devam ediyorsun."],
  ["Streak sıfırlandı. Parkur sıfırlanmadı — Gün %d/%d'den devam ediyorsun.", [5, 6], "Streak sıfırlandı. Parkur sıfırlanmadı — Gün 5/6'dan devam ediyorsun."],
  ["Streak sıfırlandı. Parkur sıfırlanmadı — Gün %d/%d'den devam ediyorsun.", [5, 30], "Streak sıfırlandı. Parkur sıfırlanmadı — Gün 5/30'dan devam ediyorsun."],
  // dojo.worn.locked
  ["%1$d/%2$d RELIC · %3$d'TE AÇILIR", [1, 5, 6], "1/5 RELIC · 6'DA AÇILIR"],
  ["%1$d/%2$d RELIC · %3$d'TE AÇILIR", [1, 5, 10], "1/5 RELIC · 10'DA AÇILIR"],
  // equip.toSlot
  ["Yuva %d'e Kuşan", [3], "Yuva 3'e Kuşan"],
  ["Yuva %d'e Kuşan", [6], "Yuva 6'ya Kuşan"],
  // fight.bout.answered
  ["%2$d vuruşun %1$d'ine karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı.", [2, 9], "9 vuruşun 2'sine karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı."],
  ["%2$d vuruşun %1$d'ine karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı.", [3, 9], "9 vuruşun 3'üne karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı."],
  ["%2$d vuruşun %1$d'ine karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı.", [6, 9], "9 vuruşun 6'sına karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı."],
  ["%2$d vuruşun %1$d'ine karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı.", [9, 9], "9 vuruşun 9'una karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı."],
  ["%2$d vuruşun %1$d'ine karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı.", [0, 9], "9 vuruşun 0'ına karşılık verdin. Kapı açık kalır — hiçbir yuva yanmadı."],
  // highway.earn.usedA11y
  ["%1$@: bugün %3$d hakkın %2$d'i", ["Quest", 3, 9], "Quest: bugün 9 hakkın 3'ü"],
  ["%1$@: bugün %3$d hakkın %2$d'i", ["Quest", 6, 9], "Quest: bugün 9 hakkın 6'sı"],
  // rift.nextKey
  ["SONRAKİ ANAHTAR %d'DE", [1], "SONRAKİ ANAHTAR 1'DE"],
  ["SONRAKİ ANAHTAR %d'DE", [3], "SONRAKİ ANAHTAR 3'TE"],
  ["SONRAKİ ANAHTAR %d'DE", [6], "SONRAKİ ANAHTAR 6'DA"],
  ["SONRAKİ ANAHTAR %d'DE", [40], "SONRAKİ ANAHTAR 40'TA"],
  // sk.ajan.likMesafesi — X119: «marjın» → «teminatın» (Onay 268 B; iOS probe 3581d767 aynası)
  ["%@ kaldıraçla likidasyon girişten yaklaşık %%%@ uzakta; %%1'lik hareket teminatın %%%@'si.", ["10x", "9,5", "10"], "10x kaldıraçla likidasyon girişten yaklaşık %9,5 uzakta; %1'lik hareket teminatın %10'u."],
  ["%@ kaldıraçla likidasyon girişten yaklaşık %%%@ uzakta; %%1'lik hareket teminatın %%%@'si.", ["10x", "9,5", "20"], "10x kaldıraçla likidasyon girişten yaklaşık %9,5 uzakta; %1'lik hareket teminatın %20'si."],
  ["%@ kaldıraçla likidasyon girişten yaklaşık %%%@ uzakta; %%1'lik hareket teminatın %%%@'si.", ["10x", "9,5", "2,50"], "10x kaldıraçla likidasyon girişten yaklaşık %9,5 uzakta; %1'lik hareket teminatın %2,50'si."],
  ["%@ kaldıraçla likidasyon girişten yaklaşık %%%@ uzakta; %%1'lik hareket teminatın %%%@'si.", ["10x", "9,5", "6"], "10x kaldıraçla likidasyon girişten yaklaşık %9,5 uzakta; %1'lik hareket teminatın %6'sı."],
  // streak.dayBoundary.voice
  ["Streak günü senin saatinle %@'te kapanır", ["03:00"], "Streak günü senin saatinle 03:00'te kapanır"],
  ["Streak günü senin saatinle %@'te kapanır", ["06:00"], "Streak günü senin saatinle 06:00'da kapanır"],
  ["Streak günü senin saatinle %@'te kapanır", ["21:00"], "Streak günü senin saatinle 21:00'de kapanır"],
  // subs.tenure.dayOne
  ["%@ yerini %@'den beri tutuyor — ilk gün.", ["Pro", "Ocak 2025"], "Pro yerini Ocak 2025'ten beri tutuyor — ilk gün."],
  ["%@ yerini %@'den beri tutuyor — ilk gün.", ["Pro", "Mayıs 2026"], "Pro yerini Mayıs 2026'dan beri tutuyor — ilk gün."],
  ["%@ yerini %@'den beri tutuyor — ilk gün.", ["Pro", "Ekim"], "Pro yerini Ekim'den beri tutuyor — ilk gün."],
  ["%@ yerini %@'den beri tutuyor — ilk gün.", ["Pro", "Mart"], "Pro yerini Mart'tan beri tutuyor — ilk gün."],
  // tally.a11y.ceiling
  ["hat %1$d'de biter, sayım bitmez", [1], "hat 1'de biter, sayım bitmez"],
  ["hat %1$d'de biter, sayım bitmez", [3], "hat 3'te biter, sayım bitmez"],
  ["hat %1$d'de biter, sayım bitmez", [6], "hat 6'da biter, sayım bitmez"],
  // tally.a11y.knot.locked
  ["%1$@, kilitli, %2$d'de", ["Düğüm", 1], "Düğüm, kilitli, 1'de"],
  ["%1$@, kilitli, %2$d'de", ["Düğüm", 3], "Düğüm, kilitli, 3'te"],
  ["%1$@, kilitli, %2$d'de", ["Düğüm", 6], "Düğüm, kilitli, 6'da"],
  // I-P12a-1 · `sk.train.p12.sonraVardi` (Server S-P12-1, Onay 226 A-7): %3$@ yalnız TP/SL alır (pilot `lh.after`);
  // yardımcı «TP'ye · SL'ye» baytını korur. Sayı satırı yardımcının bu şablonda eki gerçekten yeniden kurduğunu sınar.
  // RN X31 ← iOS 2a9a72b2 probe (Train dil tablosu P12 anahtarını taşıyınca S6 canlı şablon oldu).
  ["Tur %1$@: %2$@ fiyatından elle kapandı; fiyat %4$@ sonra %3$@'ye vardı.", ["3", "76.006,11", "TP", "12 dk"], "Tur 3: 76.006,11 fiyatından elle kapandı; fiyat 12 dk sonra TP'ye vardı."],
  ["Tur %1$@: %2$@ fiyatından elle kapandı; fiyat %4$@ sonra %3$@'ye vardı.", ["7", "75.910,02", "SL", "4 dk"], "Tur 7: 75.910,02 fiyatından elle kapandı; fiyat 4 dk sonra SL'ye vardı."],
  ["Tur %1$@: %2$@ fiyatından elle kapandı; fiyat %4$@ sonra %3$@'ye vardı.", ["3", "76.006,11", "76.425,79", "12 dk"], "Tur 3: 76.006,11 fiyatından elle kapandı; fiyat 12 dk sonra 76.425,79'a vardı."],
  // tally.ceiling
  ["HAT %1$d'DE BİTER. SAYIM BİTMEZ.", [1], "HAT 1'DE BİTER. SAYIM BİTMEZ."],
  ["HAT %1$d'DE BİTER. SAYIM BİTMEZ.", [3], "HAT 3'TE BİTER. SAYIM BİTMEZ."],
  ["HAT %1$d'DE BİTER. SAYIM BİTMEZ.", [6], "HAT 6'DA BİTER. SAYIM BİTMEZ."],
];

/** Çoğul (stringsdict) yolu: [biçimlenmiş metin, canlı şablon, argüman, beklenen] — iOS `bakCogul`. */
const COGUL: Array<[string, string, Array<string | number>, string]> = [
    ["Pro yerini 12 gün tutuyor — Mayıs 2026'den beri.", "%1$@ yerini %2$#@days@ tutuyor — %3$@'den beri.", ["Pro", 12, "Mayıs 2026"], "Pro yerini 12 gün tutuyor — Mayıs 2026'dan beri."],
    ["Pro yerini 1 gün tutuyor — Ocak 2025'den beri.", "%1$@ yerini %2$#@days@ tutuyor — %3$@'den beri.", ["Pro", 1, "Ocak 2025"], "Pro yerini 1 gün tutuyor — Ocak 2025'ten beri."],
    ["Pro yerini 40 gün tutuyor — Ekim'den beri.", "%1$@ yerini %2$#@days@ tutuyor — %3$@'den beri.", ["Pro", 40, "Ekim"], "Pro yerini 40 gün tutuyor — Ekim'den beri."],
];

/** RN ekleri (iOS tablosunun dışında; mutasyon E7 "yüzler bin okunur" iOS tablosunda yaşıyordu — yüzlük sayı yoktu). */
const RN_EK: Iddia[] = [
    ["GÜN %d'İ AL", [100], "GÜN 100'Ü AL"],
    ["GÜN %d'İ AL", [300], "GÜN 300'Ü AL"],
    ["Kademe %d'ye Ulaşıldı", [2000], "Kademe 2000'e Ulaşıldı"],
];

/** RN'nin canlı TR tabloları (`src/` altında `tr.json` · `*.tr.json`): sayı+ekli şablonlar [dosya, anahtar, değer] — nöbet S6 ile aynı süzgeç. */
const SRC = path.resolve(__dirname, '../../..');
const SAYI_EKI = /%(?:\d+\$)?[-+ 0#']*\d*(?:\.\d+)?(?:hh|h|ll|l|q|z|t|j)?[@dDiuUxXoOfFeEgGcCsSpaA]['’][A-Za-zÇĞİÖŞÜçğıöşü]/;
const EK_ISARETI = /['’]([A-Za-zÇĞİÖŞÜçğıöşü]+)/g;
const trTablolari = (dizin: string): string[] =>
  fs.readdirSync(dizin, { withFileTypes: true }).flatMap(g => {
    const yol = path.join(dizin, g.name);
    if (g.isDirectory()) return g.name === '__tests__' || g.name === 'node_modules' ? [] : trTablolari(yol);
    return g.name === 'tr.json' || g.name.endsWith('.tr.json') ? [yol] : [];
  });
const duzlestir = (o: unknown, on: string, cikti: Array<[string, string]>): void => {
  if (typeof o === 'string') cikti.push([on, o]);
  else if (Array.isArray(o)) o.forEach((v, i) => duzlestir(v, `${on}[${i}]`, cikti));
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => duzlestir(v, on ? `${on}.${k}` : k, cikti));
};
const CANLI_SABLONLAR: Array<[string, string, string]> = trTablolari(SRC).flatMap(dosya => {
  const satirlar: Array<[string, string]> = [];
  duzlestir(JSON.parse(fs.readFileSync(dosya, 'utf8')), '', satirlar);
  return satirlar.filter(([, v]) => SAYI_EKI.test(v)).map(([k, v]): [string, string, string] => [path.relative(SRC, dosya), k, v]);
});
const satirlari = (sablon: string): Array<[Array<string | number>, string]> => [
  ...[...TABLO, ...CANLI].filter(([s, , , dil = 'tr']) => s === sablon && dil === 'tr').map(([, a, b]): [Array<string | number>, string] => [a, b]),
  ...COGUL.filter(([, s]) => s === sablon).map(([, , a, b]): [Array<string | number>, string] => [a, b]),
];

describe('TR sayı eki — iOS tablosu', () => {
  it.each(TABLO)('%s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it.each(CANLI)('canlı: %s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it.each(RN_EK)('RN: %s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it.each(COGUL)('çoğul yolu: biçim nesnesi bozulmasın diye ek biçimlenmiş metinde düzeltilir — %s', (metin, sablon, args, beklenen) => {
    expect(ciktiyiDuzelt(metin, sablon, args, 'tr')).toBe(beklenen);
  });
  it('tablo boyu iOS ile aynı (176 + çoğul 3 = 179; iOS 2a9a72b2 probe)', () => {
    expect(TABLO.length + CANLI.length).toBe(176);
    expect(COGUL.length).toBe(3);
  });
});

describe('TR sayı eki — S6 canlı şablon (RN Blok 126 ← iOS Blok 122)', () => {
  it('vakum: RN TR tablolarında ≥ 10 sayı+ekli şablon', () => {
    expect(CANLI_SABLONLAR.length).toBeGreaterThanOrEqual(10);
  });
  it.each(CANLI_SABLONLAR)('%s · %s: canlı dize tabloda birebir, ≥ 3 iddia, ≥ 2 ek biçimi', (_dosya, anahtar, canli) => {
    const satir = satirlari(canli);
    expect(satir.length).toBeGreaterThanOrEqual(anahtar === 'daily.claimDay' ? 28 : 3);
    expect(new Set(satir.map(([, b]) => [...b.matchAll(EK_ISARETI)].map(m => m[1]).join('|'))).size).toBeGreaterThanOrEqual(2);
    for (const [args, beklenen] of satir) expect(sayiEkiBicimle(canli, args, 'tr')).toBe(beklenen);
  });
  it('daily.claimDay: Daily Return döngüsünün 28 gününün hepsi canlı dizeyle', () => {
    const canli = CANLI_SABLONLAR.find(([, k]) => k === 'daily.claimDay')?.[2] ?? '';
    const gunler = new Set(satirlari(canli).map(([a]) => a[0]));
    expect(Array.from({ length: 28 }, (_, i) => i + 1).filter(g => !gunler.has(g))).toEqual([]);
  });
});
