// Şartlar platforma göre (Blok 480 · Server `termsPlatformaGore`, Blok 474).
// `termsOfUse.sections` Server `/terms?platform=android` metninin aynısıdır
// (tools/nobet/kosullar_esitlik.py). Android dışında §5'in Android maddesi
// düşülür: iOS'ta Google Play anılmaz (Apple Guideline 2.3.10). Yeni bayt yok,
// onaylı satırın kendisi seçilir.

export type LegalSection = {
  title: string;
  content: string;
};

const ANDROID_ONEKLERI = ['• On Android,', "• Android'de"];

export function termsPlatforma(
  sections: LegalSection[],
  platform: string,
): LegalSection[] {
  if (platform === 'android') return sections;
  return sections.map(s => ({
    ...s,
    content: s.content
      .split('\n')
      .filter(l => !ANDROID_ONEKLERI.some(o => l.startsWith(o)))
      .join('\n'),
  }));
}
