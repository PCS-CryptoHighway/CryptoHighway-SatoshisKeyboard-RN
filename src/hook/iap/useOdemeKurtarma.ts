import { useEffect } from 'react';
import { initConnection } from 'react-native-iap';
import { useAuthStore } from '../../store/authStore';
import { createUILogger } from '../../utils/logger';
import { baglandi } from './odemeMerkezi';

const logger = createUILogger('Hook:IAPRecovery');

/**
 * AÇILIŞTA KURTARMA (PLAY-PARA 2026-10-01; RN A-16 bulgu 1).
 *
 * `react-native-iap` 14.5 bağlantıda `availablePurchases`ı doldurmaz; A-4'ün
 * kurtarma effect'i bu yüzden hiç koşmuyordu. Üstelik kurtarma yalnız bir
 * mağaza kancası bağlıyken mümkündü — oyuncu mağazayı açmazsa ödenmiş ama
 * teslim edilmemiş alım Play'in 3 günlük iade süresine kadar beklerdi.
 *
 * Kök kanca: oturum açılınca (misafir dahil) Play bağlantısını kurar ve
 * `odemeMerkezi.baglandi()` ile onaylanmamış alımları teslim eder; aynı anda
 * uygulama genelindeki TEK alım dinleyicisini kurar (iOS `IAPManager`
 * açılışta `Transaction.updates` + bitmemiş işlemler ikizi). Kullanıcı başına
 * bir kez; bağlantı ya da teslim düşerse sonraki bağlantı yeniden dener.
 */
export function useOdemeKurtarma(): void {
  const uid = useAuthStore(s => s.user?.uid ?? null);
  useEffect(() => {
    if (!uid) return;
    let iptal = false;
    initConnection()
      .then(bagli => {
        if (bagli && !iptal) return baglandi();
        return undefined;
      })
      .catch(error => logger.warn('IAP connection for recovery failed', error));
    return () => {
      iptal = true;
    };
  }, [uid]);
}
