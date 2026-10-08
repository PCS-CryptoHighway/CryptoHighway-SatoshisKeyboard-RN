/**
 * TR SAYI EKİ TABLOSU — iOS `tools/i18n/tr_sayi_eki_probe.swift` (a97b2142, Blok 106) BİREBİR:
 * her satır canlı TR şablonu (ya da yapısı) + gerçek argüman → oyuncunun okuyacağı metin.
 * 63 + 1 (çoğul yolu) = 64 iddia. Nöbet `tools/nobet/tr_sayi_eki.py` S1 bu dosyayı koşar ve sayar.
 */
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
  ["Tier %d'ye Ulaşıldı", [2], "Tier 2'ye Ulaşıldı"],
  ["Tier %d'ye Ulaşıldı", [3], "Tier 3'e Ulaşıldı"],
  ["Tier %d'ye Ulaşıldı", [6], "Tier 6'ya Ulaşıldı"],
  ["Slot %d'e Kuşan", [2], "Slot 2'ye Kuşan"],
  ["Slot %d'e Kuşan", [1], "Slot 1'e Kuşan"],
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
  ["Tier %1$d'desin · Tier %3$d'ye %2$d HXP.", [3, 120, 4], "Tier 3'tesin · Tier 4'e 120 HXP."],
  ["Tier %1$d'desin · Tier %3$d'ye %2$d HXP.", [6, 120, 7], "Tier 6'dasın · Tier 7'ye 120 HXP."],
  ["Tier %d'desin — zirve.", [9], "Tier 9'dasın — zirve."],
  // İyelik (-(s)I) — "M X'in N'i" kesir yapısı (footing.result.partial · highway.earn.usedA11y)
  ["%2$d parçanın %1$d'i kuruldu.", [2, 5], "5 parçanın 2'si kuruldu."],
  ["%2$d parçanın %1$d'i kuruldu.", [3, 5], "5 parçanın 3'ü kuruldu."],
  ["%2$d parçanın %1$d'i kuruldu.", [6, 9], "9 parçanın 6'sı kuruldu."],
  ["%1$@: bugün %3$d hakkın %2$d'i", ["Arena", 2, 5], "Arena: bugün 5 hakkın 2'si"],
  // İyelik + yönelme (-(s)InA) — fight.bout.answered
  ["%d vuruşun %d'ine karşılık verdin.", [5, 2], "5 vuruşun 2'sine karşılık verdin."],
  ["%d vuruşun %d'ine karşılık verdin.", [5, 3], "5 vuruşun 3'üne karşılık verdin."],
  ["%d vuruşun %d'ine karşılık verdin.", [9, 6], "9 vuruşun 6'sına karşılık verdin."],
  ["%d vuruşun %d'ine karşılık verdin.", [9, 9], "9 vuruşun 9'una karşılık verdin."],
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
  // İşaret ve sözcük
  ["GÜN %d'İ AL", [-3], "GÜN -3'Ü AL"],
  ["%@'den beri", ["Ekim"], "Ekim'den beri"],
  ["%@'den beri", ["Mayıs"], "Mayıs'tan beri"],
  // EN ve tanınmayan ek dokunulmaz
  ["CLAIM DAY %d", [3], "CLAIM DAY 3", 'en'],
  ["%@'s day %d'e", ["Bob", 2], "Bob's day 2'e", 'en'],
  ["%d'xyz", [3], "3'xyz"],
];

/** RN ekleri (iOS tablosunun dışında; mutasyon E7 "yüzler bin okunur" iOS tablosunda yaşıyordu — yüzlük sayı yoktu). */
const RN_EK: Iddia[] = [
    ["GÜN %d'İ AL", [100], "GÜN 100'Ü AL"],
    ["GÜN %d'İ AL", [300], "GÜN 300'Ü AL"],
    ["Tier %d'ye Ulaşıldı", [2000], "Tier 2000'e Ulaşıldı"],
];

describe('TR sayı eki — iOS tablosu', () => {
  it.each(TABLO)('%s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it.each(RN_EK)('RN: %s %j → %s', (sablon, args, beklenen, dil = 'tr') => {
    expect(sayiEkiBicimle(sablon, args, dil)).toBe(beklenen);
  });
  it('çoğul yolu: biçim nesnesi bozulmasın diye ek biçimlenmiş metinde düzeltilir', () => {
    expect(
      ciktiyiDuzelt("Pro yerini 12 gün tutuyor — Mayıs 2026'den beri.", "%1$@ yerini %2$#@days@ tutuyor — %3$@'den beri.", ['Pro', 12, 'Mayıs 2026'], 'tr'),
    ).toBe("Pro yerini 12 gün tutuyor — Mayıs 2026'dan beri.");
  });
  it('tablo boyu iOS ile aynı (63 + çoğul = 64)', () => {
    expect(TABLO.length).toBe(63);
  });
});
