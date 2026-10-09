/**
 * TRUE MIND çipinin yolu (Blok 147) — iOS `SKRayKoku.trueMindCipasi`: ayrı ekran açmaz,
 * Activity'deki karta kayar. Kesin karanlıkta (son okuma `available: false`) dürüst boş kök.
 */
import { rnHedefi } from '../../src/sk/kabuk/yol';
import { BOS_KOK_ROTASI } from '../../src/sk/ekranlar/kayit';
import { tmeKapisiniYaz } from '../../src/sk/ekranlar/salon/durum';
import { TRUE_MIND_CIPASI } from '../../src/sk/ekranlar/aktivite/trueMind';

it('okunmadı → Activity + "trueMind" çıpası · açık → aynı · karanlık → boş kök (kapalı)', () => {
  expect(rnHedefi('trueMind')).toEqual(expect.objectContaining({ rota: 'Activity', params: { cipa: TRUE_MIND_CIPASI } }));
  tmeKapisiniYaz({ available: true });
  expect(rnHedefi('trueMind')).toEqual(expect.objectContaining({ rota: 'Activity', params: { cipa: TRUE_MIND_CIPASI } }));
  tmeKapisiniYaz({ available: false });
  expect(rnHedefi('trueMind')).toEqual(expect.objectContaining({ rota: BOS_KOK_ROTASI, params: { yol: 'trueMind', durum: 'kapali' } }));
});
