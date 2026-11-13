/**
 * TRAIN · çift dokunuşlu ikincil tuş (R-F · E) — iOS `SKKalipZamanaYayma.birak` + `SKPiyasaIkincilTus` (P06 · P14
 * «LEAVE CAMPAIGN»): ilk dokunuş onay ister (tuşun sözü onay sözüne döner), `IKI_DOKUNUS_SURESI_SN` (3 sn) içinde
 * ikincisi eylemi yürütür; süre dolunca tuş ilk hâline döner. İstek sürerken (`yukleniyor`) dokunuş yok sayılır.
 * Görünüş pilot `.btn.ghost`: saydam zemin, ince kenar (rengin %80'i), içeriğe göre dar. Sözler çağırandan
 * (P06/P14: `sk.train.ikiplan.birak` · `sk.train.ikiplan.tekrarBas`).
 */
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SkYazi } from '../../../kabuk/SkYazi';
import { his } from '../../../kabuk/his';
import { OLCU, renkCozucu, useSkTemaAdi, type SkRol } from '../../../ekran/tema';

export const IKI_DOKUNUS_SURESI_SN = 3;
export type IkiDokunusKarari = 'onayIste' | 'yurut' | 'yoksay';
/** Saf kural: meşgulken yok say · onay beklemiyorsa onay iste · bekliyorsa yürüt. */
export const ikiDokunusKarari = (onayBekliyor: boolean, yukleniyor: boolean): IkiDokunusKarari =>
  yukleniyor ? 'yoksay' : onayBekliyor ? 'yurut' : 'onayIste';

export const SkIkiDokunusTusu: React.FC<{ etiket: string; onayEtiketi: string; rol?: SkRol; yukleniyor?: boolean; yurut: () => void; testID?: string }> = ({
  etiket, onayEtiketi, rol = 'zarar', yukleniyor = false, yurut, testID,
}) => {
  const r = renkCozucu(useSkTemaAdi());
  const [onay, setOnay] = React.useState(false);
  React.useEffect(() => {
    if (!onay) return;
    const z = setTimeout(() => setOnay(false), IKI_DOKUNUS_SURESI_SN * 1000);
    return () => clearTimeout(z);
  }, [onay]);
  const bas = () => {
    const k = ikiDokunusKarari(onay, yukleniyor);
    if (k === 'yoksay') return;
    his('light');
    if (k === 'onayIste') {
      setOnay(true);
      return;
    }
    setOnay(false);
    yurut();
  };
  const metin = onay ? onayEtiketi : etiket;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={metin}
      accessibilityState={{ busy: yukleniyor }}
      onPress={bas}
      style={[styles.tus, yukleniyor ? styles.mesgul : null, { borderColor: r(rol, '', 0.8) }]}
    >
      <SkYazi rol="dugme" renk={r(rol, '')} tekSatir>{metin}</SkYazi>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tus: { alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderRadius: OLCU.dugmeKosesi, alignItems: 'center', justifyContent: 'center' },
  mesgul: { borderStyle: 'dashed' },
});
