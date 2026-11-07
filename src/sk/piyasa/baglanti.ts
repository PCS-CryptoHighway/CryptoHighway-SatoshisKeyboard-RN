/**
 * Piyasa servisinin bağlantı kapısı (A-25; iOS `SKPiyasaServisi.baglanabilir`).
 * Adres ya da oturum yoksa istek KURULMAZ — gerçek çevrimdışının dürüst hâli
 * (OFFLINE). Ayrı dosya: testler kapıyı burada açar/kapatır, ağ katmanına
 * dokunmadan.
 */
import { API_URL } from '@env';
import { useAuthStore } from '../../store/authStore';

/**
 * Kapının saf kararı (RN X46): adres + yerel oturum → iki soru. `@env` derlemede gömülür (testte değiştirilemez); karar
 * bu yüzden girdileriyle sınanır, aşağıdaki iki sarıcı yalnız gerçek değerleri verir.
 */
export const kapiKarari = (adresVar: boolean, oturumVar: boolean) => ({
  baglanabilir: adresVar && oturumVar,
  oturumsuz: adresVar && !oturumVar,
});

/** Gerçek girdiler TEK yerden: iki soru aynı okumadan gelir (biri ötekinden bağımsız tersine dönemez). */
const kapi = () => kapiKarari(Boolean(API_URL), useAuthStore.getState().user != null);

export const baglanabilir = (): boolean => kapi().baglanabilir;

/**
 * İstek kurulamıyorsa sebep oturum mu (iOS `SKM3Istemci.oturumsuz`, KARAR 93 · Blok 240; RN X46): adres VAR ama yerel
 * oturum yok → bağlantı yok değil, hesap bağlanmalı (OFFLINE yalan olur). Adres yoksa gerçek çevrimdışı. Oturum kaynağı
 * kapınınkiyle aynı (`useAuthStore.user`).
 */
export const oturumsuz = (): boolean => kapi().oturumsuz;
