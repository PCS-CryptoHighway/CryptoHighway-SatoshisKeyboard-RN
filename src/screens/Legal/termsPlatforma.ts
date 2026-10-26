// Şartlar platforma göre (Blok 480 · 485 · Server `termsPlatformaGore`).
// `termsOfUse.sections` Server `TERMS_EN/TR` KAYNAĞININ aynısıdır: Apple
// satırları ve Android eşleri birlikte, §6'da `androidTitle`
// (tools/nobet/kosullar_esitlik.py K1). Seçici Server kuralını uygular
// (K3 çıktıyı Server'ınkiyle karşılaştırır):
//   · Android eşi «On Android,» / «Android'de» ile başlar; Apple satırı hemen
//     üstündedir. Android'de Apple satırı, öbür platformlarda eş düşer.
//   · §5'in iki Apple ödeme maddesinin eşi yoktur; Android'de düşer.
//   · Android'de bölüm başlığı varsa `androidTitle`.
// Yeni bayt yok, onaylı satırın kendisi seçilir. Önekler iki dilin birleşimi:
// bir dilin öneki öbür dilin satırında geçmez.

export type LegalSection = {
  title: string;
  androidTitle?: string;
  content: string;
};

const ESLER = ['On Android,', '• On Android,', "Android'de", "• Android'de"];
const ESSIZ_APPLE = [
  '• Payment is charged to your Apple Account',
  '• Your Apple Account is charged for renewal',
  '• Ödeme, satın alma onayında Apple Hesabına',
  '• Apple Hesabın, mevcut dönemin',
];

const basliyor = (l: string, onekler: string[]) => onekler.some(o => l.startsWith(o));

export function termsPlatforma(
  sections: LegalSection[],
  platform: string,
): LegalSection[] {
  const android = platform === 'android';
  const apple = new Set<string>();
  const esler = new Set<string>();
  for (const s of sections) {
    const satirlar = s.content.split('\n');
    satirlar.forEach((l, i) => {
      if (basliyor(l, ESLER) && i > 0) {
        apple.add(satirlar[i - 1]);
        esler.add(l);
      }
      if (basliyor(l, ESSIZ_APPLE)) apple.add(l);
    });
  }
  const dusen = android ? apple : esler;
  return sections.map(({ androidTitle, ...s }) => ({
    ...s,
    title: android && androidTitle ? androidTitle : s.title,
    content: s.content
      .split('\n')
      .filter(l => !dusen.has(l))
      .join('\n'),
  }));
}
