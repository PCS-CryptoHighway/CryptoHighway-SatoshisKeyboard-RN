/**
 * WHAT REMAINS — üçüncü ritim, GÜN DEFTERİ'nin KALICI katmanında (A-17; iOS
 * `Components/WhatRemains/WhatRemainsSerit.swift`).
 *
 * AYRI EKRAN DEĞİL (içerik paketinin kararı): "dört saat döner, biri dönmez"
 * diyen yüzey zaten gün defteridir; dönmeyen saati ayrı ekrana taşımak aynı
 * gerçeği iki yerde anlatırdı. Şerit o yüzden KALICI bölümünün içinde yaşar.
 *
 *   · WHAT IT HOLDS — dört ömür boyu sayaç, hiçbiri sıfırlanmaz.
 *   · WHAT IT PAYS  — basamaklar; ulaşılan basamak GERÇEKTEN öder
 *                     (`POST /ledger/claim`, ödeme idempotent).
 *
 * EŞİK · AD · CÜMLE · ÖDÜL SUNUCUNUN (`GET /ledger › katalog`). İstemci
 * hiçbirini kendi tablosundan basmaz; "ulaşıldı" hükmü de sunucunundur.
 * SATILMAZ: basamak atlatan ürün yok, rastgelelik yok.
 */
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../../harf/Metin';
import { aileStili, useTema } from '../../../tema';
import { SkYazi } from '../../../kabuk/SkYazi';
import { skDil } from '../../../kabuk/dil';
import { his } from '../../../kabuk/his';
import { SkMetin, Varis } from '../ortak/DefterKabugu';
import { DEFTER_YAZI, mono } from '../ortak/stil';
import { wrt, wrtf } from './whatRemains.metin';
import { basamakHali, ledgerBosMu, type LedgerBasamak, type LedgerKatalogBasamak } from './gunDefteri.cekirdek';
import { useLedgerDeposu, useToplamaDeposu } from './gunDefteri.servis';

/** iOS `.monoOlcekli(12, weight: .black)` — FACT SAYI kısaltılmaz. */
const SAYAC_YAZISI = { ...mono(12, 700), ...aileStili('sfMono', 900) };
/** iOS `.monoOlcekli(10, weight: .regular)` — eşik. */
const ESIK_YAZISI = mono(10);

const BasamakSatiri: React.FC<{ k: LedgerKatalogBasamak; hal: LedgerBasamak | undefined; odulUygun: boolean | null }> = ({
  k,
  hal,
  odulUygun,
}) => {
  const r = useTema().renk;
  const toplanan = useToplamaDeposu(s => s.toplanan);
  const topla = useToplamaDeposu(s => s.topla);
  const durum = basamakHali(hal, odulUygun, toplanan, k.kod);
  const ulasildi = hal?.ulasildi ?? false;
  return (
    <View testID={`what-remains-basamak-${k.kod}`} style={styles.basamak}>
      <View style={styles.satir}>
        {/* Ad SUNUCUNUN — istemci tablosunda kopyası YOK. */}
        <SkYazi rol="ad" renk={ulasildi ? r.brandGold : r.soluk} style={styles.esnek}>
          {k.adEn}
        </SkYazi>
        <View style={styles.bosluk6} />
        <Text style={[ESIK_YAZISI, { color: r.solukIkincil }]}>{`${k.esik}`}</Text>
      </View>
      {/* CÜMLE SUNUCUNUN — iOS'ta ikinci kopya söküldü (`kirilma_karti_guard`). */}
      <SkMetin stil={DEFTER_YAZI.dipnot} renk={r.soluk}>{skDil() === 'tr' ? k.satirTr : k.satirEn}</SkMetin>
      {durum === 'alindi' ? (
        <SkYazi testID={`what-remains-alindi-${k.kod}`} rol="satir" renk={r.altinMetin} style={styles.alindi}>
          {wrt('whatRemains.state.taken')}
        </SkYazi>
      ) : durum === 'kilitli' ? (
        <SkMetin testID={`what-remains-kilitli-${k.kod}`} stil={DEFTER_YAZI.dipnot} renk={r.solukIkincil}>
          {wrt('whatRemains.state.locked')}
        </SkMetin>
      ) : durum === 'misafir' ? (
        // ÖNCEDEN SÖYLENİR: misafir hesapta sayaç işler ama ödül bağlı hesap ister.
        <SkMetin testID={`what-remains-misafir-${k.kod}`} stil={DEFTER_YAZI.dipnot} renk={r.solukIkincil}>
          {wrt('whatRemains.state.guest')}
        </SkMetin>
      ) : durum === 'aliniyor' ? (
        // SESSİZ KAPI YOK: toplama sürerken satır kendi HÂLİNİ söyler.
        <View style={styles.hedef}>
          <SkYazi testID={`what-remains-aliniyor-${k.kod}`} rol="satir" renk={r.solukIkincil}>
            {wrt('whatRemains.state.taking')}
          </SkYazi>
        </View>
      ) : (
        <Pressable
          testID={`what-remains-al-${k.kod}`}
          accessibilityRole="button"
          accessibilityLabel={wrtf('whatRemains.a11y.claim', `${k.odulGold}`)}
          onPress={() => {
            his('light');
            topla(k.kod);
          }}
          style={[styles.hedef, styles.tamGenislik]}
        >
          <SkYazi rol="eylem" renk={r.metin}>{wrt('whatRemains.claim.cta')}</SkYazi>
        </Pressable>
      )}
    </View>
  );
};

export const WhatRemainsSerit: React.FC = () => {
  const r = useTema().renk;
  const durum = useLedgerDeposu(s => s.veri);
  const hata = useLedgerDeposu(s => s.hata);
  // iOS `onAppear { vm.okuIfStale() }` — şerit göründüğünde, 60 sn kapısıyla.
  useEffect(() => useLedgerDeposu.getState().okuIfStale(), []);

  return (
    <View testID="what-remains" style={styles.kok}>
      <SkYazi rol="bolum" renk={r.altinMetin}>{wrt('whatRemains.title')}</SkYazi>
      {!durum ? (
        // Okuma düşmüşse SEBEBİ söylenir; "hiç basamak yok" DENMEZ.
        hata !== undefined ? (
          <SkMetin testID="what-remains-hata" stil={DEFTER_YAZI.dipnot} renk={r.solukIkincil}>{hata}</SkMetin>
        ) : null
      ) : ledgerBosMu(durum) ? (
        <SkMetin testID="what-remains-bos" stil={DEFTER_YAZI.kucuk} renk={r.soluk}>{wrt('whatRemains.empty')}</SkMetin>
      ) : (
        <>
          <View testID="what-remains-sayaclar" style={styles.bolum4}>
            <SkYazi rol="bolum" renk={r.soluk}>{wrt('whatRemains.section.counters')}</SkYazi>
            {durum.sayaclar.map((s, i) => (
              <Varis key={s.kod} sira={i}>
                <View
                  testID={`what-remains-sayac-${s.kod}`}
                  accessible
                  accessibilityLabel={wrtf(`whatRemains.a11y.counter.${s.kod}`, s.deger)}
                  style={styles.satir}
                >
                  <SkMetin stil={DEFTER_YAZI.kucukOrta} renk={r.metin} saydamlik={0.8} style={styles.esnek}>
                    {wrt(`whatRemains.counter.${s.kod}`)}
                  </SkMetin>
                  <View style={styles.bosluk6} />
                  {/* FACT SAYI KISALTILMAZ — sunucunun dizesi olduğu gibi. */}
                  <Text style={[SAYAC_YAZISI, { color: r.altinMetin }]}>{s.deger}</Text>
                </View>
              </Varis>
            ))}
          </View>
          <View testID="what-remains-basamaklar" style={styles.bolum8}>
            <SkYazi rol="bolum" renk={r.soluk} style={styles.ustPay4}>{wrt('whatRemains.section.rungs')}</SkYazi>
            {durum.katalog.basamaklar.map((k, i) => (
              <Varis key={k.kod} sira={i}>
                <BasamakSatiri k={k} hal={durum.basamaklar.find(b => b.kod === k.kod)} odulUygun={durum.odulUygun} />
              </Varis>
            ))}
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  kok: { gap: 8, width: '100%' },
  bolum4: { gap: 4 },
  bolum8: { gap: 8 },
  ustPay4: { marginTop: 4 },
  basamak: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  esnek: { flexShrink: 1 },
  bosluk6: { flex: 1, minWidth: 6 },
  alindi: { opacity: 0.7 },
  hedef: { minHeight: 44, justifyContent: 'center' },
  tamGenislik: { width: '100%', alignItems: 'flex-start' },
});
