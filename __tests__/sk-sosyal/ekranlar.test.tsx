/**
 * A-14 · ekranlar: gerçek native-stack + gerçek kancalar; yalnız WS soketi
 * (sahte merkez) ve REST servisi yer tutucu. Ölçülen: abonelik/geçmiş,
 * canlı mesaj, mükerrer, kendi mesajın onayı, ret cümleleri, çevrimdışı,
 * moderasyon sayfası (rapor + engelle) her mesajda, yeniden bağlanma,
 * gelen kutusu (rozet, okundu, OFFLINE ≠ boş, boş durumun ileri yolu),
 * DM (anahtar sunucudan, engelle → kapan, çıkışta okundu).
 */
import React from 'react';
import { View } from 'react-native';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));

type Dinleyici = (m: { type: string; payload?: unknown }) => void;
const mockMerkez = {
  bagli: true,
  giden: [] as { type: string; payload?: unknown }[],
  dinleyiciler: new Set<Dinleyici>(),
  durumAbone: new Set<() => void>(),
  gonder(m: { type: string; payload?: unknown }) {
    mockMerkez.giden.push(m);
  },
  dinle(fn: Dinleyici) {
    mockMerkez.dinleyiciler.add(fn);
    return () => {
      mockMerkez.dinleyiciler.delete(fn);
    };
  },
  yayinla(m: { type: string; payload?: unknown }) {
    mockMerkez.dinleyiciler.forEach(fn => fn(m));
  },
  baglantiyiAyarla(b: boolean) {
    mockMerkez.bagli = b;
    mockMerkez.durumAbone.forEach(fn => fn());
  },
};
jest.mock('../../src/providers/WebSocketProvider/WebSocketProvider', () => {
  const R = require('react');
  return {
    useWebSocket: () => {
      const bagli = R.useSyncExternalStore(
        (cb: () => void) => {
          mockMerkez.durumAbone.add(cb);
          return () => mockMerkez.durumAbone.delete(cb);
        },
        () => mockMerkez.bagli,
      );
      return {
        isConnected: bagli,
        durum: bagli ? 'acik' : 'kapali',
        sendMessage: mockMerkez.gonder,
        subscribeMessages: mockMerkez.dinle,
        onlineCount: null,
        reconnect: async () => {},
      };
    },
  };
});
const mockServis = {
  dmSohbetleriniGetir: jest.fn(),
  okunduImle: jest.fn(async () => ({ ok: true, veri: undefined })),
  kullaniciyiEngelle: jest.fn(async () => ({ ok: true, veri: undefined })),
  mesajiRaporla: jest.fn(async () => ({ ok: true, veri: undefined })),
};
// Fabrika import'lardan ÖNCE koşar: üyelere çağrı anında erişilir (TDZ yok).
jest.mock('../../src/sk/ekranlar/sosyal/servis', () => ({
  dmSohbetleriniGetir: (...a: unknown[]) => (mockServis.dmSohbetleriniGetir as (...x: unknown[]) => unknown)(...a),
  okunduImle: (...a: unknown[]) => (mockServis.okunduImle as (...x: unknown[]) => unknown)(...a),
  kullaniciyiEngelle: (...a: unknown[]) => (mockServis.kullaniciyiEngelle as (...x: unknown[]) => unknown)(...a),
  mesajiRaporla: (...a: unknown[]) => (mockServis.mesajiRaporla as (...x: unknown[]) => unknown)(...a),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { NavigationContainer, type NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { rotalar } from '../../src/sk/ekranlar/sosyal/rotalar';
import { SOSYAL_ROTA } from '../../src/sk/ekranlar/sosyal/rotaAdlari';
import { useAuthStore } from '../../src/store/authStore';
import { useGelenKutusu } from '../../src/sk/ekranlar/sosyal/gelenKutusu';
import en from '../../src/sk/ekranlar/sosyal/dil/en.json';

const Yigin = createNativeStackNavigator();
const ProfilYeri = () => <View testID="ch-profile" />;

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const navRef = React.createRef<NavigationContainerRef<Record<string, object | undefined>>>();

const kur = async (ilk: string, params?: object) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <NavigationContainer ref={navRef}>
        <Yigin.Navigator initialRouteName={ilk} screenOptions={{ headerShown: false }}>
          {rotalar.ekranlar.map(e => (
            <Yigin.Screen key={e.ad} name={e.ad} component={e.component} initialParams={e.ad === ilk ? params : undefined} />
          ))}
          <Yigin.Screen name="Profile" component={ProfilYeri} />
        </Yigin.Navigator>
      </NavigationContainer>,
    );
  });
  son = r;
  return r;
};
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const metin = (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  const c = n?.props.children;
  return Array.isArray(c) ? c.join('') : c;
};
const tumMetin = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [].concat(n.props.children).join('')).join('\n');
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = bul(r, id)[0];
  expect(n).toBeDefined();
  await act(async () => {
    n.props.onClick ? n.props.onClick() : n.props.onPress?.();
  });
};
const yaz = async (r: ReactTestRenderer.ReactTestRenderer, s: string) => {
  const n = r.root.find(x => x.props.testID === 'sosyal-girdi' && typeof x.props.onChangeText === 'function');
  await act(async () => n.props.onChangeText(s));
};
const yayinla = async (m: { type: string; payload?: unknown }) => {
  await act(async () => mockMerkez.yayinla(m));
};
const tipler = () => mockMerkez.giden.map(g => g.type);

const satir = (id: string, senderId: string, body: string, senderUsername: string | null = null) => ({
  id, senderId, senderUsername, body, createdAt: '2026-10-01T10:00:00.000Z',
});

beforeEach(() => {
  mockMerkez.bagli = true;
  mockMerkez.giden = [];
  mockMerkez.dinleyiciler.clear();
  mockMerkez.durumAbone.clear();
  Object.values(mockServis).forEach(f => f.mockClear());
  mockServis.dmSohbetleriniGetir.mockResolvedValue({ ok: true, veri: [] });
  useAuthStore.setState({ user: { uid: 'ben' } as never });
  useGelenKutusu.getState().sifirla();
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

describe('Dünya sohbeti', () => {
  test('açılış: world aboneliği + geçmiş isteği; moderasyon notu görünür; boş durum dört parça', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    expect(mockMerkez.giden).toEqual([
      { type: 'chat:subscribe', payload: { channels: ['world'] } },
      { type: 'chat:history', payload: { channel: 'world', limit: 50 } },
    ]);
    expect(metin(r, 'sosyal-baslik')).toBe(en['page.chat'].toUpperCase());
    expect(metin(r, 'sosyal-moderasyon-notu')).toBe(en['chat.moderation.note']);
    expect(var_(r, 'sosyal-bos')).toBe(true);
    expect(tumMetin(r)).toContain(en['chat.empty.reason']);
    expect(var_(r, 'sosyal-bos-eylem')).toBe(true);
  });

  test('geçmiş eskiden yeniye; canlı mesaj eklenir; mükerrer girmez; başka kanal girmez', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    await yayinla({ type: 'chat:history', payload: { channel: 'world', messages: [satir('2', 'o', 'ikinci', 'oya'), satir('1', 'o', 'birinci', 'oya')] } });
    expect(var_(r, 'sosyal-mesaj-1')).toBe(true);
    expect(var_(r, 'sosyal-mesaj-2')).toBe(true);
    await yayinla({ type: 'chat:message', payload: { ...satir('3', 'x', 'canli', 'xa'), channel: 'world' } });
    await yayinla({ type: 'chat:message', payload: { ...satir('3', 'x', 'canli', 'xa'), channel: 'world' } });
    await yayinla({ type: 'chat:message', payload: { ...satir('4', 'x', 'dm', 'xa'), channel: 'dm:ben|x' } });
    expect(bul(r, 'sosyal-mesaj-3')).toHaveLength(1);
    expect(var_(r, 'sosyal-mesaj-4')).toBe(false);
    // Ters liste: veri dizisi YENİDEN ESKİYE (alt = en yeni).
    const liste = r.root.find(n => n.props.testID === 'sosyal-liste' && Array.isArray(n.props.data));
    expect(liste.props.data.map((m: { id: string }) => m.id)).toEqual(['3', '2', '1']);
    expect(liste.props.inverted).toBe(true);
    expect(tumMetin(r)).toContain('@oya');
  });

  test('gönder: chat:send; onayda taslak silinir ve kendi mesajın sunucu kimliğiyle `•` satırı olur', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    expect(bul(r, 'sosyal-gonder')[0].props.accessibilityState).toEqual({ disabled: true });
    await yaz(r, '  selam  ');
    expect(bul(r, 'sosyal-gonder')[0].props.accessibilityState).toEqual({ disabled: false });
    await bas(r, 'sosyal-gonder');
    expect(mockMerkez.giden.at(-1)).toEqual({ type: 'chat:send', payload: { channel: 'world', body: 'selam' } });
    await yayinla({ type: 'chat:sendResult', payload: { ok: true, messageId: 'srv-9', channel: 'world', aliciSayisi: 2 } });
    expect(var_(r, 'sosyal-mesaj-srv-9')).toBe(true);
    const girdi = r.root.find(n => n.props.testID === 'sosyal-girdi' && typeof n.props.onChangeText === 'function');
    expect(girdi.props.value).toBe('');
    // Kendi satırına dokunuş yok (rapor/engelle anlamsız).
    expect(bul(r, 'sosyal-mesaj-srv-9')[0].props.accessibilityState?.disabled ?? bul(r, 'sosyal-mesaj-srv-9')[0].props.disabled).toBeTruthy();
  });

  test('ret: kod başına cümle; taslak KALIR; bekleyen yokken gelen cevap yok sayılır', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    await yayinla({ type: 'chat:sendResult', payload: { ok: false, kod: 'CHAT_PROFANE' } }); // bizim değil
    expect(var_(r, 'sosyal-hata')).toBe(false);
    await yaz(r, 'kaba söz');
    await bas(r, 'sosyal-gonder');
    await yayinla({ type: 'chat:sendResult', payload: { ok: false, kod: 'CHAT_PROFANE', mesaj: 'x' } });
    expect(metin(r, 'sosyal-hata')).toBe(en['chat.error.profane']);
    const girdi = r.root.find(n => n.props.testID === 'sosyal-girdi' && typeof n.props.onChangeText === 'function');
    expect(girdi.props.value).toBe('kaba söz');
    await bas(r, 'sosyal-gonder');
    await yayinla({ type: 'chat:sendResult', payload: { ok: false, kod: 'CHAT_MUTED', bitis: '2026-10-02T10:00:00.000Z' } });
    expect(metin(r, 'sosyal-hata')).toMatch(/until .*2026/);
  });

  test('taslak sunucu sınırında kırpılır (300)', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    await yaz(r, 'a'.repeat(350));
    const girdi = r.root.find(n => n.props.testID === 'sosyal-girdi' && typeof n.props.onChangeText === 'function');
    expect(girdi.props.value).toHaveLength(300);
    expect(girdi.props.maxLength).toBe(300);
  });

  test('çevrimdışı: satır NEDENİ söyler, gönder kapalı; yeniden bağlanınca abonelik + geçmiş YENİDEN', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    await act(async () => mockMerkez.baglantiyiAyarla(false));
    expect(metin(r, 'sosyal-cevrimdisi')).toBe(en['chat.offline']);
    await yaz(r, 'merhaba');
    expect(bul(r, 'sosyal-gonder')[0].props.accessibilityState).toEqual({ disabled: true });
    mockMerkez.giden = [];
    await act(async () => mockMerkez.baglantiyiAyarla(true));
    expect(tipler()).toEqual(['chat:subscribe', 'chat:history']);
    expect(var_(r, 'sosyal-cevrimdisi')).toBe(false);
  });

  test('moderasyon: başkasının mesajına dokun → sayfa (mesaj + RAPORLA + ENGELLE + not)', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    await yayinla({ type: 'chat:history', payload: { channel: 'world', messages: [satir('1', 'kotu', 'kötü söz'), satir('2', 'iyi', 'iyi söz')] } });
    expect(var_(r, 'sosyal-moderasyon-sayfasi')).toBe(false);
    await bas(r, 'sosyal-mesaj-1');
    expect(var_(r, 'sosyal-moderasyon-sayfasi')).toBe(true);
    expect(var_(r, 'sosyal-raporla')).toBe(true);
    expect(var_(r, 'sosyal-engelle')).toBe(true);
    // Rapor: sebep zorunlu (iOS cümlesi); mesaj GİZLENMEZ.
    await bas(r, 'sosyal-raporla');
    expect(mockServis.mesajiRaporla).toHaveBeenCalledWith('1', en['chat.report.reason']);
    expect(metin(r, 'sosyal-sonuc')).toBe(en['chat.report.done']);
    expect(var_(r, 'sosyal-mesaj-1')).toBe(true);
    expect(var_(r, 'sosyal-moderasyon-sayfasi')).toBe(false);
    // Engelle: REST, sonra engellenenin bütün satırları düşer.
    await bas(r, 'sosyal-mesaj-1');
    await bas(r, 'sosyal-engelle');
    expect(mockServis.kullaniciyiEngelle).toHaveBeenCalledWith('kotu');
    expect(var_(r, 'sosyal-mesaj-1')).toBe(false);
    expect(var_(r, 'sosyal-mesaj-2')).toBe(true);
    expect(metin(r, 'sosyal-sonuc')).toBe(en['chat.block.done']);
  });

  test('engelleme reddi: kodun cümlesi; satırlar yerinde', async () => {
    mockServis.kullaniciyiEngelle.mockResolvedValueOnce({ ok: false, kod: 'BLOCK_SELF' } as never);
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    await yayinla({ type: 'chat:history', payload: { channel: 'world', messages: [satir('1', 'o', 's')] } });
    await bas(r, 'sosyal-mesaj-1');
    await bas(r, 'sosyal-engelle');
    expect(metin(r, 'sosyal-sonuc')).toBe(en['chat.error.blockSelf']);
    expect(var_(r, 'sosyal-mesaj-1')).toBe(true);
  });

  test('çıkış: aboneliği bırakır', async () => {
    const r = await kur(SOSYAL_ROTA.dunyaSohbeti);
    mockMerkez.giden = [];
    act(() => r.unmount());
    son = undefined;
    expect(mockMerkez.giden).toEqual([{ type: 'chat:unsubscribe', payload: { channels: ['world'] } }]);
  });
});

describe('DM gelen kutusu', () => {
  const sohbet = (peerId: string, okunmamis: number, peerUsername: string | null = peerId) => ({
    channel: `dm:ben|${peerId}`, peerId, peerUsername, sonMesaj: `son ${peerId}`, sonMesajAt: 'T', okunmamis,
  });

  test('açılışta sunucudan okunur; satır @ad + son mesaj + rozet (99 tavan); okunmamışsız rozetsiz', async () => {
    mockServis.dmSohbetleriniGetir.mockResolvedValue({ ok: true, veri: [sohbet('a', 150), sohbet('b', 0, null)] });
    const r = await kur(SOSYAL_ROTA.gelenKutusu);
    expect(mockServis.dmSohbetleriniGetir).toHaveBeenCalledTimes(1);
    expect(metin(r, 'sosyal-baslik')).toBe(en['page.dm.inbox']);
    expect(tumMetin(r)).toContain('@a');
    expect(tumMetin(r)).toContain('son a');
    expect(tumMetin(r)).toContain('@b'); // ad yoksa kimliğin ilk 8 hanesi (b)
    expect(var_(r, 'sosyal-rozet-a')).toBe(true);
    expect(tumMetin(r)).toContain('99');
    expect(var_(r, 'sosyal-rozet-b')).toBe(false);
  });

  test('canlı DM: satır üste çıkar, sayaç artar (ekran açıkken)', async () => {
    mockServis.dmSohbetleriniGetir.mockResolvedValue({ ok: true, veri: [sohbet('a', 0), sohbet('b', 1)] });
    const r = await kur(SOSYAL_ROTA.gelenKutusu);
    await yayinla({ type: 'chat:message', payload: { ...satir('9', 'b', 'yeni'), channel: 'dm:ben|b' } });
    const liste = r.root.find(n => n.props.testID === 'sosyal-sohbetler' && Array.isArray(n.props.data));
    expect(liste.props.data.map((t: { peerId: string }) => t.peerId)).toEqual(['b', 'a']);
    expect(liste.props.data[0]).toMatchObject({ okunmamis: 2, sonMesaj: 'yeni' });
  });

  test('satıra dokun: okundu (yerel + sunucu) ve DM itilir (peerId + ad)', async () => {
    mockServis.dmSohbetleriniGetir.mockResolvedValue({ ok: true, veri: [sohbet('a', 4, 'ayse')] });
    const r = await kur(SOSYAL_ROTA.gelenKutusu);
    await bas(r, 'sosyal-sohbet-a');
    expect(mockServis.okunduImle).toHaveBeenCalledWith('a');
    expect(useGelenKutusu.getState().sohbetler[0].okunmamis).toBe(0);
    const rota = navRef.current?.getCurrentRoute();
    expect(rota?.name).toBe(SOSYAL_ROTA.direktMesaj);
    expect(rota?.params).toEqual({ peerId: 'a', peerUsername: 'ayse' });
    expect(var_(r, 'sk-sosyal-dm')).toBe(true);
  });

  test('boş kutu: dört parça + ileri yol ARKADAŞLAR (yolYurut friends)', async () => {
    const r = await kur(SOSYAL_ROTA.gelenKutusu);
    expect(var_(r, 'sosyal-bos')).toBe(true);
    expect(tumMetin(r)).toContain(en['dm.inbox.empty.cta']);
    await bas(r, 'sosyal-bos-eylem');
    expect(navRef.current?.getCurrentRoute()?.name).toBe('Profile');
  });

  test('okunamadı ≠ boş: OFFLINE söylenir, "henüz sohbet yok" DENMEZ; son bilinen liste kalır', async () => {
    mockServis.dmSohbetleriniGetir.mockResolvedValue({ ok: false });
    const r = await kur(SOSYAL_ROTA.gelenKutusu);
    expect(metin(r, 'sosyal-gelen-kutusu-offline')).toBe('OFFLINE · NOT CONNECTED');
    expect(var_(r, 'sosyal-bos')).toBe(false);
    act(() => r.unmount());
    // Önceden okunmuş liste varken çekim düşerse liste silinmez.
    useGelenKutusu.setState({ sohbetler: [sohbet('a', 1)], okunamadi: false });
    const r2 = await kur(SOSYAL_ROTA.gelenKutusu);
    expect(var_(r2, 'sosyal-sohbet-a')).toBe(true);
    expect(var_(r2, 'sosyal-gelen-kutusu-offline')).toBe(true);
  });
});

describe('DM (1:1)', () => {
  const ac = () => kur(SOSYAL_ROTA.direktMesaj, { peerId: 'o', peerUsername: 'oya' });

  test('açılış: dmPeers ile abone (ham dm: anahtarı YOK) + geçmiş; anahtar gelene kadar "kanal açılıyor" ve gönder kapalı', async () => {
    const r = await ac();
    expect(mockMerkez.giden).toEqual([
      { type: 'chat:subscribe', payload: { channels: [], dmPeers: ['o'] } },
      { type: 'chat:history', payload: { channel: 'dm', peerId: 'o', limit: 50 } },
    ]);
    expect(metin(r, 'sosyal-dm-kisi')).toBe('@oya');
    expect(metin(r, 'sosyal-moderasyon-notu')).toBe(en['chat.moderation.note']);
    expect(metin(r, 'sosyal-baglaniyor')).toBe(en['dm.connecting']);
    await yaz(r, 'selam');
    expect(bul(r, 'sosyal-gonder')[0].props.accessibilityState).toEqual({ disabled: true });
  });

  test('anahtar sunucudan öğrenilir; başka DM\'in geçmişi ve mesajı kabul edilmez; gönder açılır', async () => {
    const r = await ac();
    await yayinla({ type: 'chat:history', payload: { channel: 'dm:ben|baska', messages: [satir('x', 'baska', 'yabancı')] } });
    expect(var_(r, 'sosyal-mesaj-x')).toBe(false);
    expect(var_(r, 'sosyal-baglaniyor')).toBe(true);
    await yayinla({ type: 'chat:history', payload: { channel: 'dm:ben|o', messages: [satir('2', 'ben', 'ben yazdım'), satir('1', 'o', 'o yazdı')] } });
    expect(var_(r, 'sosyal-baglaniyor')).toBe(false);
    expect(useGelenKutusu.getState().acikKanal).toBe('dm:ben|o');
    expect(tumMetin(r)).toContain(en['dm.you']);
    expect(tumMetin(r)).toContain('oya');
    await yayinla({ type: 'chat:message', payload: { ...satir('3', 'o', 'canlı'), channel: 'dm:ben|o' } });
    await yayinla({ type: 'chat:message', payload: { ...satir('4', 'z', 'başka'), channel: 'dm:ben|z' } });
    expect(var_(r, 'sosyal-mesaj-3')).toBe(true);
    expect(var_(r, 'sosyal-mesaj-4')).toBe(false);
    await yaz(r, 'cevap');
    await bas(r, 'sosyal-gonder');
    expect(mockMerkez.giden.at(-1)).toEqual({ type: 'chat:send', payload: { channel: 'dm', body: 'cevap', peerId: 'o' } });
    await yayinla({ type: 'chat:sendResult', payload: { ok: true, messageId: 'srv-5', channel: 'dm:ben|o' } });
    expect(var_(r, 'sosyal-mesaj-srv-5')).toBe(true);
  });

  test('engelle: REST + sohbet KAPANIR (geri)', async () => {
    const r = await kur(SOSYAL_ROTA.gelenKutusu);
    await act(async () => navRef.current?.navigate(SOSYAL_ROTA.direktMesaj, { peerId: 'o', peerUsername: 'oya' }));
    await yayinla({ type: 'chat:history', payload: { channel: 'dm:ben|o', messages: [satir('1', 'o', 'taciz')] } });
    await bas(r, 'sosyal-mesaj-1');
    await bas(r, 'sosyal-raporla');
    expect(mockServis.mesajiRaporla).toHaveBeenCalledWith('1', en['chat.report.reason']);
    await bas(r, 'sosyal-mesaj-1');
    await bas(r, 'sosyal-engelle');
    expect(mockServis.kullaniciyiEngelle).toHaveBeenCalledWith('o');
    expect(navRef.current?.getCurrentRoute()?.name).toBe(SOSYAL_ROTA.gelenKutusu);
  });

  test('çıkış: abonelik bırakılır, açık sohbet kapanır, okundu sunucuya yazılır', async () => {
    const r = await ac();
    await yayinla({ type: 'chat:history', payload: { channel: 'dm:ben|o', messages: [] } });
    mockMerkez.giden = [];
    act(() => r.unmount());
    son = undefined;
    expect(mockMerkez.giden).toEqual([{ type: 'chat:unsubscribe', payload: { channels: [], dmPeers: ['o'] } }]);
    expect(useGelenKutusu.getState().acikKanal).toBeNull();
    expect(mockServis.okunduImle).toHaveBeenCalledWith('o');
  });
});
