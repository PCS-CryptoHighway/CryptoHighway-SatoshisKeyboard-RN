/**
 * SK › BOARDS kökü (Blok 110; iOS `SKBoardsKoku`, tur 18 + 19, 93907ef7).
 *
 * M0 `CHIP2 'BOARDS':'boards'` — SK'nin kesim kulvarlı tabloları. Kök önce
 * modülün kapısını yoklar (`GET /sk/boards/me`, iOS `SKM3KokYoklamasi(.boards)`):
 * modül açıksa (kayıt var ya da boş) kulvar tablosu çizilir (`SkKulvarTahtasi`,
 * `GET /sk/boards` satırları + sunucunun ödülü); kapalı/çevrimdışı/yolda iken
 * iskelet tek satır dürüst durumu yazar. Tablonun ALTINDA kesim kayıtları kartı
 * (`SkKesimKayitlari`, `GET /sk/cutoff/history`) durur; aynı cevap tablonun
 * WINNER RECORDS satırını açar. CH'nin liderlik tablosu Pro › LEADERBOARDS
 * çipinde aynen yaşar (iki ekran, iki kapı).
 *
 * Çekmece satırından İTİLİR (kendi başlığı + geri, `EkranCercevesi`); `dunya`
 * verilirse başlığı ray taşır.
 */
import React from 'react';
import type { SkDunyaAdi } from '../kabuk/sozlesme';
import { EkranCercevesi } from '../piyasa/EkranCercevesi';
import { PDurum, PKart } from '../piyasa/parcalar';
import { kesimGecmisiOku, kokKapisiOku, type KesimHali, type KokDurumu } from './servis';
import { YENILEME_MS, kokDurumMetni } from './kulvar';
import { SkKulvarTahtasi } from './SkKulvarTahtasi';
import { SkKesimKayitlari } from './SkKesimKayitlari';

type Props = { dunya?: SkDunyaAdi; altPay?: number };

export const SkBoardsKoku: React.FC<Props> = ({ dunya, altPay }) => {
  const [kapi, setKapi] = React.useState<KokDurumu>('soruluyor');
  /** `GET /sk/cutoff/history`: kayıt kartı + tablonun WINNER RECORDS satırı aynı cevaptan. */
  const [kesim, setKesim] = React.useState<KesimHali>({ tur: 'soruluyor' });
  const acik = kapi === 'acik' || kapi === 'bos';

  React.useEffect(() => {
    let iptal = false;
    void kokKapisiOku().then(d => {
      if (!iptal) setKapi(d);
    });
    return () => {
      iptal = true;
    };
  }, []);

  React.useEffect(() => {
    if (!acik) return undefined;
    let iptal = false;
    let zaman: ReturnType<typeof setTimeout> | undefined;
    // Web `HISTORY_MS` 60 sn; hata-durur: kayıtlar gelmezse döngü biter, ekrana dönüş yeniden başlatır.
    const tur = async () => {
      const yeni = await kesimGecmisiOku();
      if (iptal) return;
      setKesim(yeni);
      if (yeni.tur !== 'kayitlar') return;
      zaman = setTimeout(tur, YENILEME_MS);
    };
    void tur();
    return () => {
      iptal = true;
      if (zaman) clearTimeout(zaman);
    };
  }, [acik]);

  const sonKayitVar = kesim.tur === 'kayitlar' && kesim.kayitlar.length > 0;
  return (
    <EkranCercevesi testID="sk-boards" baslik="BOARDS" dilAnahtari="sk.cekmece.boards" dunya={dunya} altPay={altPay}>
      {acik ? (
        <>
          <SkKulvarTahtasi sonKayitVar={sonKayitVar} />
          <SkKesimKayitlari hal={kesim} />
        </>
      ) : (
        <PKart testID="sk-boards-iskelet" baslik="BOARDS" dilAnahtari="sk.cekmece.boards" bilgi="boards.periods">
          <PDurum testID="sk-boards-durum" metin={kokDurumMetni(kapi)} />
        </PKart>
      )}
    </EkranCercevesi>
  );
};
