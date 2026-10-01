/**
 * ≤ 4 Hz kenetleme (A-25; iOS `SKPiyasaNabzi`). Saat ve zamanlayıcı elle.
 */
import { EN_KISA_ARALIK_MS, PiyasaNabzi } from '../nabiz';

const kur = () => {
  let simdi = 1_000_000;
  const bekleyenler: { f: () => void; an: number }[] = [];
  const nabiz = new PiyasaNabzi(
    () => simdi,
    (f, ms) => {
      const h = { f, an: simdi + ms };
      bekleyenler.push(h);
      return h;
    },
    h => {
      const i = bekleyenler.indexOf(h as { f: () => void; an: number });
      if (i >= 0) bekleyenler.splice(i, 1);
    },
  );
  const ilerle = (ms: number) => {
    simdi += ms;
    for (const h of [...bekleyenler]) {
      if (h.an <= simdi) {
        bekleyenler.splice(bekleyenler.indexOf(h), 1);
        h.f();
      }
    }
  };
  return { nabiz, ilerle, bekleyenler };
};

describe('PiyasaNabzi', () => {
  it('aralık 250 ms', () => expect(EN_KISA_ARALIK_MS).toBe(250));

  it('ilk istek hemen; 250 ms içindeki istekler TEK okumaya iner', () => {
    const { nabiz, ilerle } = kur();
    const is_ = jest.fn();
    nabiz.iste(is_);
    expect(is_).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 10; i++) {
      ilerle(10);
      nabiz.iste(is_);
    }
    expect(is_).toHaveBeenCalledTimes(1);
    ilerle(250);
    expect(is_).toHaveBeenCalledTimes(2);
  });

  it('1 sn boyunca 100 istek → en çok 5 okuma (≤ 4 Hz + ilk)', () => {
    const { nabiz, ilerle } = kur();
    const is_ = jest.fn();
    for (let i = 0; i < 100; i++) {
      nabiz.iste(is_);
      ilerle(10);
    }
    ilerle(300);
    expect(is_.mock.calls.length).toBeLessThanOrEqual(5);
    expect(is_.mock.calls.length).toBeGreaterThanOrEqual(4);
  });

  it('durdur: bekleyen okuma düşer', () => {
    const { nabiz, ilerle, bekleyenler } = kur();
    const is_ = jest.fn();
    nabiz.iste(is_);
    nabiz.iste(is_);
    expect(bekleyenler).toHaveLength(1);
    nabiz.durdur();
    ilerle(1000);
    expect(is_).toHaveBeenCalledTimes(1);
  });
});
