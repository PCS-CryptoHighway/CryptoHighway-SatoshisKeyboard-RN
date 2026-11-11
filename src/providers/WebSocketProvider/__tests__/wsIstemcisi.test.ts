import {
  WsIstemcisi,
  SoketBenzeri,
  yenidenBaglanmaGecikmesi,
  GECIKME_TAVAN_MS,
} from '../wsIstemcisi';
import { wsAdresiCoz, wsBaglantiAdresi } from '../wsAdresi';

class SahteSoket implements SoketBenzeri {
  readyState = 0;
  gonderilen: any[] = [];
  onopen: SoketBenzeri['onopen'] = null;
  onclose: SoketBenzeri['onclose'] = null;
  onerror: SoketBenzeri['onerror'] = null;
  onmessage: SoketBenzeri['onmessage'] = null;
  constructor(public adres: string) {}
  send(v: string) {
    this.gonderilen.push(JSON.parse(v));
  }
  close(kod = 1000) {
    this.kapan(kod);
  }
  ac() {
    this.readyState = 1;
    this.onopen?.();
  }
  kapan(kod: number) {
    this.readyState = 3;
    this.onclose?.({ code: kod });
  }
  mesaj(m: object) {
    this.onmessage?.({ data: JSON.stringify(m) });
  }
}

const kur = (tokenlar: string[] = ['taze']) => {
  const soketler: SahteSoket[] = [];
  const zamanlar: { fn: () => void; ms: number }[] = [];
  const tokenIstekleri: boolean[] = [];
  const istemci = new WsIstemcisi('wss://ornek.test', {
    soketKur: a => {
      const s = new SahteSoket(a);
      soketler.push(s);
      return s;
    },
    tokenAl: async zorla => {
      tokenIstekleri.push(zorla);
      return tokenlar.shift() ?? null;
    },
    zamanla: (fn, ms) => {
      const z = { fn, ms };
      zamanlar.push(z);
      return z;
    },
    iptal: t => {
      const i = zamanlar.indexOf(t as any);
      if (i >= 0) zamanlar.splice(i, 1);
    },
    rastgele: () => 0.5,
  });
  const zamaniIlerlet = () => {
    const bekleyen = zamanlar.splice(0);
    bekleyen.forEach(z => z.fn());
  };
  return { istemci, soketler, zamanlar, tokenIstekleri, zamaniIlerlet };
};

const bekle = () => new Promise<void>(r => setImmediate(() => r()));

describe('WS adresi', () => {
  it('WS_URL varsa onu kullanır, sondaki / atılır', () => {
    expect(wsAdresiCoz('wss://a.b:9/', 'https://x')).toBe('wss://a.b:9');
  });
  it('WS_URL yoksa API_URL şemasını çevirir', () => {
    expect(wsAdresiCoz(undefined, 'https://api.ornek.app/v1')).toBe('wss://api.ornek.app');
    expect(wsAdresiCoz('', 'http://192.168.1.5:3000')).toBe('ws://192.168.1.5:3000');
  });
  it('ikisi de yoksa null — üretime sessizce düşülmez', () => {
    expect(wsAdresiCoz(undefined, undefined)).toBeNull();
    expect(wsAdresiCoz('http://yanlis', 'https://x')).toBeNull();
  });
  it('token kodlanır', () => {
    expect(wsBaglantiAdresi('wss://a', 'x+y/z')).toBe('wss://a?token=x%2By%2Fz');
  });
});

describe('yeniden bağlanma gecikmesi', () => {
  it('üstel büyür, 30 sn tavanda kalır, pes etmez', () => {
    const d = [0, 1, 2, 3, 4, 5, 10, 50].map(n => yenidenBaglanmaGecikmesi(n, 0.5));
    expect(d.slice(0, 5)).toEqual([1000, 2000, 4000, 8000, 16000]);
    expect(d[6]).toBe(GECIKME_TAVAN_MS);
    expect(d[7]).toBe(GECIKME_TAVAN_MS);
  });
  it('sarsıntı ±%20', () => {
    expect(yenidenBaglanmaGecikmesi(0, 0)).toBe(800);
    expect(yenidenBaglanmaGecikmesi(0, 1)).toBe(1200);
  });
});

describe('WsIstemcisi', () => {
  it('X114-D4-5 Provider bağlamı baglantiDinle\'yi istemciden verir (bugünkü durum kuralı tek yerde)', () => {
    const kaynak = require('fs').readFileSync(require('path').join(__dirname, '..', 'WebSocketProvider.tsx'), 'utf8') as string;
    const m = kaynak.match(/const baglantiDinle = useCallback\(([\s\S]*?)\n  \);/);
    expect(m).not.toBeNull();
    expect(m![1]).toMatch(/=> istemci\.baglantiDinle\(fn\)/);
    expect(m![1]).not.toMatch(/durumDinle/);
    expect(kaynak).toMatch(/sendMessage,\n\s+baglantiDinle,/);
  });

  it('X114-D4-5 baglantiDinle: bugünkü durum hemen, sonra açılış/kapanış; açık yalnız onopen\'da', () => {
    const { istemci, soketler } = kur();
    istemci.tokenDegisti('t1');
    const kopuk: boolean[] = [];
    istemci.baglantiDinle(v => kopuk.push(v));
    expect(kopuk).toEqual([false]); // soket kuruldu ama açılmadı (el sıkışma penceresi)
    soketler[0].ac();
    expect(kopuk[kopuk.length - 1]).toBe(true);
    const sonradan: boolean[] = [];
    const birak = istemci.baglantiDinle(v => sonradan.push(v));
    expect(sonradan).toEqual([true]); // açıkken kurulan dinleyici «bağlı» duyar
    soketler[0].kapan(1006);
    expect(sonradan[sonradan.length - 1]).toBe(false);
    birak();
  });

  it('ikinci cihaz girişi: sessionReplaced + 4000 sonrası kendiliğinden bağlanmaz (döngü yok)', () => {
    const { istemci, soketler, zamanlar, zamaniIlerlet } = kur();
    istemci.tokenDegisti('t1');
    soketler[0].ac();
    soketler[0].mesaj({ type: 'sessionReplaced' });
    soketler[0].kapan(4000);
    expect(istemci.durum).toBe('devredildi');
    expect(zamanlar).toHaveLength(0);
    zamaniIlerlet();
    istemci.tokenDegisti('t2'); // saatlik token yenilemesi bile bağlamaz
    expect(soketler).toHaveLength(1);
  });

  it('yalnız 4000 (sessionReplaced kaçsa da) → devredildi', () => {
    const { istemci, soketler, zamanlar } = kur();
    istemci.tokenDegisti('t1');
    soketler[0].ac();
    soketler[0].kapan(4000);
    expect(istemci.durum).toBe('devredildi');
    expect(zamanlar).toHaveLength(0);
  });

  it('devirden sonra insan eylemi (öne gelme) yeniden bağlar', () => {
    const { istemci, soketler } = kur();
    istemci.tokenDegisti('t1');
    soketler[0].ac();
    soketler[0].kapan(4000);
    istemci.eylemleYenidenBaglan();
    expect(soketler).toHaveLength(2);
    expect(istemci.durum).toBe('baglaniyor');
  });

  it('ağ kopması (1006) üstel geri çekilmeyle yeniden dener, açılınca sayaç sıfırlanır', () => {
    const { istemci, soketler, zamanlar, zamaniIlerlet } = kur();
    istemci.tokenDegisti('t1');
    soketler[0].kapan(1006);
    expect(zamanlar.map(z => z.ms)).toEqual([1000]);
    zamaniIlerlet();
    soketler[1].kapan(1006);
    expect(zamanlar.map(z => z.ms)).toEqual([2000]);
    zamaniIlerlet();
    soketler[2].ac();
    soketler[2].kapan(1006);
    expect(zamanlar.map(z => z.ms)).toEqual([1000]);
  });

  it('20 kopmadan sonra da dener (iOS A1 kalıcı ÇEVRİMDIŞI kusuru yok)', () => {
    const { istemci, soketler, zamanlar, zamaniIlerlet } = kur();
    istemci.tokenDegisti('t1');
    for (let i = 0; i < 20; i++) {
      soketler[soketler.length - 1].kapan(1006);
      expect(zamanlar).toHaveLength(1);
      zamaniIlerlet();
    }
    expect(soketler).toHaveLength(21);
  });

  it('reauthRequired → taze token (zorla) → refreshAuth', async () => {
    const { istemci, soketler, tokenIstekleri } = kur(['yeni']);
    istemci.tokenDegisti('eski');
    soketler[0].ac();
    soketler[0].mesaj({ type: 'reauthRequired' });
    await bekle();
    expect(tokenIstekleri).toEqual([true]);
    expect(soketler[0].gonderilen).toEqual([{ type: 'refreshAuth', payload: { token: 'yeni' } }]);
  });

  it('açık sokette token değişimi refreshAuth yollar, yeni soket açmaz', () => {
    const { istemci, soketler } = kur();
    istemci.tokenDegisti('a');
    soketler[0].ac();
    istemci.tokenDegisti('b');
    expect(soketler).toHaveLength(1);
    expect(soketler[0].gonderilen).toEqual([{ type: 'refreshAuth', payload: { token: 'b' } }]);
  });

  it('4001 → taze token alınır, geri çekilmeyle yeniden bağlanır', async () => {
    const { istemci, soketler, tokenIstekleri, zamanlar, zamaniIlerlet } = kur(['taze']);
    istemci.tokenDegisti('eski');
    soketler[0].ac();
    soketler[0].kapan(4001);
    await bekle();
    expect(tokenIstekleri).toEqual([true]);
    expect(zamanlar).toHaveLength(1);
    zamaniIlerlet();
    expect(soketler[1].adres).toBe('wss://ornek.test?token=taze');
  });

  it('1008 ve 4003 → kendiliğinden bağlanmaz, token değişimini bekler', () => {
    for (const kod of [1008, 4003]) {
      const { istemci, soketler, zamanlar } = kur();
      istemci.tokenDegisti('a');
      soketler[0].kapan(kod);
      expect(zamanlar).toHaveLength(0);
      istemci.tokenDegisti('b');
      expect(soketler).toHaveLength(2);
    }
  });

  it('kapat() sonrası hiçbir şey bağlanmaz', () => {
    const { istemci, soketler, zamanlar } = kur();
    istemci.tokenDegisti('a');
    soketler[0].ac();
    istemci.kapat();
    expect(zamanlar).toHaveLength(0);
    istemci.tokenDegisti('b');
    expect(soketler).toHaveLength(1);
  });

  it('adres yoksa bağlanmaz, durum adres_yok', () => {
    const istemci = new WsIstemcisi(null, {
      soketKur: () => {
        throw new Error('çağrılmamalı');
      },
      tokenAl: async () => 'x',
      zamanla: () => 0,
      iptal: () => {},
      rastgele: () => 0,
    });
    istemci.tokenDegisti('a');
    expect(istemci.durum).toBe('adres_yok');
  });

  it('bozuk gövde dinleyiciye gitmez', () => {
    const { istemci, soketler } = kur();
    const gelen: any[] = [];
    istemci.dinle(m => gelen.push(m));
    istemci.tokenDegisti('a');
    soketler[0].ac();
    soketler[0].onmessage?.({ data: '{bozuk' });
    soketler[0].onmessage?.({ data: 'null' });
    soketler[0].mesaj({ type: 'onlineCount', payload: { count: 3 } });
    expect(gelen).toEqual([{ type: 'onlineCount', payload: { count: 3 } }]);
  });
});
