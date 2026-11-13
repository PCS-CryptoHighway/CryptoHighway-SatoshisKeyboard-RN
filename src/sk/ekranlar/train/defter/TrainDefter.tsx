/**
 * TRAIN · defter kartı (R-C) — iOS `SKDefter` eşi. Yalnız ÇİZER: her metin, sayı ve rol `sunum.ts`ten gelir
 * (kendi sözü, sayı biçimi, rengi yok). Rol → renk TEK tablo (iOS `SKTrainRolGorunumu`, plan §0.3).
 * Seferin akan defteri (KARAR 2), en yeni tur üstte; dolum ve funding satırları turun kanıtı (KARAR 41).
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SkRozet, SkYuzeyDurumu, SkYuzeyKarti } from '../../../ekran/SkYuzey';
import { SkYazi } from '../../../kabuk/SkYazi';
import { rdl } from '../../../kabuk/tema';
import type { SkRol } from '../../../ekran/tema';
import { t } from '../dil';
import type { Tur } from '../tipler';
import {
  defterTuru, dolumSatiri, fundingSatirlari, kotasyonMu, secimYazili,
  type DefterParca, type DefterRol, type DefterSatiri, type DefterSureleri,
} from './sunum';

/** Rol → tema rolü — Train'in TEK tablosu (iOS `SKDefterRol.renk`): etiket ve soluk aynı soluk. */
export const ROL_RENGI: Readonly<Record<DefterRol, SkRol>> = {
  govde: 'metin', etiket: 'soluk', soluk: 'soluk', veri: 'veri', zarar: 'zarar', vurgu: 'vurgu', amber: 'amber',
};
export const rolRengi = (rol: DefterRol): string => (rdl() as unknown as Record<string, string>)[ROL_RENGI[rol]];

export const DefterParcasi: React.FC<{ p: DefterParca }> = ({ p }) =>
  p.rozet ? (
    <SkRozet metin={p.metin} rol={ROL_RENGI[p.rol]} />
  ) : (
    <SkYazi rol={p.rol === 'etiket' ? 'etiket' : 'satirMetni'} renk={rolRengi(p.rol)} mono={p.sayisal} tekSatir style={styles.parca}>{p.metin}</SkYazi>
  );

/** Tek satır: sol · esnek boşluk · sağ, ya da kotasyon (etiket soluk · değer rol renginde). */
export const DefterSatirGorunumu: React.FC<{ satir: DefterSatiri }> = ({ satir }) =>
  kotasyonMu(satir) ? (
    <View style={styles.satir}>
      <SkYazi rol="etiket" renk={rolRengi('etiket')} tekSatir style={styles.parca}>{satir.etiket}</SkYazi>
      <View style={styles.esnek} />
      <SkYazi rol="satirMetni" renk={rolRengi(satir.rol)} mono tekSatir style={styles.parca}>{satir.deger}</SkYazi>
    </View>
  ) : (
    <View style={styles.satir}>
      {satir.sol.map((p, i) => <DefterParcasi key={`s${i}`} p={p} />)}
      <View style={styles.esnek} />
      {satir.sag.map((p, i) => <DefterParcasi key={`g${i}`} p={p} />)}
    </View>
  );

const DefterTuru: React.FC<{ tur: Tur; sureler: DefterSureleri }> = ({ tur, sureler }) => {
  const satirlar = defterTuru(
    {
      sira: tur.sira, sembol: tur.sembol, aralik: tur.aralik, durum: tur.durum, kalip: tur.kalip, netP1x: tur.netP1x,
      ucretP1x: tur.ucretP1x, karar: tur.karar, sonuc: tur.sonuc, secimYazili: secimYazili(tur.gorunurDurum),
    },
    sureler,
  );
  return (
    <View style={styles.tur}>
      {satirlar.map((s, i) => <DefterSatirGorunumu key={`t${i}`} satir={s} />)}
      {tur.dolumlar.map((d, i) => <DefterSatirGorunumu key={`d${i}`} satir={dolumSatiri(d)} />)}
      {fundingSatirlari(tur.sonuc).map((f, i) => <DefterSatirGorunumu key={`f${i}`} satir={f} />)}
    </View>
  );
};

export const TrainDefter: React.FC<{ turlar: Tur[] } & DefterSureleri> = ({ turlar, turSuresiMs, kararSuresiMs }) => {
  const sirali = [...turlar].sort((a, b) => b.sira - a.sira);
  const sureler = { turSuresiMs: turSuresiMs ?? null, kararSuresiMs: kararSuresiMs ?? null };
  const cizgi = rdl().cizgi;
  return (
    <SkYuzeyKarti testID="train-defter" baslik={t('sk.train.etiket.defter')} bilgi="train.lesson">
      {sirali.length === 0 ? (
        <SkYuzeyDurumu metin={t('sk.m3.durum.bos')} />
      ) : (
        <View style={styles.liste}>
          {sirali.map((tur, i) => (
            <React.Fragment key={tur.id}>
              <DefterTuru tur={tur} sureler={sureler} />
              {i < sirali.length - 1 ? <View style={[styles.cizgi, { backgroundColor: cizgi }]} /> : null}
            </React.Fragment>
          ))}
        </View>
      )}
    </SkYuzeyKarti>
  );
};

const styles = StyleSheet.create({
  liste: { gap: 8 },
  tur: { gap: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  esnek: { flex: 1 },
  /** iOS `skTekSatir`: satır sığmazsa parça KÜÇÜLÜR, kenardan taşmaz (emülatör karesi: P05 «+1.50R» taşıyordu). */
  parca: { flexShrink: 1 },
  cizgi: { height: 1 },
});
