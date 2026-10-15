/**
 * R-K6b sayı dökümü — ekranın ÇAĞIRDIĞI gerçek fonksiyonlardan EN/TR (KARAR 52 i · 62).
 *
 * Kare ölçülemediğinde (oturum ister / emülatör yok) kanıt bu dosyadır:
 * `sayilar-en-tr.txt` aynı girdinin iki dildeki çıktısını taşır. Normal koşuda
 * test dosyayı yeniden üretip diskteki ile KARŞILAŞTIRIR (kayma = kırmızı);
 * `SK_DOKUM=1` dosyayı yazar.
 */
jest.mock('../../src/hook/profile/profile.hook', () => ({ useProfile: () => ({}), useWallet: () => ({}) }));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({ useUserItem: () => ({}) }));
jest.mock('../../src/hook/notification.hook', () => ({ useUnreadCount: () => ({}) }));
jest.mock('../../src/providers/WebSocketProvider/WebSocketProvider', () => ({ useWebSocket: () => ({}) }));

import * as fs from 'fs';
import * as path from 'path';
import { kisaSayi as loncaKisa } from '../../src/sk/ekranlar/lonca/bicim';
import { kesin as sezonKesin, kisaSayi as sezonKisa } from '../../src/sk/ekranlar/sezon/bicim';
import { kisaSayi as magazaKisa, miktarBicimi, paketIcerikSatiri } from '../../src/sk/ekranlar/magaza/kurallar';
import { tumZamanSkoru } from '../../src/sk/ekranlar/ayarlar/kurallar';
import { carpanMetni as gunlukCarpan, oranMetni as dropOrani } from '../../src/sk/ekranlar/ilerleme/kurallar';
import { kesinPara } from '../../src/sk/ekranlar/defterler/ortak/bicim';
import { oranYazisi } from '../../src/sk/ekranlar/defterler/proving/ProvingEkrani';
import { tamSayi as salonTam } from '../../src/sk/ekranlar/salon/dil';
import { komboAfisi } from '../../src/sk/ekranlar/salon/dovus';
import { carpan as seferCarpan, tamSayi as seferTam } from '../../src/sk/ekranlar/sefer/cekirdek';
import { oranTeminati } from '../../src/sk/terminal/makine';
import { adetMetni } from '../../src/sk/kabuk/ustBarOzeti';
import { kaldiracTamMetni, oranMetni, sayiDizesiMetni, type SayiDili } from '../../src/sk/sayi/sayi';

type Satir = [yuzey: string, girdi: string, yaz: (d: SayiDili) => string];
const SATIRLAR: Satir[] = [
  ['Lonca · Order Hub katkı puanı', '1500', d => loncaKisa(1500, d)],
  ['Lonca · Vanguard puanı', '1999999', d => loncaKisa(1_999_999, d)],
  ['Sezon · HXP çubuğu', '390 / 1000', d => `${sezonKesin(390, d)} / ${sezonKesin(1000, d)} HXP`],
  ['Sezon · VIP ödenek', '2500', d => `+${sezonKesin(2500, d)} Gold`],
  ['Sezon · etkinlik skoru', '22590', d => sezonKisa(22_590, d)],
  ['Mağaza · Gold kademesi', '25000', d => `${miktarBicimi(25_000, d)} GOLD`],
  ['Mağaza · paket içeriği', '5000 + 3 scroll', d => paketIcerikSatiri(5000, [{ itemCode: 'REFINEMENT_BOOST_SCROLL', quantity: 3, name: 'Boost Scroll' }], d)], // KARAR 105: ad sunucudan (Server 290 `itemsJson[].name`)
  ['Mağaza · VIP puanı', '747394027310', d => magazaKisa(747_394_027_310, d)],
  ['Ayarlar · tüm zaman skoru', '2500', d => tumZamanSkoru('2500', d)],
  ['İlerleme · drop oranı (Normal)', '0.0999', d => dropOrani(0.0999, d)],
  ['İlerleme · drop oranı (Basic)', '1.0', d => dropOrani(1.0, d)],
  ['İlerleme · Daily çarpanı', '0.5', d => gunlukCarpan(0.5, d)],
  ['Defterler · Proving eşik fiyatı', '"2400"', d => kesinPara('2400', d)],
  ['Defterler · Proving gösterilen oran', '"26.1250"', d => oranYazisi('26.1250', d)],
  ['Defterler · Kayıt Salonu gücü', '20', d => kaldiracTamMetni(20, d)],
  ['Salon · vitrin bakiyesi', '2500', d => `${salonTam(2500, d)} Gold`],
  ['Salon · dövüş kombosu', '12', () => komboAfisi(12) ?? ''],
  ['Sefer · Streak çarpanı', '170 (yüz tabanlı)', d => seferCarpan(170, d)],
  ['Hunt · zincir hedefi', '250000', d => seferTam(250_000, d)],
  ['Terminal · teminat çipi etiketi', '10', d => oranMetni(10, d)],
  ['Terminal · teminat alanı (MARGIN)', 'bakiye 1000000 P1X · %10', d => oranTeminati('1000000', 0.1, d) ?? ''],
  ['Üst bar · Gold', '12500', d => adetMetni(12_500, d)],
  ['Coin miktarı (dize)', '"1234.56789012"', d => sayiDizesiMetni('1234.56789012', d)],
];

const DOSYA = path.join(__dirname, 'sayilar-en-tr.txt');
const uret = (): string => {
  const g = (s: string, n: number) => s + ' '.repeat(Math.max(1, n - [...s].length));
  const satirlar = SATIRLAR.map(([y, girdi, yaz]) => `${g(y, 38)}${g(girdi, 26)}${g(yaz('en'), 34)}${yaz('tr')}`);
  return [
    '# R-K6b · gerçek fonksiyon çıktısı (KARAR 52 i · 62). U+00A0 görünmez boşluktur (TR kısa sayı harfinden önce).',
    `${g('YÜZEY', 38)}${g('GİRDİ', 26)}${g('EN', 34)}TR`,
    ...satirlar,
    '',
  ].join('\n');
};

test('döküm = gerçek fonksiyonların bugünkü çıktısı', () => {
  const metin = uret();
  if (process.env.SK_DOKUM === '1') fs.writeFileSync(DOSYA, metin);
  expect(fs.readFileSync(DOSYA, 'utf8')).toBe(metin);
});
