/**
 * KARAR 53 (d/e) ödül duvarı — iOS `SK/Bilesen/SKOdulDuvari.swift` (eee94bd6) karşılığı.
 *
 * Sunucu ödülün bu hesapta toplanamayacağını ÖNCEDEN söyler (`rewardEligible == false`);
 * o yerde reddedilecek "Topla" çizilmez, bu satır çizilir: oyun sürer, toplamak için
 * Apple ya da Google. Metin elle yazılmaz: KARAR 36/53'ün tek metni Server i18n
 * aynasındaki `sk.terminal.hata.hesapBagla`.
 *
 * Dokunuş: `hapticFeedback()` (.light) → bağlama sayfası (`ac`, çağıranın KARAR 36
 * `SkHesapBaglaSheet`'i). Ölçü: HStack 8 · iç boşluk 12 · köşe 12 · çerçeve amber %60 ·
 * `ScaleButtonStyle` 0.95. Nöbet `tools/nobet/odul_duvari.py` R5.
 *
 * Görev (`QuestStrip`) ve seri (`SkStreakEkrani`) duvarları aynı ölçüyle kendi
 * dosyalarında durur (nöbet R2/R3); yeni yüzey bu bileşeni kullanır.
 */
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { renkCozucu, useSkTemaAdi } from '../ekran/tema';
import { SkYazi } from '../kabuk/SkYazi';
import { his } from '../kabuk/his';
import { tT } from '../terminal/dil';
import { SezonIkon, saydam } from '../ekranlar/sezon/parcalar';

/** iOS huni kaynağı (`.presentAccountLink` nesnesi). */
export type OdulDuvariKaynagi = 'daily_challenge' | 'daily_return' | 'quests' | 'streak' | 'lfa_laser'; // lfa_laser: RN Blok 340 Laser Yield (KARAR 54 b)

export const SkOdulDuvari: React.FC<{ kaynak: OdulDuvariKaynagi; ac: () => void }> = ({ kaynak, ac }) => {
  const r = renkCozucu(useSkTemaAdi());
  const amber = r('amber', '');
  return (
    <Pressable
      testID={`sk-odul-duvari-${kaynak}`}
      accessibilityRole="button"
      onPress={() => {
        his('light'); // iOS SKOdulDuvari: hapticFeedback()
        ac();
      }}
      style={({ pressed }) => [stiller.duvar, { borderColor: saydam(amber, 0.6), transform: [{ scale: pressed ? 0.95 : 1 }] }]}
    >
      <SezonIkon ad="person.crop.circle.badge.exclamationmark" boy={14} renk={amber} />
      <SkYazi rol="satirMetni" renk={amber} style={stiller.esnek}>
        {tT('sk.terminal.hata.hesapBagla')}
      </SkYazi>
      <SezonIkon ad="chevron.right" boy={10} renk={amber} />
    </Pressable>
  );
};

const stiller = StyleSheet.create({
  duvar: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, minHeight: 44 },
  esnek: { flex: 1 },
});
