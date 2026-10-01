/**
 * A-14 · yol ↔ Server sözleşmesi. Tek kaynak Server `features/chat` + WS.
 *
 *  1. REST: dilimin KAYNAKTA attığı her çağrı (AST taraması, A-1 aracı)
 *     Server rota tablosunda var — dilimin snapshot'ında ve repo
 *     `server-rotalar.json`ında; Server kopyası okunabiliyorsa CANLI da.
 *  2. WS: gönderdiğimiz tipleri sunucu kabul ediyor, dinlediğimiz tipleri
 *     sunucu gönderiyor; okuduğumuz alanlar sunucunun yazdığı alanlar.
 *  3. Hata kodları: sunucunun sohbet yolunda döndürdüğü her kod ya kendi
 *     cümlesine ya da bilerek genel cümleye çıkar (iOS'un "beşini tanıyordu"
 *     dersi, 10.6) — yeni bir kod eklenirse test kırmızı.
 *  4. Snapshot'lar bugünkü iOS/Server'la birebir (üretici `--dogrula`).
 */
import fs from 'fs';
import path from 'path';
import serverSozlesmesi from '../../src/sk/ekranlar/sosyal/sozlesme/server-sohbet.json';
import iosTablosu from '../../src/sk/ekranlar/sosyal/sozlesme/ios-sosyal.json';
import en from '../../src/sk/ekranlar/sosyal/dil/en.json';
import tr from '../../src/sk/ekranlar/sosyal/dil/tr.json';
import { GELEN_TIPLER, DIS_KAYNAKLI_GELEN_TIPLER, GIDEN_TIPLER } from '../../src/providers/WebSocketProvider/mesajSeti';
import { AZAMI_UZUNLUK, SOHBET_KODLARI } from '../../src/sk/ekranlar/sosyal/cekirdek';
import { kosullu } from '../../tools/jest/kardesDepo';

const { istemciYollari, eslesir } = require('../../src/services/__contract__/istemci-yollari');
const repoRotalari = require('../../src/services/__contract__/server-rotalar.json');
const uretici = require('../../src/sk/ekranlar/sosyal/sozlesme/uret.js');

const SRC = path.resolve(__dirname, '../../src');
const DILIM = path.join(SRC, 'sk/ekranlar/sosyal');
const kaynakMetni = () =>
  fs.readdirSync(DILIM).filter(f => /\.tsx?$/.test(f)).map(f => fs.readFileSync(path.join(DILIM, f), 'utf8')).join('\n');

/** Dilimin REST çağrıları — sabit tablodan değil, KAYNAKTAN. */
const cagrilar: { key: string; yer: string }[] = istemciYollari(SRC).filter((c: { yer: string }) =>
  c.yer.startsWith('src/sk/ekranlar/sosyal/'),
);

describe('REST (dilim → Server)', () => {
  test('dilim dört ucu çağırır; hepsi çözülür', () => {
    expect(cagrilar.map(c => c.key).sort()).toEqual(['GET /chat/threads', 'POST /chat/blocks', 'POST /chat/read', 'POST /chat/reports']);
  });

  test('her çağrı Server rota tablosunda var (dilim snapshot + repo snapshot)', () => {
    for (const c of cagrilar) {
      expect(serverSozlesmesi.rest.some(r => eslesir(c.key, r))).toBe(true);
      expect(repoRotalari.rotalar.some((r: { key: string }) => eslesir(c.key, r.key))).toBe(true);
    }
  });

  test('Play UGC: rapor + engelle uçları ikisi birden çağrılıyor (biri eksikse özellik reddedilir)', () => {
    const k = cagrilar.map(c => c.key);
    expect(k).toContain('POST /chat/reports');
    expect(k).toContain('POST /chat/blocks');
  });
});

describe('WS (dilim ↔ wssOnline + chat.socket)', () => {
  const metin = kaynakMetni();
  const gonderdiklerimiz = [...new Set([...metin.matchAll(/type: '(chat:\w+)'/g)].map(x => x[1]))].sort();
  const dinlediklerimiz = [...new Set([...metin.matchAll(/msg\.type (?:===|!==) '(chat:\w+)'/g)].map(x => x[1]))].sort();

  test('gönderdiğimiz her tip sunucunun kabul ettiği ve istemci setinde', () => {
    expect(gonderdiklerimiz).toEqual(['chat:history', 'chat:send', 'chat:subscribe', 'chat:unsubscribe']);
    for (const t of gonderdiklerimiz) {
      expect(serverSozlesmesi.ws.kabulEdilen).toContain(t);
      expect(GIDEN_TIPLER as readonly string[]).toContain(t);
    }
  });

  test('dinlediğimiz her tip sunucunun gönderdiği ve istemci setinde', () => {
    expect(dinlediklerimiz).toEqual(['chat:history', 'chat:message', 'chat:sendResult']);
    for (const t of dinlediklerimiz) {
      expect(serverSozlesmesi.ws.gonderilen).toContain(t);
      expect([...GELEN_TIPLER, ...DIS_KAYNAKLI_GELEN_TIPLER] as string[]).toContain(t);
    }
  });

  test('okunan alanlar sunucunun yazdığı alanlar', () => {
    for (const a of ['id', 'channel', 'senderId', 'senderUsername', 'body', 'createdAt']) {
      expect(serverSozlesmesi.ws.mesajAlanlari).toContain(a);
    }
    for (const a of ['id', 'senderId', 'senderUsername', 'body', 'createdAt']) expect(serverSozlesmesi.ws.gecmisAlanlari).toContain(a);
    for (const a of ['ok', 'kod', 'bitis', 'messageId', 'channel']) expect(serverSozlesmesi.ws.sonucAlanlari).toContain(a);
    for (const a of ['channels', 'dmPeers']) expect(serverSozlesmesi.ws.aboneAlanlari).toContain(a);
    for (const a of ['channel', 'peerId', 'peerUsername', 'sonMesaj', 'sonMesajAt', 'okunmamis']) {
      expect(serverSozlesmesi.dmAlanlari).toContain(a);
    }
  });

  test('DM anahtarı sunucuda sıralı `dm:a|b` — istemci kurmaz, yalnız bu biçimi tanır', () => {
    expect(serverSozlesmesi.dmAnahtari).toBe("dm:${[a, b].sort().join('|')}");
    expect(metin).not.toMatch(/\.sort\(\)\.join\('\|'\)/); // ikinci sıralama kuralı yazılmadı
  });

  test('taslak sınırı sunucunun MAX_UZUNLUK\'u (ve iOS göstergesi)', () => {
    expect(AZAMI_UZUNLUK).toBe(serverSozlesmesi.azamiUzunluk);
    expect(iosTablosu.azamiUzunluk).toBe(serverSozlesmesi.azamiUzunluk);
  });
});

describe('hata kodları — sunucunun her kodu bir cümleye çıkar', () => {
  /** Bilerek genel cümleye düşenler — gerekçesiyle. */
  const BILEREK_GENEL: Record<string, string> = {
    CHAT_REJECTED: 'chat.socket catch fallback: kodu olmayan iç hata; iOS da genel cümle',
  };

  test('her Server kodu: gönderim haritası · REST haritası · ya da gerekçeli genel', () => {
    const eksik = Object.keys(serverSozlesmesi.hataKodlari).filter(
      k => !(k in SOHBET_KODLARI.gonderim) && !(k in SOHBET_KODLARI.rest) && !(k in BILEREK_GENEL),
    );
    expect(eksik).toEqual([]);
  });

  test('istemci haritasında sunucuda olmayan (bayat) kod yok — yalnız istemci-içi CHAT_OFFLINE', () => {
    const bayat = [...Object.keys(SOHBET_KODLARI.gonderim), ...Object.keys(SOHBET_KODLARI.rest)].filter(
      k => !(k in serverSozlesmesi.hataKodlari),
    );
    expect(bayat).toEqual(['CHAT_OFFLINE']);
  });

  test('her eşlenen anahtar iki dil tablosunda da var', () => {
    const anahtarlar = [
      ...Object.values(SOHBET_KODLARI.gonderim),
      ...Object.values(SOHBET_KODLARI.rest),
      SOHBET_KODLARI.varsayilan,
      'chat.error.mutedUntil',
      iosTablosu.raporSebebi,
    ];
    for (const k of anahtarlar) {
      expect((en as Record<string, string>)[k]).toBeTruthy();
      expect((tr as Record<string, string>)[k]).toBeTruthy();
    }
  });
});

describe('dil: kaynaktaki her anahtar iki tabloda', () => {
  test('sosyalT çağrılarının anahtarları EN ve TR\'de var', () => {
    const kullanilan = [...new Set([...kaynakMetni().matchAll(/sosyalTf?\('([^']+)'/g)].map(x => x[1]))];
    expect(kullanilan.length).toBeGreaterThan(20);
    const eksik = kullanilan.filter(k => !(k in en) || !(k in tr));
    expect(eksik).toEqual([]);
  });

  test('iki tablo aynı anahtar kümesi', () => {
    expect(Object.keys(tr).sort()).toEqual(Object.keys(en).sort());
  });
});

// ── Canlı kaynak: iOS ve Server dalından yeniden üret, snapshot'la eşle ──
const k = uretici.kaynaklar([]);
const iosVar = uretici.gitSha(k.ios, k.ref) !== null;
const serverVar = uretici.gitSha(k.server, k.serverRef) !== null;
/** `kaynak` (sha) karşılaştırmaya girmez — üreticinin `--dogrula` kuralı. */
const govde = (o: Record<string, unknown>) => {
  const geri = { ...o };
  delete geri.kaynak;
  return geri;
};

kosullu(serverVar, 'Server')(`CANLI Server ${k.serverRef}: sözleşme snapshot'ı birebir`, () => {
  const canli = uretici.serverCikar(uretici.gitOkuyucu(k.server, k.serverRef));
  expect(canli).toEqual(govde(serverSozlesmesi as Record<string, unknown>));
});

kosullu(iosVar, 'IOS')(`CANLI iOS ${k.ref}: dil + renk + kod tablosu birebir`, () => {
  const canli = uretici.iosCikar(uretici.gitOkuyucu(k.ios, k.ref));
  expect(canli.dil.en).toEqual(en);
  expect(canli.dil.tr).toEqual(tr);
  expect(canli.tablo).toEqual(govde(iosTablosu as Record<string, unknown>));
});
