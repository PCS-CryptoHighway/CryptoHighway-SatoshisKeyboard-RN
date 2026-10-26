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

// Önekler arama tablosu anahtarıdır: ekranda görünmez, metin satırını eşler
// (tools/ch-dil/sabitDize.ts «nesne anahtarı» kuralı).
const ESLER = Object.keys({
  'On Android,': 1,
  '• On Android,': 1,
  "Android'de": 1,
  "• Android'de": 1,
});
const ESSIZ_APPLE = Object.keys({
  '• Payment is charged to your Apple Account': 1,
  '• Your Apple Account is charged for renewal': 1,
  '• Ödeme, satın alma onayında Apple Hesabına': 1,
  '• Apple Hesabın, mevcut dönemin': 1,
});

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
