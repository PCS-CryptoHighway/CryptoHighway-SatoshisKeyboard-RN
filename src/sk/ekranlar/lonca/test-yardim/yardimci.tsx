/**
 * A-20 test yardımcıları: gerçek navigator + gerçek QueryClient; yalnız ağ
 * (`apiClient`) ve WS sağlayıcısı sahte. Sahte cevaplar Server şeklindedir.
 * `__tests__` DIŞINDA durur: jest o klasördeki her dosyayı test sayar.
 */
import React from 'react';
import { View } from 'react-native';
import { Text } from '../../../harf/Metin';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { rotalar } from '../rotalar';

export type Yanit = { data?: unknown; error?: { message: string; status?: number; code?: string } };
export type Ag = {
  yanitlar: Record<string, Yanit | ((govde?: unknown) => Yanit)>;
  cagrilar: { anahtar: string; govde?: unknown }[];
};

export const yeniAg = (): Ag => ({ yanitlar: {}, cagrilar: [] });

/** `apiClient` sahtesinin gövdesi: `"GET /yol"` anahtarıyla cevap; tanımsız uç 404. */
export const agCevabi = (ag: Ag, yontem: string, yol: string, govde?: unknown) => {
  const anahtar = `${yontem} ${yol}`;
  ag.cagrilar.push({ anahtar, govde });
  const y = ag.yanitlar[anahtar];
  const c = typeof y === 'function' ? y(govde) : y;
  if (!c) return Promise.resolve({ data: undefined, error: { message: `no mock: ${anahtar}`, status: 404 } });
  return Promise.resolve(c.error ? { data: undefined, error: c.error } : { data: c.data, error: undefined });
};

export const say = (ag: Ag, anahtar: string) => ag.cagrilar.filter(c => c.anahtar === anahtar).length;

const Yigin = createNativeStackNavigator();
const acik: { r: ReactTestRenderer.ReactTestRenderer; qc: QueryClient }[] = [];

/** Her testten sonra: ağaç sökülür, sorgu istemcisi boşaltılır (zamanlayıcı sızmaz). */
export const temizle = async () => {
  while (acik.length) {
    const { r, qc } = acik.pop()!;
    await act(async () => {
      try {
        r.unmount();
      } catch {}
    });
    qc.clear();
  }
};
const LfaMini = () => <View testID="lfa-mini" />;

export const kur = async (ilk: string, params?: object) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <NavigationContainer>
          <Yigin.Navigator initialRouteName={ilk} screenOptions={{ headerShown: false }}>
            {rotalar.ekranlar.map(e => (
              <Yigin.Screen
                key={e.ad}
                name={e.ad}
                component={e.component}
                options={e.options}
                initialParams={e.ad === ilk ? params : undefined}
              />
            ))}
            <Yigin.Screen name="LFAMiniScreen" component={LfaMini} />
          </Yigin.Navigator>
        </NavigationContainer>
      </QueryClientProvider>,
    );
  });
  acik.push({ r, qc });
  await bekle();
  return { r, qc };
};

/** Sahte saat mi (sinon her sahte fonksiyona `clock` iliştirir). */
const sahteSaat = () => (globalThis.setTimeout as unknown as { clock?: unknown }).clock !== undefined;

/**
 * Bekleyen sözleri ve react-query bildirimlerini boşaltır. react-query
 * bildirimleri `setTimeout(0)` ile toplar; yük altında 1 ms'lik zamanlayıcı
 * `setImmediate`ten sonra düşebilir → gerçek saatte her tura kısa bir
 * zamanlayıcı da girer (sahte saatte test kendisi ilerletir).
 */
export const bekle = async (tur = 6) => {
  for (let i = 0; i < tur; i++) {
    await act(async () => {
      await Promise.resolve();
      await new Promise(res => setImmediate(res));
      if (!sahteSaat()) await new Promise(res => setTimeout(res, 2));
    });
  }
};

/** Koşul doğru olana dek (en çok `tur` kez) bekler; zincirli async (ağ → efekt → depo → durum) için. */
export const bekleKadar = async (kosul: () => boolean, tur = 40) => {
  for (let i = 0; i < tur && !kosul(); i++) await bekle(1);
};

export const var_ = (r: ReactTestRenderer.ReactTestRenderer, testID: string) =>
  r.root.findAll(n => n.props.testID === testID && typeof n.type === 'string').length > 0;

export const dugum = (r: ReactTestRenderer.ReactTestRenderer, testID: string) =>
  r.root.find(n => n.props.testID === testID && typeof n.type !== 'string');

const duz = (c: unknown): string =>
  Array.isArray(c) ? c.map(duz).join('') : typeof c === 'string' || typeof c === 'number' ? String(c) : '';

export const metinler = (r: ReactTestRenderer.ReactTestRenderer): string[] =>
  r.root.findAllByType(Text).map(t => duz(t.props.children));

export const metinVar = (r: ReactTestRenderer.ReactTestRenderer, m: string) => metinler(r).some(x => x === m);

export const bas = async (r: ReactTestRenderer.ReactTestRenderer, testID: string) => {
  const bul = () => r.root.findAll(n => n.props.testID === testID && typeof n.props.onPress === 'function');
  await bekleKadar(() => bul().length > 0);
  const d = bul()[0];
  if (!d) throw new Error(`basılacak öğe yok: ${testID}`);
  await act(async () => {
    d.props.onPress();
  });
  await bekle();
};
