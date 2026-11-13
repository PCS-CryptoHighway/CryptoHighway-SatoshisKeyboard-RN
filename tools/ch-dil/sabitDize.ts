/**
 * CH Classic sabit dize tarayıcısı (RN-ch-dil 2026-10-08).
 *
 * Sorun: CH 1.3 ekranlarının bir kısmı oyuncu metnini i18n tablosundan değil
 * koddan okuyor. Sabit TÜRKÇE dize EN oyuncuya Türkçe görünür (LFA "Nasıl
 * Oynanır?" sayfaları, Cüzdan Barbell metni, LFA Equipment …); sabit
 * İNGİLİZCE dize TR oyuncuya İngilizce görünür (Satış geçmişi diyaloğu, TP/SL
 * sayfası, kart etiketleri …).
 *
 * Tarama TypeScript AST'si üstünden (yorumlar ve tip adları kendiliğinden
 * dışarıda): `src/` altındaki ts/tsx, `src/sk/` (kendi nöbetleri var) ve
 * yönetici ekranları (oyuncuya görünmez) hariç.
 *
 * - TR sızıntısı: log/konsol çağrısı dışındaki her dize ya da JSX metni;
 *   Türkçe harf (ğüşıöç…) ya da ASCII yazılmış Türkçe kelime ("Alis", "Durum").
 * - EN sızıntısı: oyuncunun okuduğu yerlerdeki İngilizce dize — JSX metni,
 *   görünen JSX özellikleri (`title=` `label=` `placeholder=` …), görünen
 *   nesne alanları (`title:` `message:` `label:` …), `Alert.alert` ve
 *   `{koşul ? 'A' : 'B'}` JSX ifadeleri. `t('…')` / `i18n.t` içi sayılmaz.
 *   Kanonik terim (iki dilde aynı: COMBO, CPS, TP / SL, Gold …) sayılmaz.
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecSync as execSync } from '../jest/altSurec';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

export const KOK = path.resolve(__dirname, '../..');

const KAPSAM_DISI = [
  /^src\/sk\//,
  /^src\/screens\/Admin\//,
  /^src\/components\/Admin\//,
  /^src\/services\/admin\//,
  /^src\/navigations\/AdminNavigator/,
  /^src\/services\/log\//,
  /__tests__|\.test\.|\.d\.ts$/,
];

export const kapsamDosyalari = (): string[] =>
  execSync('git ls-files src', { cwd: KOK, encoding: 'utf8' })
    .split('\n')
    .filter(f => /\.tsx?$/.test(f) && !KAPSAM_DISI.some(re => re.test(f)));

const TR_HARF = /[ğüşıöçĞÜŞİÖÇ]/;
/** ASCII yazılmış Türkçe (tam kelime). Liste dar: yalnız CH'de görülenler + sık UI sözleri. */
const TR_ASCII = /\b(Alis|Satis|Durum|Fiyat|Dolum|Orani|Tamam|Evet|Hayir|Kapat|Kaydet|Iptal|Bildirim|Yukleniyor|Hata|Basarili|Gizle|Goster|Henuz|Yok|Devam|Geri|adet|Aktif|Pasif|Kalan|Miktar|Otomatik|Animasyonu|Lazerleri|mevcut)\b/;

/** İki dilde aynı kalan oyuncu terimleri (tr.json'da EN = TR olanlar + oyun HUD kısaltmaları). */
// LOADOUT çıktı (RN Blok 402, KARAR 120 b): TR «TEÇHİZAT» → düz literal artık sabit dize sayılır.
// COMBO · UPGRADE çıktı (RN Blok 428, KARAR 122 c): TR «KOMBO» · «Yükselt».
export const KANONIK = new Set([
  'CPS', 'CPC', 'CPT', 'MR', 'LFA', 'OVERLOAD', 'LASERS',
  'GOLD', 'Gold', 'PREMIUM', 'Premium', 'TP', 'SL', 'TP / SL', 'TP/SL', 'uPNL', 'PNL', 'PnL',
  'BID', 'ASK', 'AD', 'SLOT', 'XP', 'Market', 'Limit', 'Signal', 'Terminal', 'Caravan',
  'Merchant', 'CryptoMarket', 'CryptoHighway', 'Barbell Strategy', 'Item', 'Pro', 'Swap',
  'Streak', 'Trade', 'MTPI', 'LTPI', 'Bull', 'Bear', 'ADMIN',
  // iOS CH TR'de de aynı (Localizable.strings "Long" = "Long", pro.zone.long = LONG); birimler
  'Long', 'Short', 'LONG', 'SHORT', 'SPOT', 'USD', 'USDT', 'FightArena', 'NFTs', 'ITEM',
  // pozisyon rozeti üçlüsü HOLD · BULL · BEAR (tr.json Bull/Bear iki dilde aynı; aynı rol aynı söz)
  'HOLD', 'BULL', 'BEAR',
]);

const GORUNEN_OZELLIK = new Set([
  'title', 'label', 'placeholder', 'message', 'subtitle', 'description', 'text',
  'buttonText', 'emptyText', 'emptyTitle', 'emptyDescription', 'confirmText',
  'cancelText', 'header', 'headerTitle', 'body', 'caption', 'hint', 'primaryLabel',
  'secondaryLabel', 'tabBarLabel', 'statLabel',
]);
const GORUNEN_ALAN = new Set([
  'title', 'label', 'message', 'subtitle', 'description', 'text', 'text1', 'text2',
  'body', 'headerTitle', 'tabBarLabel', 'statLabel', 'emptyTitle', 'emptyDescription',
  'buttonText', 'confirmText', 'cancelText', 'caption', 'lockMessage',
]);

const GORUNEN_DEGISKEN = /(label|title|text|message|caption|subtitle|description|placeholder)$/i;
const harfli = (s: string) => /[A-Za-zğüşıöçĞÜŞİÖÇ]{2,}/.test(s);
/** Renk, anahtar yolu (`auth.user_not_found`), tanımlayıcı (`snake_case`) — metin değil. */
const kodMu = (s: string) => /^#[0-9a-f]{3,8}$/i.test(s.trim()) || /^[a-z][\w-]*(\.[\w-]+)+$/.test(s.trim()) || /^[a-z]+_[a-z_]+$/.test(s.trim());
const kanonikMi = (s: string) => {
  const t = s.trim();
  if (KANONIK.has(t)) return true;
  // emoji/simge/sayı + kanonik terim ("🏆 MR LEADERBOARD" değil; "⚡ CPS" evet)
  const kelime = t.replace(/[^\p{L}\s/]/gu, ' ').trim().split(/\s+/).filter(k => /\p{L}/u.test(k));
  return kelime.length > 0 && kelime.every(k => KANONIK.has(k));
};

const cagriAdi = (n: ts.CallExpression): string => n.expression.getText();
const LOG_CAGRI = /^(console\.\w+|logger\.\w+|log\.\w+|\w*[Ll]ogger(\(.*\))?\.\w+|createUILogger\(.*\)\.\w+)$/;
const T_CAGRI = /^(t|i18n\.t|i18next\.t|this\.t)$/;

/** Düğüm bir log çağrısının ya da `t()` çağrısının içinde mi? */
const atadaCagri = (n: ts.Node, re: RegExp): boolean => {
  for (let p = n.parent; p; p = p.parent) {
    if (ts.isCallExpression(p) && re.test(cagriAdi(p))) return true;
    if (ts.isNewExpression(p) && /Error$/.test(p.expression.getText()) && re === LOG_CAGRI) return true;
  }
  return false;
};

export type Sizinti = { dosya: string; satir: number; tur: 'tr' | 'en'; metin: string };

/** `{koşul ? 'A' : 'B'}` · `{'A'}` · `{x ?? 'A'}` — JSX çocuğu ifadedeki dize. */
const ESITLIK = new Set([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken]);
/** Koşul/birleştirme zincirinde yukarı çıkar; karşılaştırma işleneni (`x === 'up'`) görünen metin değildir → undefined. */
const ifadeUstu = (n: ts.Node): ts.Node | undefined => {
  let p: ts.Node | undefined = n.parent;
  let c: ts.Node = n;
  while (p && (ts.isConditionalExpression(p) || ts.isParenthesizedExpression(p) || ts.isBinaryExpression(p) || ts.isTemplateSpan(p) || ts.isTemplateExpression(p))) {
    if (ts.isBinaryExpression(p) && ESITLIK.has(p.operatorToken.kind)) return undefined;
    if (ts.isConditionalExpression(p) && p.condition === c) return undefined;
    c = p;
    p = p.parent;
  }
  return p;
};

const jsxIfadeDizesi = (n: ts.Node): boolean => {
  const p = ifadeUstu(n);
  return !!p && ts.isJsxExpression(p) && !!p.parent && (ts.isJsxElement(p.parent) || ts.isJsxFragment(p.parent));
};

const alertArgMi = (n: ts.Node): boolean =>
  !!n.parent && ts.isCallExpression(n.parent) && /^Alert\.alert$/.test(cagriAdi(n.parent));

const gorunenOzellik = (n: ts.Node): boolean => {
  let p = ifadeUstu(n);
  if (p && ts.isJsxExpression(p)) p = p.parent;
  if (p && ts.isJsxAttribute(p)) return GORUNEN_OZELLIK.has(p.name.getText());
  // `const statusLabel = koşul ? 'Accepted' : …` — adı görünen metin söyleyen değişken
  // tip etiketli sabit (`const DEFAULT_TITLE: LeaderboardTitle = 'wallet'`) kimliktir, metin değil
  if (p && ts.isVariableDeclaration(p)) return GORUNEN_DEGISKEN.test(p.name.getText()) && (!p.type || p.type.kind === ts.SyntaxKind.StringKeyword);
  // `get lockMessage() { return '…' }` · `title: () => '…'` — görünen adlı erişimci/fonksiyonun dönüşü
  if (p && (ts.isReturnStatement(p) || ts.isArrowFunction(p))) {
    for (let f: ts.Node | undefined = p; f; f = f.parent) {
      if (ts.isGetAccessorDeclaration(f) || ts.isMethodDeclaration(f)) return GORUNEN_ALAN.has(f.name.getText());
      if ((ts.isArrowFunction(f) || ts.isFunctionExpression(f)) && f.parent && ts.isPropertyAssignment(f.parent)) return GORUNEN_ALAN.has(f.parent.name.getText());
      if (ts.isFunctionDeclaration(f) || ts.isSourceFile(f)) return false;
    }
  }
  if (p && ts.isPropertyAssignment(p) && p.initializer !== undefined) {
    const ad = p.name.getText().replace(/['"]/g, '');
    // API katmanının hata nesnesi: UI `t(appError.key)` gösterir (`utils/error.ts`), `message` geliştirici metni.
    if (ad === 'message' && /^src\/services\//.test(n.getSourceFile().fileName)) return false;
    return GORUNEN_ALAN.has(ad);
  }
  return false;
};

export const dosyaTara = (dosya: string, kaynak?: string): Sizinti[] => {
  const metin = kaynak ?? readFileSync(path.join(KOK, dosya), 'utf8');
  const sf = ts.createSourceFile(dosya, metin, ts.ScriptTarget.Latest, true,
    dosya.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: Sizinti[] = [];
  const ekle = (n: ts.Node, tur: 'tr' | 'en', s: string) =>
    out.push({ dosya, satir: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1, tur, metin: s.replace(/\s+/g, ' ').trim().slice(0, 90) });

  const gez = (n: ts.Node) => {
    const dizeMi = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n);
    const jsxMetin = ts.isJsxText(n);
    if (dizeMi || jsxMetin) {
      const s = jsxMetin ? n.getText(sf) : (n as ts.LiteralLikeNode).text;
      const importMu = !!n.parent && (ts.isImportDeclaration(n.parent) || ts.isExportDeclaration(n.parent) || ts.isExternalModuleReference(n.parent) || ts.isLiteralTypeNode(n.parent));
      // Görünmeyen dize: karşılaştırma işleneni (`code === 'INVALID_CREDENTİAL'` — sunucunun TR yerel büyük harfi) ve nesne anahtarı (`{ 'Kullanım Koşulları': aç }` — çeviri metnini eşleyen arama tablosu).
      const gorunmez = !!n.parent && ((ts.isBinaryExpression(n.parent) && ESITLIK.has(n.parent.operatorToken.kind)) || ((ts.isPropertyAssignment(n.parent) || ts.isPropertyDeclaration(n.parent)) && n.parent.name === n));
      if (!importMu && !gorunmez && harfli(s) && !atadaCagri(n, LOG_CAGRI)) {
        if (TR_HARF.test(s) || TR_ASCII.test(s)) ekle(n, 'tr', s);
        else if (!atadaCagri(n, T_CAGRI) && !kanonikMi(s) && !kodMu(s)) {
          if (jsxMetin && s.trim()) ekle(n, 'en', s);
          else if (dizeMi && (jsxIfadeDizesi(n) || alertArgMi(n) || gorunenOzellik(n))) ekle(n, 'en', s);
        }
      }
    }
    ts.forEachChild(n, gez);
  };
  gez(sf);
  return out;
};

export const hepsiniTara = (): Sizinti[] => kapsamDosyalari().flatMap(f => dosyaTara(f));

export const dosyaSayilari = (l: Sizinti[], tur: 'tr' | 'en'): Record<string, number> => {
  const o: Record<string, number> = {};
  for (const s of l) if (s.tur === tur) o[s.dosya] = (o[s.dosya] ?? 0) + 1;
  return Object.fromEntries(Object.entries(o).sort());
};
