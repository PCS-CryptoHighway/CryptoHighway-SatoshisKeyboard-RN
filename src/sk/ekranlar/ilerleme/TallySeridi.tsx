/**
 * THE TALLY şeridi (A-18; iOS `Components/Tally/TallySeridi.swift`).
 *
 * Tek hat, sekiz düğüm, kazanılanla beslenir, satın alınanla ASLA. Kasa
 * cevap vermezse "THE COUNT DID NOT ANSWER" — sıfır basılmaz. Döküm
 * tutarsızsa yalnız toplam + not. Çekim düğmesi niyettir; eşiği sunucu
 * doğrular, defter yeniden okunur.
 */
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../harf/Metin';
import { useTema } from '../../tema';
import { cogul, t } from './dil';
import { IlerlemeIkon } from './ikon';
import { TallyHatti, TallyTablosu, cekilenler as cekilenleriAl, sigilGlifi, tutarliMi, type TallyDugumDurumu, type TallyDugumu } from './tally';
import type { TallyDefteri } from './tipler';
import { Bas, Kart, Yazi, alfa, hex, inter, mono } from './ortak';

const ALTIN = '#FFD700';

/**
 * Düğümün sesli etiketi — iOS `TallySeridi.dugumSesi` (`:229–231`) aynası:
 * çekilmiş · bekleyen · kilitli (eşikle; TR eki ilerleme `t` kapısında).
 */
const dugumSesi = (d: TallyDugumu, durum: TallyDugumDurumu): string => {
  const ad = t(`tally.sigil.${d.sigilId}.name`);
  switch (durum) {
    case 'cekildi': return t('tally.a11y.knot.drawn', ad);
    case 'bekliyor': return t('tally.a11y.knot.pending', ad);
    case 'kilitli': return t('tally.a11y.knot.locked', ad, d.esik);
  }
};

export const TallySeridi: React.FC<{ defter?: TallyDefteri; okunuyor: boolean; cek: (d: TallyDugumu) => void }> = ({
  defter,
  okunuyor,
  cek,
}) => {
  const tema = useTema();
  const metin = hex(tema, 'metin');
  const ikincil = hex(tema, 'solukIkincil');
  const vurus = defter?.strokes ?? 0;
  const cekilen = defter ? cekilenleriAl(defter) : new Set<number>();
  const bekleyen = TallyHatti.bekleyenler(vurus, cekilen);
  const sonraki = TallyHatti.sonraki(vurus);
  const tutarli = defter ? tutarliMi(defter) : false;
  const altinMetin = tema.renk.altinMetin;

  const sonrakiMetni = sonraki ? t('tally.next', sonraki.esik) : t('tally.ceiling', TallyHatti.sonEsik);
  // TalkBack özeti — yalnız karar bilgisi (KARAR 87 e, iOS 143 `sesliCumle`): çetele · sonraki
  // düğüm · bekleyen nişan. "Düğüm N / 8" düşer (sekiz düğüm ayrı odakta); kanal cümlesi özetin
  // ipucudur; 0 nişanda yan cümle kurulmaz (ZeroLaw); nişan tekil/çoğul iOS `Tally.stringsdict`.
  const sonrakiSesi = sonraki ? t('tally.a11y.next', sonraki.esik) : t('tally.a11y.ceiling', TallyHatti.sonEsik);
  const sesli = bekleyen.length === 0
    ? t('tally.a11y.line', vurus, sonrakiSesi)
    : t('tally.a11y.line.pending', vurus, sonrakiSesi, cogul('tally.a11y.pending', bekleyen.length));

  const cekmeDugmesi = (d: TallyDugumu) => (
    <Bas
      testID={`tally-cek-${d.sira}`}
      hisTuru={null}
      onPress={() => cek(d)}
      accessibilityLabel={t('tally.draw')}
      accessibilityHint={t('tally.a11y.draw', t(`tally.sigil.${d.sigilId}.name`))}
      style={stiller.cekDugme}
    >
      <Yazi rol="eylem" renk={metin}>{t('tally.draw')}</Yazi>
    </Bas>
  );

  return (
    <Kart testID="tally-seridi" style={stiller.gap12}>
      <View style={stiller.gap4}>
        <Yazi rol="bolum" renk={metin}>{t('tally.title')}</Yazi>
        <Text style={[inter(12, 'regular'), { color: alfa(metin, 0.6) }]}>{t('tally.subtitle')}</Text>
      </View>

      {defter === undefined ? (
        <Yazi testID="tally-kayit" rol="satir" renk={ikincil}>
          {t(okunuyor ? 'tally.record.reading' : 'tally.record.silent')}
        </Yazi>
      ) : (
        <>
          {/* KARAR 87 (iOS 132 `hatBlogu`) — önce özet, ayrıntı istenince: kap kendisi odak
              DEĞİL (Android'de `accessible` ebeveyn çocukları yutar); ilk odak üst satırın
              özeti, sonra sekiz düğüm kendi etiketiyle; "düğüm N / 8" özetin tekrarı → gizli.
              Kanal cümlesi özetin ipucu (iOS 143 `.accessibilityHint(tally.channel)`). */}
          <View testID="tally-hat" style={stiller.gap8}>
            <View testID="tally-ozet" accessible accessibilityLabel={sesli} accessibilityHint={t('tally.channel')} style={stiller.satir}>
              <Text testID="tally-sayi" style={[mono(13, '900'), stiller.letterSpacing15Flex1, { color: metin }]}>
                {t('tally.count', vurus)}
              </Text>
              <Yazi rol="satir" renk={ikincil} style={stiller.textAlignRight}>{sonrakiMetni}</Yazi>
            </View>
            <View style={[stiller.satir, stiller.alignItemsFlexstartGap4]}>
              {TallyHatti.dugumler.map(d => {
                const durum = TallyHatti.durum(d, vurus, cekilen);
                return (
                  <View
                    key={d.sira}
                    testID={`tally-dugum-${d.sira}-${durum}`}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={dugumSesi(d, durum)}
                    style={stiller.dugum}
                  >
                    {durum === 'cekildi' ? (
                      <>
                        <View style={[stiller.nokta, { backgroundColor: ALTIN }]} />
                        <Text style={[mono(7, '700'), stiller.opacity085, { color: altinMetin }]}>
                          {t('tally.knot.mark.drawn')}
                        </Text>
                      </>
                    ) : durum === 'bekliyor' ? (
                      <>
                        <View style={[stiller.nokta, stiller.borderWidth15, { borderColor: ALTIN }]} />
                        <Text style={[mono(7, '700'), stiller.opacity085, { color: altinMetin }]}>{t('tally.knot.mark.waiting')}</Text>
                      </>
                    ) : (
                      <>
                        <View style={[stiller.nokta, stiller.borderWidth1, { borderColor: alfa(ikincil, 0.35) }]} />
                        <Text style={[mono(7, '700'), { color: alfa(ikincil, 0.7) }]}>{t('tally.locked', d.esik)}</Text>
                      </>
                    )}
                  </View>
                );
              })}
            </View>
            <Yazi
              testID="tally-dugum-satiri"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              rol="satir"
              renk={ikincil}
            >
              {t('tally.knot', TallyHatti.ulasilan(vurus), TallyHatti.sayi)}
            </Yazi>
          </View>
          {!tutarli ? (
            <Text testID="tally-toplam-notu" style={[inter(11, 'regular'), { color: ikincil }]}>
              {t('tally.record.total')}
            </Text>
          ) : null}
          {bekleyen.length > 0 ? (
            <View style={stiller.gap8} testID="tally-bekleyen">
              <Yazi rol="satir" renk={altinMetin}>
                {bekleyen.length === 1 ? t('tally.pending.one') : t('tally.pending.many', bekleyen.length)}
              </Yazi>
              {bekleyen.map(d => (
                <View key={d.sira} style={[stiller.bekleyenKart, { backgroundColor: tema.renk.kart, borderColor: alfa(ALTIN, 0.35) }]}>
                  <IlerlemeIkon ad={sigilGlifi(d.sigilId)} boy={14} renk={altinMetin} />
                  <View style={stiller.flex1Gap2}>
                    <Yazi rol="ad" renk={altinMetin}>{t(`tally.sigil.${d.sigilId}.name`)}</Yazi>
                    <Text style={[inter(11, 'regular'), { color: alfa(metin, 0.7) }]}>{t(`tally.sigil.${d.sigilId}.lore`)}</Text>
                  </View>
                  {cekmeDugmesi(d)}
                </View>
              ))}
            </View>
          ) : null}
        </>
      )}

      <View style={stiller.gap4}>
        <Yazi rol="bolum" renk={ikincil}>{t('tally.source.header')}</Yazi>
        <KaynakSatiri ad={t('tally.source.chain')} deger={t('tally.source.steps', TallyTablosu.zincirBasamaklari.map(b => b.esik).join(' · '), TallyTablosu.zincirBasamaklari.map(b => `+${b.vurus}`).join(' · '))} />
        <KaynakSatiri ad={t('tally.source.gild', TallyTablosu.ustaEsik)} deger={t('tally.source.each', TallyTablosu.yaldizVurusu)} />
        <KaynakSatiri ad={t('tally.source.relic')} deger={t('tally.source.each', TallyTablosu.relikVurusu)} />
        <KaynakSatiri ad={t('tally.source.line')} deger={t('tally.source.each', TallyTablosu.hatVurusu)} />
        <Yazi rol="satir" renk={alfa(hex(tema, 'vurgu'), 0.85)}>{t('tally.channel')}</Yazi>
        <Text style={[inter(11, 'regular'), { color: alfa(metin, 0.6) }]}>{t('tally.bought.rule')}</Text>
      </View>

      <View style={stiller.gap6}>
        <Yazi rol="bolum" renk={ikincil}>{t('tally.cabinet.title')}</Yazi>
        {(defter?.drawn.length ?? 0) === 0 ? (
          <View testID="tally-dolap-bos" style={stiller.gap4}>
            <IlerlemeIkon ad="square.dashed" boy={16} renk={ikincil} />
            <Yazi rol="bolum" renk={alfa(metin, 0.7)}>{t('tally.cabinet.empty.title')}</Yazi>
            <Text style={[inter(11, 'regular'), { color: alfa(metin, 0.6) }]}>{t('tally.cabinet.empty')}</Text>
            {bekleyen[0] ? <View style={stiller.paddingTop2AlignSelfFlexstart}>{cekmeDugmesi(bekleyen[0])}</View> : null}
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={stiller.gap8}>
            {[...(defter?.drawn ?? [])]
              .sort((a, b) => a.knot - b.knot)
              .map(k => (
                <View
                  key={k.knot}
                  testID={`tally-dolap-${k.knot}`}
                  accessible
                  accessibilityLabel={t('tally.a11y.knot.drawn', t(`tally.sigil.${k.sigilId}.name`))}
                  style={[stiller.dolapKaro, { backgroundColor: tema.renk.kart, borderColor: alfa(ALTIN, 0.35) }]}
                >
                  <IlerlemeIkon ad={sigilGlifi(k.sigilId)} boy={11} renk={altinMetin} />
                  <Yazi rol="ad" renk={altinMetin}>{t(`tally.sigil.${k.sigilId}.name`)}</Yazi>
                </View>
              ))}
          </ScrollView>
        )}
      </View>

      <Yazi rol="mantra" renk={ikincil}>{t('tally.mantra')}</Yazi>
    </Kart>
  );
};

const KaynakSatiri: React.FC<{ ad: string; deger: string }> = ({ ad, deger }) => {
  const tema = useTema();
  return (
    <View style={[stiller.satir, stiller.alignItemsFlexstart]}>
      <Yazi rol="satir" renk={alfa(hex(tema, 'vurgu'), 0.85)} style={stiller.flexShrink1}>{ad}</Yazi>
      <View style={stiller.flex1} />
      <Text style={[mono(8, '700'), stiller.textAlignRight, { color: hex(tema, 'solukIkincil') }]}>{deger}</Text>
    </View>
  );
};

const stiller = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dugum: { flex: 1, alignItems: 'center', gap: 4 },
  nokta: { width: 8, height: 8, borderRadius: 4 },
  bekleyenKart: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 8, borderWidth: 1 },
  cekDugme: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  dolapKaro: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  textAlignRight: { textAlign: 'right' },
  flex1: { flex: 1 },
  flexShrink1: { flexShrink: 1 },
  alignItemsFlexstart: { alignItems: 'flex-start' },
  gap8: { gap: 8 },
  paddingTop2AlignSelfFlexstart: { paddingTop: 2, alignSelf: 'flex-start' },
  gap4: { gap: 4 },
  gap6: { gap: 6 },
  flex1Gap2: { flex: 1, gap: 2 },
  borderWidth1: { borderWidth: 1 },
  opacity085: { opacity: 0.85 },
  borderWidth15: { borderWidth: 1.5 },
  alignItemsFlexstartGap4: { alignItems: 'flex-start', gap: 4 },
  letterSpacing15Flex1: { letterSpacing: 1.5, flex: 1 },
  gap12: { gap: 12 },
});
