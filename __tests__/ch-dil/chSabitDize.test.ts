/**
 * CH Classic: oyuncuya görünen sabit dize kalmaz (RN-ch-dil 2026-10-08).
 * Tarayıcı ve kapsam: `tools/ch-dil/sabitDize.ts`.
 *
 * Taban (cc22641): TR sızıntısı 90 satır / 11 dosya (EN oyuncu Türkçe okur:
 * LFA "Nasıl Oynanır?" üç sayfa, Cüzdan Barbell, LFA Equipment, item
 * açıklamaları, son işlem kartı, form/push geri düşüşü); EN sızıntısı
 * 331 / 88 dosya (TR oyuncu İngilizce okur: TP/SL sayfası, kart etiketleri,
 * Pro derinlik/emir defteri, Satış geçmişi diyaloğu …).
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { dosyaTara, hepsiniTara, kapsamDosyalari, KOK } from '../../tools/ch-dil/sabitDize';

const OZ_ORNEK = `
import { Text, Alert } from 'react-native';
export const A = ({ t, x }: any) => (
  <>
    <Text>Nasıl Oynanır?</Text>
    <Text>Total Balance</Text>
    <Text>{t('walletScreen.title')}</Text>
    <Text>{x === 'up' ? t('a') : t('b')}</Text>
    <Text>{x ? 'Gizle' : 'Show'}</Text>
    {/* RN 428 (KARAR 122 c): COMBO artık kanonik değil (TR KOMBO) → yakalanır; OVERLOAD kanonik kalır. */}
    <Text>COMBO</Text>
    <Text>OVERLOAD</Text>
    <Text>⚡ CPS</Text>
    <Button title="Save" color="#FFFFFF" />
    {/* Yorum: görünmez */}
  </>
);
const s = { label: 'Cancel', key: 'auth.user_not_found', name: 'Fire' };
Alert.alert('Error', 'Failed');
console.log('Kullanıcı giriş yapıyor');
const statusLabel = x === 'A' ? 'Accepted' : 'Rejected';
const DEFAULT_TITLE: LeaderboardTitle = 'wallet';
const m = { get lockMessage() { return 'Soon here'; } };
`;

describe('CH sabit dize (TR ↔ EN sızıntısı)', () => {
  it('tarayıcı kör değil: kapsam ve öz-örnek', () => {
    expect(kapsamDosyalari().length).toBeGreaterThan(400);
    const l = dosyaTara('ornek.tsx', OZ_ORNEK);
    expect(l.filter(s => s.tur === 'tr').map(s => s.metin)).toEqual(['Nasıl Oynanır?', 'Gizle']);
    expect(l.filter(s => s.tur === 'en').map(s => s.metin)).toEqual(['Total Balance', 'Show', 'COMBO', 'Save', 'Cancel', 'Error', 'Failed', 'Accepted', 'Rejected', 'Soon here']);
  });

  const hepsi = hepsiniTara();
  const yaz = (tur: 'tr' | 'en') => hepsi.filter(s => s.tur === tur).map(s => `${s.dosya}:${s.satir} ${s.metin}`);

  it('sabit Türkçe dize yok (EN oyuncu Türkçe okumaz)', () => {
    expect(yaz('tr')).toEqual([]);
  });

  it('sabit İngilizce dize yok (TR oyuncu İngilizce okumaz)', () => {
    expect(yaz('en')).toEqual([]);
  });

  it('en.json ile tr.json aynı anahtar kümesini taşır; yeni TR değeri boş değil', () => {
    const duz = (o: any, p = ''): Record<string, string> =>
      Object.entries(o).reduce((a, [k, v]) => (typeof v === 'object' ? { ...a, ...duz(v, `${p}${k}.`) } : { ...a, [`${p}${k}`]: v as string }), {});
    const oku = (d: string) => duz(JSON.parse(readFileSync(path.join(KOK, `src/localization/locales/${d}.json`), 'utf8')));
    const en = oku('en');
    const tr = oku('tr');
    expect(Object.keys(en).sort()).toEqual(Object.keys(tr).sort());
    expect(Object.keys(tr).filter(k => !String(tr[k]).trim())).toEqual([]);
  });
});
