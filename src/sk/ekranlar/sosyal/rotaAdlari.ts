/**
 * Sosyal ekranlarının rota adları (A-14). Ayrı dosya: ekranlar birbirine bu
 * adlarla gider, `rotalar.ts` ekranları içe aktarır — döngü doğmaz.
 * A-13 adı `Sk<Grup><Ekran>`: bütün gruplarda tek, kabuk adlarıyla çakışmaz
 * (`kayitDenetimi`; `__tests__/sk-sosyal/rotalar.test.ts`).
 */
export const SOSYAL_ROTA = {
  dunyaSohbeti: 'SkSosyalWorldChat',
  gelenKutusu: 'SkSosyalDmInbox',
  /** iOS `Screen.directMessage(peerId:peerUsername:)` — argümanlı, çekmeceden açılmaz. */
  direktMesaj: 'SkSosyalDirectMessage',
} as const;

export type DirektMesajParametreleri = { peerId: string; peerUsername: string };
