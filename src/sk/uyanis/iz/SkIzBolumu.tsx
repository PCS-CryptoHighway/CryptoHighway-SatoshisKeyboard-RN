/**
 * KAYNAK İZİ yüzeyi (A-8) — iOS `SKIzKodu.swift` portu: ⓘ sayfasının
 * "SOURCE TRACE" bölümü, kodlar (8 karakter) ve iki dokunuşlu balon.
 *
 * ROL: kod ETİKET rolüdür (400 · 10 · 0,22 em · büyük harf · soluk), dokunma
 * alanı ≥ 44. Balon KART yüzeyidir (köşe 8 · iç 12 · çizgi).
 *
 * ⚠ YAZILI SAPMA: iOS balonu sahnenin katmanında koda bağlı YÜZER; RN'de ⓘ
 *   sayfası bir alt sheet'tir ve bölüm sayfanın sonundadır — balon kod
 *   satırının hemen altında AKIŞIN İÇİNDE açılır (kırpılmaz, kaydırmayla
 *   gelir). İçerik ve iki dokunuş kuralı birebir.
 * BELGE: uygulama içi tarayıcı (iOS orkestra kararı 3) — `react-native-webview`
 * kipli pencere; yalnız https açılır.
 */
import React, { useEffect, useId, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useSheetStore } from '../../../store/sheetStore';
import { SkBilgiKatalog } from '../../bilgi/SkBilgiKatalog';
import { ut, utf } from '../metin';
import { fx } from '../../fx/fx';
import { Rozet, SessizDugme, UYazi, dinamik, r } from '../ekran/parcalar';
import { OLCU } from '../../kabuk/tema';
import { skT } from '../../kabuk/dil';
import { iz, kodunSayfalari, sayfaninKodlari, useIz, yerel, type IzKaydi } from './izDeposu';

/** iOS `rozetBilgisi`. */
const rozetBilgisi = (durum: string): { anahtar: string; renk: 'veri' | 'kazanc' | 'zarar' | 'amber' } => {
  switch (durum) {
    case 'DOGRULANDI':
      return { anahtar: 'sk.iz.durum.dogrulandi', renk: 'veri' };
    case 'READER_KARARI':
      return { anahtar: 'sk.iz.durum.kural', renk: 'kazanc' };
    case 'UYUSMUYOR':
      return { anahtar: 'sk.iz.durum.uyusmuyor', renk: 'zarar' };
    default:
      return { anahtar: 'sk.iz.durum.dogrulanamadi', renk: 'amber' };
  }
};

export const SkIzKodu: React.FC<{ kod: string; sayfa: string | null }> = ({ kod, sayfa }) => {
  const c = r();
  const yer = useId();
  const acik = useIz(s => s.acik);
  const buAcik = acik?.yer === yer;
  useEffect(() => () => {
    if (useIz.getState().acik?.yer === yer) iz.kapat();
  }, [yer]);
  return (
    <Pressable
      testID={`sk-iz-${kod}`}
      accessibilityRole="button"
      accessibilityLabel={utf('sk.iz.a11y.kod', Array.from(kod).join(' '))}
      accessibilityHint={ut(buAcik && acik?.adim === 1 ? 'sk.iz.a11y.ikinci' : 'sk.iz.a11y.birinci')}
      hitSlop={{ top: 16, bottom: 16 }}
      onPress={() => {
        fx.his('light');
        iz.dokun(kod, yer, sayfa);
      }}
      style={s.kod}
    >
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{kod}</UYazi>
    </Pressable>
  );
};

/** ⓘ sayfasının SOURCE TRACE bölümü: kodlar + açık balon (bu sayfadansa). */
export const SkIzBolumu: React.FC<{ sayfa: string; sayfaAc?: (kimlik: string) => void }> = ({ sayfa, sayfaAc }) => {
  const c = r();
  const kodlar = sayfaninKodlari(sayfa);
  const acik = useIz(s => s.acik);
  if (kodlar.length === 0) return null;
  return (
    <View style={s.bolum} testID="sk-iz-bolumu">
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('sk.iz.baslik')}</UYazi>
      <View style={s.akis}>
        {kodlar.map(k => (
          <SkIzKodu key={k} kod={k} sayfa={sayfa} />
        ))}
      </View>
      {acik && acik.sayfa === sayfa && kodlar.includes(acik.kod) && <IzBalonKarti sayfaAc={sayfaAc} />}
    </View>
  );
};

const IzBalonKarti: React.FC<{ sayfaAc?: (kimlik: string) => void }> = ({ sayfaAc }) => {
  const c = r();
  const acik = useIz(s => s.acik)!;
  const durum = useIz(s => s.durum);
  const kayit = useIz(s => s.kayitlar[acik.kod]) as IzKaydi | undefined;
  const canli = useIz(s => s.canli[acik.kod]);
  const [belge, setBelge] = useState<string | null>(null);
  useEffect(() => {
    if (acik.adim === 2 && kayit?.canli && !canli) iz.canliOlc(kayit.kod);
  }, [acik.adim, kayit, canli]);

  const nasil = kodunSayfalari(acik.kod).filter(p => p !== acik.sayfa && SkBilgiKatalog.sayfa(p) != null);
  const satir = (etiket: string, deger: React.ReactNode) => (
    <View style={s.satir} key={etiket}>
      <UYazi rol="etiket" renk={c.soluk} tekSatir>{etiket}</UYazi>
      <View style={s.deger}>{deger}</View>
    </View>
  );
  const deger = (m: string, renk = c.metin) => <UYazi rol="satirMetni" renk={renk} style={s.sag}>{m}</UYazi>;
  const belgeDugmesi = (url: string) => {
    const m = /^https:\/\/([^/]+)(\/[^?#]*)?/.exec(url);
    if (!m) return deger(url, c.soluk);
    return (
      <Pressable accessibilityRole="link" accessibilityHint={ut('sk.iz.a11y.belge')} onPress={() => { fx.his('light'); setBelge(url); }} style={s.hedef}>
        <UYazi rol="satirMetni" renk={c.vurgu} style={s.sag}>{m[1] + (m[2] ?? '')}</UYazi>
      </Pressable>
    );
  };

  return (
    <View style={[s.balon, { backgroundColor: c.zemin, borderColor: c.cizgi }]} testID="sk-iz-balon">
      {durum === 'bos' || durum === 'yukleniyor' ? (
        <Rozet metin={ut('sk.iz.baglaniyor')} renk={c.soluk} bicim="ciplak" />
      ) : durum === 'offline' ? (
        <Rozet metin={ut('sk.iz.offlineIpucu')} renk={c.amber} bicim="ciplak" />
      ) : kayit ? (
        <UYazi rol="satirMetni" renk={c.metin}>{yerel(kayit.balon.kisa)}</UYazi>
      ) : (
        <Rozet metin={ut('sk.iz.kayittaYok')} renk={c.zarar} bicim="ciplak" />
      )}
      {acik.adim === 1 ? (
        durum === 'hazir' && kayit ? <UYazi rol="etiket" renk={c.soluk} tekSatir>{ut('sk.iz.ipucu')}</UYazi> : null
      ) : (
        <>
          {durum === 'hazir' && kayit && (
            <>
              {satir(ut('sk.iz.etiket.durum'), (() => {
                const b = rozetBilgisi(kayit.durum);
                return <Rozet metin={ut(b.anahtar)} renk={c[b.renk]} />;
              })())}
              {kayit.durum === 'UYUSMUYOR' && (kayit.balon.oyunda || kayit.balon.gercekte) && (
                <UYazi rol="satirMetni" renk={c.zarar}>
                  {[kayit.balon.oyunda, kayit.balon.gercekte].filter(Boolean).map(x => yerel(x!)).join(' · ')}
                </UYazi>
              )}
              {satir(ut('sk.iz.etiket.kaynak'), deger(yerel(kayit.balon.kaynak)))}
              {kayit.belge && satir(ut('sk.iz.etiket.belge'), belgeDugmesi(kayit.belge.url))}
              {kayit.belge?.erisim_tarihi && satir(ut('sk.iz.etiket.erisim'), deger(kayit.belge.erisim_tarihi))}
              {kayit.olcum && satir(ut('sk.iz.etiket.olcum'), deger(`${kayit.olcum.saat_utc} UTC · ${yerel(kayit.olcum.sonuc)}`))}
              {kayit.canli &&
                satir(
                  ut('sk.iz.etiket.canli'),
                  !canli || canli.tur === 'olculuyor' ? (
                    deger(ut('sk.iz.baglaniyor'), c.soluk)
                  ) : canli.tur === 'sonuc' ? (
                    <View style={s.sagHiza}>
                      {deger(yerel(canli.y.sonuc), c.veri)}
                      {deger(`${canli.y.saat_utc} UTC · ` + ut(canli.y.kayitla_ayni ? 'sk.iz.kayitlaAyni' : 'sk.iz.kayittanFarkli'), c.soluk)}
                    </View>
                  ) : (
                    <View style={s.sagHiza}>
                      {deger(ut('sk.iz.offline'), c.amber)}
                      {kayit.olcum && deger(utf('sk.iz.sonOlcum', kayit.olcum.saat_utc) + ` · ${yerel(kayit.olcum.sonuc)}`, c.soluk)}
                    </View>
                  ),
                )}
              {kayit.gercek_karsilik &&
                satir(
                  ut('sk.iz.etiket.gercekte'),
                  <View style={s.sagHiza}>
                    {deger(yerel(kayit.gercek_karsilik.metin))}
                    {kayit.gercek_karsilik.url ? belgeDugmesi(kayit.gercek_karsilik.url) : null}
                    {kayit.gercek_karsilik.erisim_tarihi ? deger(kayit.gercek_karsilik.erisim_tarihi, c.soluk) : null}
                  </View>,
                )}
            </>
          )}
          {/* Değerden ⓘ'ye: sayfalar pakettedir, kayıt durumundan bağımsız (OFFLINE'da da açılır). */}
          {sayfaAc && nasil.length > 0 && (
            <View>
              <UYazi rol="etiket" renk={c.soluk} tekSatir>{skT('sk.bilgi.nasil', 'HOW IT WORKS')}</UYazi>
              <View style={s.akis}>
                {nasil.map(p => (
                  <Pressable
                    key={p}
                    accessibilityRole="button"
                    accessibilityHint={ut('sk.iz.a11y.bilgi')}
                    onPress={() => {
                      fx.his('light');
                      iz.kapat();
                      sayfaAc(p);
                    }}
                    style={s.hedef}
                  >
                    <UYazi rol="satirMetni" renk={c.vurgu}>{'ⓘ ' + SkBilgiKatalog.sayfa(p)!.baslik}</UYazi>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
          {satir(ut('sk.iz.etiket.kod'), <UYazi rol="etiket" renk={c.soluk} selectable tekSatir>{acik.kod}</UYazi>)}
        </>
      )}
      <Modal visible={belge != null} animationType="slide" onRequestClose={() => setBelge(null)}>
        <View style={dinamik({ flex: 1, backgroundColor: c.zemin })}>
          <SessizDugme etiket={ut('common.cancel')} hisTuru={null} basildi={() => setBelge(null)} />
          {belge && <WebView source={{ uri: belge }} style={s.esnek} originWhitelist={['https://*']} />}
        </View>
      </Modal>
    </View>
  );
};

/** Bir sheet içinden başka bir ⓘ sayfasına geçiş: açık paneli kapatır, yenisini açar. */
export const panelSayfasiDegistir = (eskiId: string, ac: () => void) => {
  useSheetStore.getState().close(eskiId);
  setTimeout(ac, 0);
};

const s = StyleSheet.create({
  bolum: { marginTop: 16, gap: 4 },
  akis: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
  kod: { minWidth: OLCU.hedef, minHeight: 20, justifyContent: 'center' },
  balon: { marginTop: 6, padding: OLCU.kartIcBosluk, borderRadius: OLCU.kartKosesi, borderWidth: 1, gap: 8 },
  satir: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  deger: { flexShrink: 1, alignItems: 'flex-end' },
  hedef: { minHeight: OLCU.hedef, justifyContent: 'center' },
  sag: { textAlign: 'right' },
  sagHiza: { alignItems: 'flex-end' },
  esnek: { flex: 1 },
});
