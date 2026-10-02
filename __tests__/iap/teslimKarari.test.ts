import {
  teslimKarari,
  hatadanCevap,
  tuketilebilirMi,
  finishBitmisSayilir,
  SAHIPLIK_CAKISMASI_KODLARI,
  MAKBUZ_REDDI_KODLARI,
} from '../../src/hook/iap/teslimKarari';

/**
 * Tablo `teslimKarari.ts` başlığındaki tablodur; her satır bir test.
 * iOS `handleIncoming` ile aynı hüküm: 200 ve sade 409 bitirir, sahiplik
 * 409'u ve öteki her şey bırakır.
 */
describe('teslimKarari — sunucu cevabı → Play bitirme hükmü', () => {
  it('200 delivered:true → bitir + tören', () => {
    expect(teslimKarari({ ok: true, delivered: true })).toEqual({
      bitir: true,
      toren: true,
      akibet: 'delivered',
    });
  });

  it('200 delivered:false (idempotent / geri alınmış) → bitir, tören YOK', () => {
    expect(teslimKarari({ ok: true, delivered: false })).toEqual({
      bitir: true,
      toren: false,
      akibet: 'alreadyProcessed',
    });
  });

  it.each([...SAHIPLIK_CAKISMASI_KODLARI])(
    '409 %s → BIRAK (ownedByAnother)',
    code => {
      expect(teslimKarari({ ok: false, status: 409, code })).toEqual({
        bitir: false,
        akibet: 'ownedByAnother',
      });
    },
  );

  it('sahiplik kodu 409 dışı bir status ile gelse de BIRAK (kod önce)', () => {
    expect(
      teslimKarari({ ok: false, status: 403, code: 'TRANSACTION_ALREADY_CLAIMED' }),
    ).toEqual({ bitir: false, akibet: 'ownedByAnother' });
  });

  it('409 başka kod (abonelik zaten var) → bitir, tören YOK', () => {
    expect(teslimKarari({ ok: false, status: 409, code: 'ENTITY_ALREADY_EXISTS' })).toEqual({
      bitir: true,
      toren: false,
      akibet: 'alreadyProcessed',
    });
  });

  it('410 PRODUCT_NOT_DELIVERABLE → BIRAK, kuyrukta (notDeliverable)', () => {
    expect(teslimKarari({ ok: false, status: 410, code: 'PRODUCT_NOT_DELIVERABLE' })).toEqual({
      bitir: false,
      akibet: 'queued',
      neden: 'notDeliverable',
    });
  });

  it('503 PURCHASE_VALIDATION_UNAVAILABLE → BIRAK, kuyrukta (validationUnavailable)', () => {
    expect(
      teslimKarari({ ok: false, status: 503, code: 'PURCHASE_VALIDATION_UNAVAILABLE' }),
    ).toEqual({ bitir: false, akibet: 'queued', neden: 'validationUnavailable' });
  });

  it.each([...MAKBUZ_REDDI_KODLARI])(
    '400 %s → BIRAK, reddedildi (Play iade eder)',
    code => {
      expect(teslimKarari({ ok: false, status: 400, code })).toEqual({
        bitir: false,
        akibet: 'rejected',
      });
    },
  );

  it('400 başka kod (doğrulama şeması) → hüküm yok, kuyrukta', () => {
    expect(teslimKarari({ ok: false, status: 400, code: 'VALIDATION_ERROR' })).toEqual({
      bitir: false,
      akibet: 'queued',
      neden: 'unreachable',
    });
  });

  it.each([undefined, 500, 502, 401, 404])('status %s → BIRAK, kuyrukta (unreachable)', status => {
    expect(teslimKarari({ ok: false, status })).toEqual({
      bitir: false,
      akibet: 'queued',
      neden: 'unreachable',
    });
  });
});

describe('hatadanCevap — ApiError / AppError → SunucuCevabi', () => {
  it('ham ApiError: status + code korunur', () => {
    expect(hatadanCevap({ status: 409, code: 'TRANSACTION_ALREADY_CLAIMED', message: 'x' })).toEqual({
      ok: false,
      status: 409,
      code: 'TRANSACTION_ALREADY_CLAIMED',
    });
  });

  it('toAppError sonrası: original.code ezilen kodun önüne geçer', () => {
    expect(
      hatadanCevap({
        code: 'UNKNOWN',
        status: 503,
        original: { code: 'PURCHASE_VALIDATION_UNAVAILABLE' },
      }),
    ).toEqual({ ok: false, status: 503, code: 'PURCHASE_VALIDATION_UNAVAILABLE' });
  });

  it('release: backendCode (original yok) yeter', () => {
    expect(hatadanCevap({ code: 'UNKNOWN', status: 409, backendCode: 'RESTORE_OWNERSHIP_MISMATCH' })).toEqual(
      { ok: false, status: 409, code: 'RESTORE_OWNERSHIP_MISMATCH' },
    );
  });

  it('ağ hatası (status yok) → status undefined → kuyrukta', () => {
    const c = hatadanCevap(new TypeError('Network request failed'));
    expect(c).toEqual({ ok: false, status: undefined, code: undefined });
    expect(teslimKarari(c)).toEqual({ bitir: false, akibet: 'queued', neden: 'unreachable' });
  });

  it('null/undefined hata çökmez', () => {
    expect(hatadanCevap(undefined)).toEqual({ ok: false, status: undefined, code: undefined });
  });
});

describe('tuketilebilirMi — tekrar alınabilir consume; paket ve abonelik acknowledge', () => {
  it.each(['ITEM', 'TOPUP'] as const)('%s → consumable', tip => {
    expect(tuketilebilirMi(tip)).toBe(true);
  });
  // PLAY-PARA (2026-10-01): paket consume edilince Play onu yeniden satıyordu
  // ve sunucu ikinci makbuzu yeni satış sayıyordu (Server sk-play-paket ölçtü).
  it.each(['PACK', 'SUBS'] as const)('%s → acknowledge (consume DEĞİL)', tip => {
    expect(tuketilebilirMi(tip)).toBe(false);
  });
});

describe('PLAY-PARA — 200 gövdesinin status/outcome ayrımı', () => {
  it.each(['REFUNDED', 'CANCELED', 'refunded'])(
    '200 delivered:false + status %s → reversed (bitir, tören yok; sahiplik DEĞİL)',
    status => {
      expect(teslimKarari({ ok: true, delivered: false, status })).toEqual({
        bitir: true,
        toren: false,
        akibet: 'reversed',
      });
    },
  );

  it('200 delivered:false + status COMPLETED → alreadyProcessed (eski davranış)', () => {
    expect(teslimKarari({ ok: true, delivered: false, status: 'COMPLETED' })).toEqual({
      bitir: true,
      toren: false,
      akibet: 'alreadyProcessed',
    });
  });

  it("200 delivered:false + outcome ALREADY_OWNED → BIRAK (Play 3 günde iade eder)", () => {
    expect(
      teslimKarari({ ok: true, delivered: false, status: 'COMPLETED', outcome: 'ALREADY_OWNED' }),
    ).toEqual({ bitir: false, akibet: 'alreadyOwned' });
  });

  it('delivered:true her zaman teslimdir (status/outcome hükmü ezmez)', () => {
    expect(teslimKarari({ ok: true, delivered: true, status: 'COMPLETED' })).toEqual({
      bitir: true,
      toren: true,
      akibet: 'delivered',
    });
  });
});

describe('finishBitmisSayilir — sunucu bizden önce consume ettiyse', () => {
  it.each([
    { code: 'item-not-owned' },
    { code: 'E_ITEM_NOT_OWNED' },
    { responseCode: 8 },
    { message: 'Item not owned' },
    { message: 'purchase already consumed' },
    { message: 'Purchase already acknowledged' },
  ])('%o → bitmiş sayılır', e => {
    expect(finishBitmisSayilir(e)).toBe(true);
  });
  it.each([{ code: 'service-error' }, { message: 'Network error' }, undefined])(
    '%o → bitmiş sayılmaz',
    e => {
      expect(finishBitmisSayilir(e)).toBe(false);
    },
  );
});
