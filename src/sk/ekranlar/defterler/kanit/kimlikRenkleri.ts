/**
 * KİMLİK RENKLERİ — VERİ (A-17). Temaya BAĞLANMAYAN renkler (iOS
 * `Color.swift`: "tema değil KİMLİK taşır"): eşya kademesinin çerçevesi ve
 * zemini, kimlik hatlarının aksanı, motif mürekkepleri. `useTema()`da
 * karşılıkları yok; değerler iOS'tan BİREBİR (origin/sk @ 4e6228de).
 * Tema rolü olanlar (`brandRed` = zarar, `brandPurple` = menekşe,
 * `brandGold`) burada DEĞİL — ekranda `useTema().renk`ten okunur.
 *
 * `#`siz büyük harf hex (`tema/tokens.ts` biçimi); `renkDizesi(hex, alfa)` ile çizilir.
 */
import type { EsyaKademesi } from '../sicil/envanter';
import type { KimlikHatti } from './kanitKozmetikleri';

/** `Color.swift` — `ItemTier.frameBorderColor` (primal hariç: o `brandRed`, tema rolü). */
export const KADEME_CERCEVE_RENGI: Record<Exclude<EsyaKademesi, 'PRIMAL_ANCIENT'>, string> = {
  STANDARD: '6B7280', // demirGri            · Color.swift:718
  PARAGON: '3B82F6', //  tierParagon         · Color.swift:228
  ANCIENT: 'F97316', //  tierAncient         · Color.swift:230
};

/** `ItemTier.backgroundColor` — `kademeZemin*Hex` · Color.swift:818-821. */
export const KADEME_ZEMINI: Record<EsyaKademesi, string> = {
  STANDARD: '1F2937',
  PARAGON: '1E3A5F',
  ANCIENT: '3D1F00',
  PRIMAL_ANCIENT: '3B0000',
};

/** Köşe taşları (`TierFrameView.cornerGems`): paragon `brandBlue`, ancient `ItemTier.ancient.nameColor`. */
export const KOSE_TASI_RENGI = {
  PARAGON: '60A5FA', // brandBlue        · Color.swift:98
  ANCIENT: 'FB923C', // kademeAncientAd  · Color.swift:814
} as const;

/** `IdentitySet.accent` → `KimlikRenkleri` · KimlikRenkleri.swift:34-38. */
export const KIMLIK_AKSANI: Record<KimlikHatti, string> = {
  bushido: 'D9A441',
  tempest: '35E0FF',
  tetsu: 'E0562B',
};

/** Motif mürekkepleri (`TierFrameView` bushido/tetsu motifleri). */
export const MOTIF_RENGI = {
  ensoKagit: 'E8E0CD', //    Color.swift:132
  muhurKirmizi: 'A32C2C', // Color.swift:755
  demirGri: '6B7280', //     Color.swift:718
} as const;
