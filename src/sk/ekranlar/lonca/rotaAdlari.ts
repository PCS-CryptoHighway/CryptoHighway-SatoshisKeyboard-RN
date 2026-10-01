/** Lonca dilimi RN rota adları (A-20). Tek yerde: kayıt (`rotalar.ts`) ve itme aynı adı okur. */
export const LONCA_ROTA = {
  orderHub: 'SkOrderHub',
  clashLobi: 'SkClashLobi',
  /** iOS `MainFlowRouter.pushClashMatch(id:)` — argümanlı, `SKYol`da yok (ANDROID-PARITE §1.5). */
  clashMaci: 'SkClashMaci',
} as const;

export type ClashMaciParams = { clashId: string };
