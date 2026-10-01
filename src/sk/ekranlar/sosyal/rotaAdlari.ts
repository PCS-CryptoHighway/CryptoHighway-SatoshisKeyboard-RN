/**
 * Sosyal ekranlarının rota adları (A-14). Ayrı dosya: ekranlar birbirine bu
 * adlarla gider, `rotalar.ts` ekranları içe aktarır — döngü doğmaz.
 * `Sk` öneki: SK yığınındaki Classic rota adlarıyla (`Profile`, `Activity`…)
 * çakışmaz; `__tests__/sk-sosyal/rotalar.test.ts` sayar.
 */
export const SOSYAL_ROTA = {
  dunyaSohbeti: 'SkWorldChat',
  gelenKutusu: 'SkDmInbox',
  /** iOS `Screen.directMessage(peerId:peerUsername:)` — argümanlı, çekmeceden açılmaz. */
  direktMesaj: 'SkDirectMessage',
} as const;

export type DirektMesajParametreleri = { peerId: string; peerUsername: string };
