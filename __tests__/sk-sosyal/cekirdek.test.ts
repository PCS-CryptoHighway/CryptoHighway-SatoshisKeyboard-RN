/**
 * A-14 · sosyal çekirdek: zarf çözücüler, liste kuralları, DM anahtarı,
 * gönderim defteri, cümleler, gelen kutusu kuralları. Saf fonksiyonlar —
 * iOS `ChatViewModel` / `DirectMessageViewModel` / `DmInboxViewModel` kuralları.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import i18next from 'i18next';
import {
  AZAMI_UZUNLUK,
  bosMu,
  canliDmIsle,
  defterdenDus,
  deftereYaz,
  dmGorunenAd,
  dmKanaliMi,
  gecmisCoz,
  gondereniDusur,
  gonderimCumlesi,
  gorunenAd,
  mesajCoz,
  mesajEkle,
  okunduYerel,
  onayliMesaj,
  restCumlesi,
  sohbetleriCoz,
  sonucCoz,
  susturmaCumlesi,
  taslakKirp,
  toplamOkunmamis,
  type DmSohbeti,
  type SohbetMesaji,
} from '../../src/sk/ekranlar/sosyal/cekirdek';
import en from '../../src/sk/ekranlar/sosyal/dil/en.json';
import tr from '../../src/sk/ekranlar/sosyal/dil/tr.json';

const m = (id: string, senderId = 'a', channel = 'world', body = `govde ${id}`): SohbetMesaji => ({
  id, channel, senderId, senderUsername: null, body, createdAt: '2026-10-01T00:00:00.000Z',
});

afterEach(() => {
  (i18next as { language: string }).language = 'en';
});

describe('zarflar (Server şekli)', () => {
  test('chat:message: şekil denetlenir; eksik alanlı zarf yok sayılır', () => {
    expect(mesajCoz({ id: '1', channel: 'world', senderId: 'u', senderUsername: 'ali', body: 'hi', createdAt: 'T' }))
      .toEqual({ id: '1', channel: 'world', senderId: 'u', senderUsername: 'ali', body: 'hi', createdAt: 'T' });
    expect(mesajCoz({ id: '1', channel: 'world', senderId: 'u', body: 'hi' })?.senderUsername).toBeNull(); // ad opsiyonel
    expect(mesajCoz({ id: '1', senderId: 'u', body: 'hi' })).toBeNull(); // kanalsız
    expect(mesajCoz({ id: 1, channel: 'world', senderId: 'u', body: 'hi' })).toBeNull(); // cast yok
    expect(mesajCoz(null)).toBeNull();
  });

  test('chat:history: sunucu YENİDEN ESKİYE verir → ekran ESKİDEN YENİYE; kanal her satıra yazılır', () => {
    const g = gecmisCoz({
      channel: 'dm:a|b',
      messages: [
        { id: '3', senderId: 'a', senderUsername: null, body: 'c', createdAt: 'T3' },
        { id: 'bozuk', senderId: 5 },
        { id: '1', senderId: 'b', senderUsername: 'bo', body: 'a', createdAt: 'T1' },
      ],
    });
    expect(g?.kanal).toBe('dm:a|b');
    expect(g?.mesajlar.map(x => x.id)).toEqual(['1', '3']);
    expect(g?.mesajlar.every(x => x.channel === 'dm:a|b')).toBe(true);
    expect(gecmisCoz({ channel: 'world' })).toBeNull();
  });

  test('chat:sendResult: alan adları sunucunun (`kod`/`bitis`), başarı kolu kimlik + kanal taşır', () => {
    expect(sonucCoz({ ok: true, messageId: 'm1', channel: 'world', aliciSayisi: 3 })).toEqual({ ok: true, messageId: 'm1', channel: 'world' });
    expect(sonucCoz({ ok: false, kod: 'CHAT_MUTED', mesaj: 'x', bitis: '2026-10-02T10:00:00Z' }))
      .toEqual({ ok: false, kod: 'CHAT_MUTED', bitis: '2026-10-02T10:00:00Z' });
    expect(sonucCoz({ ok: false })).toEqual({ ok: false, kod: null, bitis: null });
    expect(sonucCoz({ ok: true })).toBeNull();
    expect(sonucCoz({ kod: 'X' })).toBeNull();
  });
});

describe('liste kuralları', () => {
  test('mükerrer koruması: aynı kimlik ikinci kez girmez (yeniden bağlanma)', () => {
    const l = mesajEkle([m('1')], m('2'));
    expect(mesajEkle(l, m('1'))).toBe(l);
    expect(l.map(x => x.id)).toEqual(['1', '2']);
  });

  test('engelleme: engellenenin GEÇMİŞ satırları da düşer', () => {
    expect(gondereniDusur([m('1', 'kotu'), m('2', 'iyi'), m('3', 'kotu')], 'kotu').map(x => x.id)).toEqual(['2']);
  });

  test('ad sunucudan; yoksa kimliğin ilk 8 hanesi — uydurma takma ad yok', () => {
    expect(gorunenAd({ senderUsername: 'ayse', senderId: 'x' })).toBe('@ayse');
    expect(gorunenAd({ senderUsername: null, senderId: 'abcdefghijk' })).toBe('@abcdefgh');
    expect(dmGorunenAd({ peerUsername: null, peerId: '0123456789' })).toBe('01234567');
  });

  test('taslak: sunucu birimiyle (UTF-16) 300, vekil çifti bölünmez; boşluk boş sayılır', () => {
    expect(AZAMI_UZUNLUK).toBe(300);
    expect(taslakKirp('a'.repeat(301))).toHaveLength(300);
    expect(taslakKirp('a'.repeat(299) + '😀')).toHaveLength(299); // 😀 = 2 birim; yarısı yazılmaz
    expect(taslakKirp('kısa')).toBe('kısa');
    expect(bosMu('  \n ')).toBe(true);
    expect(bosMu(' x ')).toBe(false);
  });
});

describe('DM anahtarı sunucudan öğrenilir; yalnız bu sohbete aitse kabul', () => {
  test('tam parça eşlemesi', () => {
    expect(dmKanaliMi('dm:ben|o', 'o', 'ben')).toBe(true);
    expect(dmKanaliMi('dm:o|ben', 'o', 'ben')).toBe(true);
    expect(dmKanaliMi('dm:ben|baska', 'o', 'ben')).toBe(false);
    expect(dmKanaliMi('dm:ben|oo', 'o', 'ben')).toBe(false); // `contains` bunu kabul ederdi
    expect(dmKanaliMi('dm:o|baska', 'o', 'ben')).toBe(false); // eş var ama ben yokum: başkasının sohbeti
    expect(dmKanaliMi('world', 'o', 'ben')).toBe(false);
    expect(dmKanaliMi('dm:o|x', 'o', null)).toBe(true); // kimlik henüz yoksa yalnız eş
  });
});

describe('gönderim defteri: her yüzey yalnız kendi cevabını alır', () => {
  test('bekleyen yoksa cevap başkasının; başarıda kanal eşleşmeli; FIFO', () => {
    expect(defterdenDus([], { ok: false, kod: 'X', bitis: null }, 'world')).toBeNull();
    let d = deftereYaz(deftereYaz([], 'bir'), 'iki');
    expect(defterdenDus(d, { ok: true, messageId: 'm', channel: 'dm:a|b' }, 'world')).toBeNull();
    const r1 = defterdenDus(d, { ok: true, messageId: 'm', channel: 'world' }, 'world');
    expect(r1?.govde).toBe('bir');
    d = r1!.defter;
    const r2 = defterdenDus(d, { ok: false, kod: 'CHAT_PROFANE', bitis: null }, 'world');
    expect(r2?.govde).toBe('iki');
    expect(r2?.defter).toEqual([]);
  });

  test('onaylanan kendi mesajın sunucunun kimliğiyle listeye yazılır', () => {
    const y = onayliMesaj({ ok: true, messageId: 'srv-1', channel: 'world' }, '  merhaba  ', 'ben');
    expect(y).toMatchObject({ id: 'srv-1', channel: 'world', senderId: 'ben', body: 'merhaba', senderUsername: null });
  });
});

describe('cümleler (iOS ChatViewModel.cumle + ErrorMapper)', () => {
  test('kod başına ayrı cümle; bilinmeyen kod genel cümleye düşer', () => {
    expect(gonderimCumlesi('CHAT_PROFANE')).toBe(en['chat.error.profane']);
    expect(gonderimCumlesi('CHAT_RATE_LIMIT')).toBe(en['chat.error.rate']);
    expect(gonderimCumlesi('CHAT_OFFLINE')).toBe(en['chat.error.offline']);
    expect(gonderimCumlesi('CHAT_NO_PEER')).toBe(en['chat.error.channel']);
    expect(gonderimCumlesi('CHAT_REJECTED')).toBe(en['chat.error.generic']);
    expect(gonderimCumlesi(null)).toBe(en['chat.error.generic']);
  });

  test('susturma SÜREYİ söyler; bitiş bilinmiyorsa uydurmaz', () => {
    expect(gonderimCumlesi('CHAT_MUTED', null)).toBe(en['chat.error.muted']);
    expect(susturmaCumlesi('bozuk-tarih')).toBe(en['chat.error.muted']);
    const s = susturmaCumlesi('2026-10-02T10:00:00.000Z');
    expect(s.startsWith(en['chat.error.mutedUntil'].split('%@')[0])).toBe(true);
    expect(s).not.toContain('%@');
    expect(s).toMatch(/2026/);
  });

  test('rapor/engelle reddi: bilinen kodun cümlesi, yoksa eylemin "olmadı" cümlesi', () => {
    expect(restCumlesi('BLOCK_SELF', 'chat.block.failed')).toBe(en['chat.error.blockSelf']);
    expect(restCumlesi('CHAT_MSG_NOT_FOUND', 'chat.report.failed')).toBe(en['chat.error.msgGone']);
    expect(restCumlesi(undefined, 'chat.block.failed')).toBe(en['chat.block.failed']);
    expect(restCumlesi('UNKNOWN_ERROR', 'chat.report.failed')).toBe(en['chat.report.failed']);
  });

  test('dil seçimi i18next\'in: TR tablosu', () => {
    (i18next as { language: string }).language = 'tr';
    expect(gonderimCumlesi('CHAT_PROFANE')).toBe(tr['chat.error.profane']);
    expect(tr['chat.error.profane']).not.toBe(en['chat.error.profane']);
  });
});

describe('gelen kutusu kuralları (iOS DmInboxViewModel)', () => {
  const t = (peerId: string, okunmamis: number): DmSohbeti => ({
    channel: `dm:ben|${peerId}`, peerId, peerUsername: peerId, sonMesaj: 'eski', sonMesajAt: 'T', okunmamis,
  });

  test('sohbetleri çöz: şekli tutmayan satır düşer; dizi değilse null', () => {
    expect(sohbetleriCoz([{ channel: 'dm:a|b', peerId: 'b', peerUsername: null, sonMesaj: 's', sonMesajAt: 'T', okunmamis: 2 }, { channel: 'x' }]))
      .toEqual([{ channel: 'dm:a|b', peerId: 'b', peerUsername: null, sonMesaj: 's', sonMesajAt: 'T', okunmamis: 2 }]);
    expect(sohbetleriCoz({ data: [] })).toBeNull();
  });

  test('canlı DM: sohbet ÜSTE taşınır, sayaç artar; açık sohbetin sayacı artmaz; bilinmeyen kanal sunucuya sorulur', () => {
    const liste = [t('x', 0), t('y', 1)];
    const r = canliDmIsle(liste, m('9', 'y', 'dm:ben|y', 'yeni'), null);
    expect(r.liste.map(s => s.peerId)).toEqual(['y', 'x']);
    expect(r.liste[0]).toMatchObject({ okunmamis: 2, sonMesaj: 'yeni' });
    expect(canliDmIsle(liste, m('9', 'y', 'dm:ben|y'), 'dm:ben|y').liste[0].okunmamis).toBe(1);
    expect(canliDmIsle(liste, m('9', 'z', 'dm:ben|z'), null)).toEqual({ liste, bilinmeyen: true });
    expect(canliDmIsle(liste, m('9', 'z', 'world'), null)).toEqual({ liste, bilinmeyen: false });
  });

  test('okundu: önce yerel sıfır; toplam okunmamış', () => {
    const liste = [t('x', 3), t('y', 2)];
    expect(toplamOkunmamis(liste)).toBe(5);
    expect(toplamOkunmamis(okunduYerel(liste, 'x'))).toBe(2);
    expect(okunduYerel(liste, 'yok')).toBe(liste);
  });
});
