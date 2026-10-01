/**
 * Piyasa servisinin bağlantı kapısı (A-25; iOS `SKPiyasaServisi.baglanabilir`).
 * Adres ya da oturum yoksa istek KURULMAZ — gerçek çevrimdışının dürüst hâli
 * (OFFLINE). Ayrı dosya: testler kapıyı burada açar/kapatır, ağ katmanına
 * dokunmadan.
 */
import { API_URL } from '@env';
import { useAuthStore } from '../../store/authStore';

export const baglanabilir = (): boolean => Boolean(API_URL) && useAuthStore.getState().user != null;
