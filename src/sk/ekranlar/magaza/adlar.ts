/**
 * Mağaza ekranlarının yığın adları (A-16) — İMPORTSUZ modül.
 *
 * Neden ayrı: ad ekran dosyasında dursaydı, ekran kayıttan önce yüklendiğinde
 * (ekran → kabuk/yol → kayit → rotalar → ekran) döngü adı `undefined`
 * yakalıyordu (`kayit-uctan-uca.test` yükleme sırası testi, ölçüldü). Ad
 * A-13 önerisiyle `Sk<Grup><Ekran>`; bütün SK yığınlarında tek.
 */
export const MAGAZA_ROTASI = 'SkMagazaVitrin';
export const ABONELIK_DURUMU_ROTASI = 'SkMagazaUyelik';
