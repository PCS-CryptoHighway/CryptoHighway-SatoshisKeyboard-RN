/**
 * Etkinlik paket rafı (A-19) — iOS `LiveEventDetailView.eventPacksSection` +
 * `buyPack` karşılığı. PARA YÜZEYİ.
 *
 * ═══ PLAY ÜRÜN KİMLİĞİ NEREDEN ═══════════════════════════════════════════
 * Sunucunun etkinlik detayı paket için YALNIZ `appleProductId` yollar
 * (`events.service.ts › getEventDetail` select'i; `StoreProduct.googleProductId`
 * şemada VAR ama bu cevaba konmuyor). Aynı `CaravanItem` satırı kervanın
 * `/caravan/items/current` listesinde `googleProductId` ile görünür (aynı
 * görünürlük süzgeci `TESLIM_EDILEBILIR_URUN`) → kimlik oradan, `caravanItemId`
 * eşleşmesiyle okunur. Bulunamazsa satın alma BAŞLAMAZ, sebep söylenir (iOS
 * "ürün yok" dalı) — uydurma ürün kimliği yok.
 *
 * Satın alma A-4'ün para yolundan (`useIAPController`, SALT KULLANILIR):
 * misafir kapısı, bekleyen ödeme, sunucu hükmü, consume ve kurtarma orada.
 * Fiyat YALNIZ Play'den (`displayPrice`); yoksa "BUY" (iOS N-13: sunucu
 * sayısına para birimi yapıştırılmaz).
 */
import React, { useEffect, useMemo } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useCaravanItems, usePurchase } from '../../../hook/terminal/terminal.hook';
import { useIAPController } from '../../../hook/iap/useIAPController';
import { his } from '../../kabuk/his';
import { sT } from './dil';
import type { EtkinlikPaketi } from './tipler';
import { SezonIkon, SezonYazi, saydam, useSezonRenkleri } from './parcalar';

/** Kervan sayfası en fazla bu kadar ilerletilir (sonsuz döngü yok). */
const EN_FAZLA_SAYFA = 10;

/** `caravanItemId` → Play ürün kimliği (kervan listesinden; yoksa yok). */
export const playKimlikleri = (
  paketler: EtkinlikPaketi[],
  kervan: Array<{ id: string; googleProductId?: string | null }>,
): Record<string, string> => {
  const harita: Record<string, string> = {};
  for (const p of paketler) {
    const k = kervan.find(c => c.id === p.caravanItemId)?.googleProductId;
    if (k) harita[p.caravanItemId] = k;
  }
  return harita;
};

export const PaketRafi: React.FC<{ paketler: EtkinlikPaketi[]; vurgu: string; tamamlandi: () => void }> = ({
  paketler,
  vurgu,
  tamamlandi,
}) => {
  const r = useSezonRenkleri();
  const { t } = useTranslation();
  const kervanSorgusu = useCaravanItems();
  const kervan = useMemo(() => kervanSorgusu.data?.pages.flatMap(p => p.data) ?? [], [kervanSorgusu.data]);
  const kimlikler = useMemo(() => playKimlikleri(paketler, kervan), [paketler, kervan]);
  const eksikVar = paketler.some(p => !kimlikler[p.caravanItemId]);

  // Etkinlik paketi ilk sayfada değilse kervan sonraki sayfalara ilerletilir (sınırlı).
  const sayfa = kervanSorgusu.data?.pages.length ?? 0;
  useEffect(() => {
    if (eksikVar && kervanSorgusu.hasNextPage && !kervanSorgusu.isFetchingNextPage && sayfa < EN_FAZLA_SAYFA) {
      kervanSorgusu.fetchNextPage().catch(() => undefined);
    }
  }, [eksikVar, kervanSorgusu, sayfa]);

  const satinAlma = usePurchase();
  const urunler = useMemo(() => Object.values(kimlikler), [kimlikler]);
  const backendItems = useMemo(
    () => paketler.flatMap(p => (kimlikler[p.caravanItemId] ? [{ id: p.caravanItemId, googleProductId: kimlikler[p.caravanItemId], currency: null }] : [])),
    [paketler, kimlikler],
  );
  const { storeProducts, requestPurchase, processingSku } = useIAPController({
    productIds: urunler,
    backendItems,
    onBackendPurchase: satinAlma.mutateAsync,
    // Akıbeti A-4 söyler (tek ses: `akibetiSoyle` uyarısı); burada yalnız tazelenir.
    // iOS'un taç töreni RN'de ikinci bir katman olurdu — üst üste binme yok.
    onOutcome: o => {
      if (o.kind === 'delivered') tamamlandi();
    },
  });

  return (
    <View style={s.raf} testID="detay-paketler">
      <SezonYazi rol="bolum" renk={saydam(vurgu, 0.8)} style={s.yatay16}>
        {sT('event.detail.packTitle', 'EVENT PACK')}
      </SezonYazi>
      <View style={s.liste}>
        {paketler.map(p => {
          const sku = kimlikler[p.caravanItemId];
          const fiyat = (sku ? storeProducts[sku]?.displayPrice : undefined) ?? 'BUY';
          const mesgul = !!sku && processingSku === sku;
          return (
            <Pressable
              key={p.caravanItemId}
              testID={`detay-paket-${p.caravanItemId}`}
              accessibilityRole="button"
              accessibilityState={{ busy: mesgul, disabled: !!processingSku }}
              disabled={!!processingSku}
              onPress={() => {
                his('light');
                if (!sku) {
                  // Play kimliği çözülemedi: ödeme başlamaz, sebep söylenir (ücret alınmadı).
                  his('uyari'); // iOS LiveEventDetailView: playEnhanced(.error, haptic: .warning)
                  Alert.alert(t('iap.error.title'), t('iap.productMissing'));
                  return;
                }
                requestPurchase(sku).catch(() => undefined);
              }}
              style={({ pressed }) => [
                s.kart,
                {
                  backgroundColor: saydam(vurgu, 0.1),
                  borderColor: saydam(vurgu, 0.35),
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              {p.imageUrl ? (
                <Image source={{ uri: p.imageUrl }} style={s.gorsel} resizeMode="contain" />
              ) : (
                <SezonIkon ad="shippingbox.fill" boy={34} renk={vurgu} />
              )}
              <View style={s.esnek}>
                <SezonYazi renk={r.metin} boy={12} agirlik="700" tekSatir>
                  {p.name}
                </SezonYazi>
                <SezonYazi rol="satir" renk={r.solukIkincil}>
                  {sT('event.detail.packLimited', 'Limited to this event')}
                </SezonYazi>
              </View>
              {mesgul ? (
                <ActivityIndicator color={vurgu} />
              ) : (
                <View style={[s.fiyat, { backgroundColor: saydam(vurgu, 0.12), borderColor: saydam(vurgu, 0.35) }]}>
                  <SezonYazi renk={vurgu} boy={11} agirlik="900" mono testID={`detay-paket-${p.caravanItemId}-fiyat`}>
                    {fiyat}
                  </SezonYazi>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  raf: { gap: 6 },
  yatay16: { paddingHorizontal: 16 },
  liste: { paddingHorizontal: 16, gap: 8 },
  kart: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  gorsel: { width: 34, height: 34 },
  esnek: { flex: 1, gap: 2 },
  fiyat: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1 },
});
