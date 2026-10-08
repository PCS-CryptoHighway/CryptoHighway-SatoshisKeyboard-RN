/**
 * BOARDS — kulvar tablosu (Blok 110; iOS tur 18 `SKKulvarTahtasi`, 93907ef7).
 *
 * ═══ ANATOMİ (M0 `SKC.frag.boards` · web `Leaderboards.tsx`) ═══
 * "cutoff in h:mm:ss" ⓘ craft.cutoff (sunucunun `cutoffAt`ı) · üç grup çip
 * satırı RANKED · KEYS / FUN / NO REWARD (ⓘ craft.lanes · boards.play ·
 * boards.unrewarded) · dönem çipleri (yalnız iki Craft kulvarında, ⓘ
 * boards.periods) · "N RANKED" (+ son kesim kaydı varken Craft kulvarında
 * "· WINNER RECORDS OPEN AFTER EACH CUTOFF" ⓘ boards.records, tur 19) ·
 * satırlar: taç/#sıra · ad · değer · ödül (zeminde |değer| oranlı çubuk) ·
 * ilk 100 dışındaysa altta senin satırın · katılma ipucu. M0'daki satır
 * klavye ikonu çizilmez: sunucu satırı klavye taşımaz (web de çizmez).
 *
 * ═══ HER ŞEY GERÇEK ═══
 * Satır ve ödül yalnız `GET /sk/boards`tan. Boş liste "BOŞ · HENÜZ KAYIT YOK";
 * bağlantı yoksa OFFLINE. Sunucunun tablo tutmadığı seçimde istek ATILMAZ.
 * Yenileme: seçim + 60 sn; tablo gelmezse döngü durur (hata-durur), yeni seçim
 * ya da ekrana dönüş yeniden başlatır.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTema } from '../tema';
import { SkBilgiDugmesi } from '../bilgi/SkBilgiDugmesi';
import { seciliParaDili } from '../para/sanalDolar';
import { sayiMetni } from '../sayi/sayi';
import { tT } from '../terminal/dil';
import { SezonIkon, saydam } from '../ekranlar/sezon/parcalar';
import { PAyrac, PDurum, PEtiket, PKart, PSecimCipi, PYazi } from '../piyasa/parcalar';
import { tahtaOku, type TahtaHali } from './servis';
import type { TahtaSatiri } from './tipler';
import { tahtaT } from './dil';
import {
  DONEMLER,
  GRUPLAR,
  KULVARLAR,
  YENILEME_MS,
  donemEtiketi,
  grupBilgisi,
  grupEtiketi,
  katilmaIpucu,
  kulvarCozumu,
  kulvarDegeri,
  kulvarDonemli,
  kulvarEtiketi,
  kulvarGrubu,
  kulvarYonu,
  odulMetni,
  sayacMetni,
  siradaMetni,
  sunucuKulvari,
  tahtaHalMetni,
  kokDurumMetni,
  type TahtaDonemi,
  type TahtaKulvari,
} from './kulvar';

type Secim = { kulvar: TahtaKulvari; donem: TahtaDonemi };

type Props = {
  /** Kökün `GET /sk/cutoff/history` cevabında en az bir kayıt var mı (tur 19). */
  sonKayitVar: boolean;
};

export const SkKulvarTahtasi: React.FC<Props> = ({ sonKayitVar }) => {
  const [hal, setHal] = React.useState<TahtaHali>({ tur: 'soruluyor' });
  /** Oyuncunun çip seçimi; `null` = sunucunun seçtiği ilk kulvar. */
  const [secim, setSecim] = React.useState<Secim | null>(null);
  const secimKimligi = secim ? `${secim.kulvar}|${secim.donem}` : 'sunucu';

  React.useEffect(() => {
    let iptal = false;
    let zaman: ReturnType<typeof setTimeout> | undefined;
    const tur = async () => {
      const lane = secim ? sunucuKulvari(secim.kulvar, secim.donem) : undefined;
      const yeni: TahtaHali = lane === null ? { tur: 'tahtaYok' } : await tahtaOku(lane);
      if (iptal) return;
      setHal(yeni);
      if (yeni.tur !== 'tahta') return;
      zaman = setTimeout(tur, YENILEME_MS);
    };
    void tur();
    return () => {
      iptal = true;
      if (zaman) clearTimeout(zaman);
    };
    // Kimlik seçimin kendisidir; nesne her çizimde yeni.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secimKimligi]);

  /** Vurgulanan çip: oyuncunun seçimi, yoksa sunucunun döndürdüğü kulvar. */
  const gorunen: Secim | null = secim ?? (hal.tur === 'tahta' ? kulvarCozumu(hal.veri.lane) : null);
  const sec = (k: TahtaKulvari, d: TahtaDonemi) => setSecim({ kulvar: k, donem: kulvarDonemli(k) ? d : 'gunluk' });

  return (
    <PKart testID="sk-tahta" baslik="BOARDS" dilAnahtari="sk.cekmece.boards">
      <View style={stiller.govde}>
        {hal.tur === 'tahta' ? <KesimSatiri cutoffAt={hal.veri.cutoffAt} /> : null}
        {GRUPLAR.map(g => (
          <View key={g} style={stiller.grup}>
            <PEtiket metin={grupEtiketi(g)} bilgi={grupBilgisi(g)} />
            <View style={stiller.akis}>
              {KULVARLAR.filter(k => kulvarGrubu(k) === g).map(k => (
                <PSecimCipi
                  key={k}
                  testID={`sk-tahta-cip-${k}`}
                  metin={kulvarEtiketi(k)}
                  secili={gorunen?.kulvar === k}
                  sec={() => sec(k, gorunen?.donem ?? 'gunluk')}
                  style={stiller.cip}
                />
              ))}
            </View>
          </View>
        ))}
        {gorunen && kulvarDonemli(gorunen.kulvar) ? (
          <View style={stiller.donemSatiri}>
            <View style={[stiller.akis, stiller.esnek]}>
              {DONEMLER.map(d => (
                <PSecimCipi
                  key={d}
                  testID={`sk-tahta-donem-${d}`}
                  metin={donemEtiketi(d)}
                  secili={gorunen.donem === d}
                  sec={() => sec(gorunen.kulvar, d)}
                  style={stiller.cip}
                />
              ))}
            </View>
            <SkBilgiDugmesi kimlik="boards.periods" />
          </View>
        ) : null}
        <PAyrac />
        <Govde hal={hal} kulvar={gorunen?.kulvar} sonKayitVar={sonKayitVar} />
      </View>
    </PKart>
  );
};

/** "cutoff in h:mm:ss" ⓘ craft.cutoff — sunucunun `cutoffAt`ından, saniyede bir. */
const KesimSatiri: React.FC<{ cutoffAt: string }> = ({ cutoffAt }) => {
  const t = useTema();
  const kesim = Date.parse(cutoffAt);
  const [simdi, setSimdi] = React.useState(() => Date.now());
  React.useEffect(() => {
    const id = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!Number.isFinite(kesim)) return null;
  return (
    <View style={stiller.kesimSatiri}>
      <PYazi testID="sk-tahta-kesim" rol="satirMetni" renk={t.renk.vurgu}>
        {tT('sk.terminal.kulvar.kesim', 'cutoff in')}
      </PYazi>
      <PYazi testID="sk-tahta-sayac" rol="satirMetni" renk={t.renk.vurgu} rakam>
        {sayacMetni(kesim - simdi)}
      </PYazi>
      <SkBilgiDugmesi kimlik="craft.cutoff" />
    </View>
  );
};

type GovdeProps = { hal: TahtaHali; kulvar?: TahtaKulvari; sonKayitVar: boolean };

const Govde: React.FC<GovdeProps> = ({ hal, kulvar, sonKayitVar }) => {
  if (hal.tur !== 'tahta') {
    return <PDurum testID="sk-tahta-durum" metin={tahtaHalMetni(hal) ?? ''} />;
  }
  const d = hal.veri;
  const donemli = kulvar ? kulvarDonemli(kulvar) : false;
  const enBuyuk = Math.max(0.01, ...d.rows.map(r => Math.abs(r.score)));
  const ipucu = kulvar ? katilmaIpucu(kulvar) : null;
  return (
    <>
      <SiradaSatiri oyuncu={d.players} kayitlar={sonKayitVar && donemli} />
      {d.rows.length === 0 ? (
        <PDurum testID="sk-tahta-bos" metin={kokDurumMetni('bos')} />
      ) : (
        <View style={stiller.satirlar}>
          {d.rows.map(satir => (
            <KulvarSatiri key={`${satir.rank}-${satir.userId}`} satir={satir} kulvar={kulvar} oran={Math.abs(satir.score) / enBuyuk} />
          ))}
        </View>
      )}
      {d.me && d.me.rank > d.rows.length ? (
        <>
          <PAyrac />
          <KulvarSatiri satir={d.me} kulvar={kulvar} oran={0} />
        </>
      ) : null}
      {!d.me && ipucu ? <PDurum testID="sk-tahta-katil" metin={ipucu} /> : null}
    </>
  );
};

/**
 * "N SIRADA" + (web `recordsOpen`) "· WINNER RECORDS OPEN AFTER EACH CUTOFF"
 * ⓘ boards.records — yalnız son kesim kaydı varken ve iki Craft kulvarında.
 * İki parça akış düzeninde: dar ekranda ikinci parça alt satıra iner, kesilmez.
 */
const SiradaSatiri: React.FC<{ oyuncu: number; kayitlar: boolean }> = ({ oyuncu, kayitlar }) => {
  const t = useTema();
  if (oyuncu <= 0 && !kayitlar) return null;
  return (
    <View style={stiller.akis}>
      {oyuncu > 0 ? (
        <PYazi testID="sk-tahta-sirada" rol="etiket" renk={t.renk.soluk}>
          {siradaMetni(oyuncu, seciliParaDili())}
        </PYazi>
      ) : null}
      {kayitlar ? (
        <View style={stiller.kayitlar}>
          <PYazi testID="sk-tahta-kayitlar" rol="etiket" renk={t.renk.soluk}>
            {tahtaT('sk.kesimKayit.kayitlarAcik')}
          </PYazi>
          <SkBilgiDugmesi kimlik="boards.records" />
        </View>
      ) : null}
    </View>
  );
};

/** Bir tablo satırı: taç/#sıra · ad · değer · ödül (yalnız sunucunun `reward`ı). */
const KulvarSatiri: React.FC<{ satir: TahtaSatiri; kulvar?: TahtaKulvari; oran: number }> = ({ satir, kulvar, oran }) => {
  const t = useTema();
  const dil = seciliParaDili();
  const yonu = kulvar ? kulvarYonu(kulvar, satir.score) : null;
  const renk = yonu === null ? t.renk.metin : yonu > 0 ? t.renk.veri : yonu < 0 ? t.renk.zarar : t.renk.soluk;
  const odul = odulMetni(satir.reward, dil);
  return (
    <View
      testID={`sk-tahta-satir-${satir.rank}`}
      accessible
      style={[stiller.satir, satir.you ? { borderColor: t.renk.vurgu } : stiller.cercevesiz]}
    >
      <View style={[stiller.cubuk, { width: `${Math.min(1, Math.max(0, oran)) * 100}%`, backgroundColor: saydam(renk, 0.1) }]} />
      <View style={stiller.sira}>
        {satir.rank === 1 ? (
          // Taç: RDL glif kuralı — ham piktograf değil ikon (iOS `crown.fill`, Arcade tablosu emsali).
          <View testID="sk-tahta-tac">
            <SezonIkon ad="crown.fill" boy={12} renk={t.renk.vurgu} />
          </View>
        ) : (
          <PYazi rol="satirMetni" renk={t.renk.soluk} rakam>
            {`#${satir.rank}`}
          </PYazi>
        )}
      </View>
      <PYazi testID={`sk-tahta-ad-${satir.rank}`} rol="satirMetni" renk={t.renk.metin} kalin={satir.you} style={stiller.ad}>
        {satir.handle}
      </PYazi>
      <View style={stiller.sag}>
        <PYazi testID={`sk-tahta-deger-${satir.rank}`} rol="satirMetni" renk={renk} rakam>
          {kulvar ? kulvarDegeri(kulvar, satir.score, dil) : sayiMetni(satir.score, dil, { min: 2, max: 2 })}
        </PYazi>
        {odul ? (
          <PYazi testID={`sk-tahta-odul-${satir.rank}`} rol="rozet" renk={t.renk.vurgu} rakam>
            {odul}
          </PYazi>
        ) : null}
      </View>
    </View>
  );
};

const stiller = StyleSheet.create({
  govde: { gap: 8 },
  grup: { gap: 4 },
  akis: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 6 },
  esnek: { flex: 1 },
  cip: { flex: 0 },
  donemSatiri: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kesimSatiri: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  kayitlar: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  satirlar: { gap: 4 },
  satir: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
    borderRadius: 4,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cercevesiz: { borderColor: 'transparent' },
  cubuk: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 4 },
  sira: { minWidth: 28 },
  ad: { flex: 1 },
  sag: { alignItems: 'flex-end', gap: 2 },
});
