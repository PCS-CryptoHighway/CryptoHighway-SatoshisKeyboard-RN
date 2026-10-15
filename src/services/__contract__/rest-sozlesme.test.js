/**
 * REST sözleşme nöbeti — RN'nin çağırdığı her yol sunucuda VAR mı?
 *
 * Doğruluk kaynağı Express'in kendi rota tablosudur (`server-rotalar.json`,
 * `rotalar-uret.js` ile kaynaktan üretilir), elle yazılan `@openapi` blokları
 * değil. Sunucuda karşılığı olmayan her çağrı ya düzeltilir ya da
 * `bilinen-kirik.json`a SAHİBİ ve NEDENİYLE yazılır; liste yalnız küçülür:
 * artık kırık olmayan bir kayıt da testi kırar (bayat istisna yaşamaz).
 */
const fs = require('fs');
const path = require('path');
const { istemciYollari, eslesir } = require('./istemci-yollari');
const { rotaTablosu } = require('./rotalar-uret');
const { kosullu } = require('../../../tools/jest/kardesDepo');

const SRC = path.resolve(__dirname, '../..');
const snapshot = require('./server-rotalar.json');
const bilinen = require('./bilinen-kirik.json').kayitlar;

const cagrilar = istemciYollari(SRC);
const kirikMi = (key, rotalar) => !rotalar.some(r => eslesir(key, r));
const snapKeys = snapshot.rotalar.map(r => r.key);
const bilinenMi = c => bilinen.some(b => b.key === c.key && c.yer.startsWith(b.dosya + ':'));

describe('REST sözleşmesi (RN → Server)', () => {
  it('istemci taraması boş değil ve her yol çözülüyor', () => {
    expect(cagrilar.length).toBeGreaterThan(100);
    expect(cagrilar.filter(c => c.key === null).map(c => c.yer)).toEqual([]);
  });

  it('her çağrı sunucu rotasına uyar (ya da bilinen-kirik listesinde sahibiyle durur)', () => {
    const kirik = cagrilar
      .filter(c => kirikMi(c.key, snapKeys) && !bilinenMi(c))
      .map(c => `${c.key}  ${c.yer}`);
    expect(kirik).toEqual([]);
  });

  it('bilinen-kirik listesinde bayat kayıt yok', () => {
    const bayat = bilinen
      .filter(b => !cagrilar.some(c => c.key === b.key && c.yer.startsWith(b.dosya + ':') &&
        kirikMi(c.key, snapKeys)))
      .map(b => `${b.key}  ${b.dosya}`);
    expect(bayat).toEqual([]);
  });

  it('her bilinen-kirik kaydının sahibi ve nedeni var', () => {
    for (const b of bilinen) {
      expect(typeof b.sahip).toBe('string');
      expect(b.sahip.length).toBeGreaterThan(0);
      expect(typeof b.neden).toBe('string');
      expect(b.neden.length).toBeGreaterThan(10);
    }
  });

  // Yerel Server çalışma kopyası varsa tablo CANLI da üretilir: snapshot
  // bayatlasa bile bugünkü sunucuya karşı ölçülür. Yoksa "ölçülemedi".
  // Dalın istediği Server kökü verildiyse (`SK_SUNUCU_KOK`, ör. RN 299 → Server 313 künye ucu) canlı ölçüm onu okur;
  // yoksa filo kökü. Böylece henüz `sk`ye inmemiş add-only uç, inmiş gibi "kırık" sayılmaz ve bilinen-kırık listesi büyümez.
  const serverDir = process.env.SK_SUNUCU_KOK || process.env.SK_SERVER_DIR || path.resolve(SRC, '../../Server');
  const canliVar = fs.existsSync(path.join(serverDir, 'src', 'app.ts'));
  kosullu(canliVar, 'Server')(`canlı Server kaynağına karşı da uyar (${serverDir})`, () => {
    const canli = rotaTablosu(serverDir);
    expect(canli.cozulemeyen).toEqual([]);
    const canliKeys = canli.rotalar.map(r => r.key);
    const kirik = cagrilar
      .filter(c => kirikMi(c.key, canliKeys) && !bilinenMi(c))
      .map(c => `${c.key}  ${c.yer}`);
    expect(kirik).toEqual([]);
  });
});
