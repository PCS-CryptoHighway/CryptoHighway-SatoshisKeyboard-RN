/**
 * Piyasa sözleşmesinin ŞEKİL okuyucusu (A-25) — Server'ın TypeScript DTO'su ile
 * RN'nin `tipler.ts`i AYNI kuralla okunur, sonra derin eşitlikle karşılaştırılır.
 *
 * Şekil: `{t:'string'|'number'|'boolean'|'null'|'unknown'}` ·
 *        `{t:'enum', v:[…]}` (dize birlikleri ve Prisma enum'ları, sıralı) ·
 *        `{t:'obj', f:{alan: şekil}}` · `{t:'arr', e: şekil}` · `{t:'or', a:[…]}`.
 * `interface … extends`, `A & B`, `Promise<X>`, `(typeof X)[number]` (X = dize
 * değişmezlerinden `as const` dizi) ve dosyalar arası tip adları çözülür; çözülemeyen ad `{t:'ref', ad}` kalır (test onu kırmızı görür).
 *
 * Bu dosya hem jest'ten (`require`) hem üreticiden (`createRequire`) okunur;
 * ürün paketine girmez.
 */
const ts = require('typescript');

const ilkel = t => ({ t });

/** Birliği düzle, dize değişmezleri → enum, sırala, tekrarı at. */
const birlik = parcalar => {
  const duz = [];
  for (const p of parcalar) (p.t === 'or' ? p.a : [p]).forEach(x => duz.push(x));
  const tekil = [];
  for (const k of duz) if (!tekil.some(x => JSON.stringify(x) === JSON.stringify(k))) tekil.push(k);
  // Dize değişmezleri ve Prisma enum'ları aynı alanda → tek enum.
  const enumlar = tekil.filter(x => x.t === 'enum');
  const digerleri = tekil.filter(x => x.t !== 'enum');
  if (enumlar.length > 1) digerleri.push({ t: 'enum', v: [...new Set(enumlar.flatMap(e => e.v))].sort() });
  else digerleri.push(...enumlar);
  if (digerleri.length === 1) return digerleri[0];
  return { t: 'or', a: digerleri.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))) };
};

const birlestir = (a, b) => {
  if (a.t !== 'obj' || b.t !== 'obj') return { t: 'ref', ad: 'birlestirilemez' };
  return { t: 'obj', f: { ...a.f, ...b.f } };
};

/**
 * @param {{ ad: string, metin: string }[]} dosyalar  TS kaynakları
 * @param {Record<string, string[]>} disEnumlar         Prisma enum'ları (ad → değerler)
 */
const okuyucu = (dosyalar, disEnumlar = {}) => {
  const bildirimler = new Map();
  const fonksiyonlar = new Map();
  /** `export const X = ['a', 'b'] as const` → X → ['a', 'b'] (`(typeof X)[number]` için). */
  const sabitDiziler = new Map();
  const kaynaklar = dosyalar.map(d => ts.createSourceFile(d.ad, d.metin, ts.ScriptTarget.Latest, true));
  for (const sf of kaynaklar) {
    sf.forEachChild(n => {
      if ((ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) && n.name) bildirimler.set(n.name.text, n);
      if (ts.isFunctionDeclaration(n) && n.name) fonksiyonlar.set(n.name.text, n);
      if (ts.isVariableStatement(n)) {
        for (const d of n.declarationList.declarations) {
          let i = d.initializer;
          if (i && ts.isAsExpression(i) && i.type.getText() === 'const') i = i.expression;
          if (ts.isIdentifier(d.name) && i && ts.isArrayLiteralExpression(i) && i.elements.length > 0 && i.elements.every(ts.isStringLiteral)) {
            sabitDiziler.set(d.name.text, i.elements.map(e => e.text));
          }
        }
      }
    });
  }

  const tip = (node, yigin = []) => {
    if (!node) return ilkel('unknown');
    switch (node.kind) {
      case ts.SyntaxKind.StringKeyword: return ilkel('string');
      case ts.SyntaxKind.NumberKeyword: return ilkel('number');
      case ts.SyntaxKind.BooleanKeyword: return ilkel('boolean');
      case ts.SyntaxKind.NullKeyword: return ilkel('null');
      case ts.SyntaxKind.VoidKeyword: return ilkel('null');
      default: break;
    }
    if (ts.isParenthesizedTypeNode(node)) return tip(node.type, yigin);
    if (ts.isLiteralTypeNode(node)) {
      if (node.literal.kind === ts.SyntaxKind.NullKeyword) return ilkel('null');
      if (ts.isStringLiteral(node.literal)) return { t: 'enum', v: [node.literal.text] };
      if (node.literal.kind === ts.SyntaxKind.TrueKeyword || node.literal.kind === ts.SyntaxKind.FalseKeyword) {
        return ilkel('boolean');
      }
      return ilkel('number');
    }
    if (ts.isUnionTypeNode(node)) return birlik(node.types.map(x => tip(x, yigin)));
    if (ts.isIntersectionTypeNode(node)) {
      return node.types.map(x => tip(x, yigin)).reduce((a, b) => birlestir(a, b));
    }
    if (ts.isArrayTypeNode(node)) return { t: 'arr', e: tip(node.elementType, yigin) };
    if (ts.isIndexedAccessTypeNode(node) && node.indexType.getText() === 'number') {
      let nesneTipi = node.objectType;
      while (ts.isParenthesizedTypeNode(nesneTipi)) nesneTipi = nesneTipi.type;
      const dizi = ts.isTypeQueryNode(nesneTipi) ? sabitDiziler.get(nesneTipi.exprName.getText()) : undefined;
      if (dizi) return { t: 'enum', v: [...new Set(dizi)].sort() };
    }
    // RN X41: `KlinesSorgusu['interval']` — bildirilmiş tipin adlı alanı (Server klines.service `KlinesCevabi`).
    if (ts.isIndexedAccessTypeNode(node) && ts.isLiteralTypeNode(node.indexType) && ts.isStringLiteral(node.indexType.literal)) {
      const ust = tip(node.objectType, yigin);
      const alan = node.indexType.literal.text;
      if (ust.t === 'obj' && ust.f[alan]) return ust.f[alan];
    }
    if (ts.isTypeLiteralNode(node)) return nesne(node.members, yigin);
    if (ts.isTypeReferenceNode(node)) {
      const ad = node.typeName.getText();
      if (ad === 'Promise' || ad === 'Readonly') return tip(node.typeArguments?.[0], yigin);
      if ((ad === 'Array' || ad === 'ReadonlyArray') && node.typeArguments?.[0]) {
        return { t: 'arr', e: tip(node.typeArguments[0], yigin) };
      }
      return ada(ad, yigin);
    }
    return { t: 'ref', ad: node.getText() };
  };

  const nesne = (uyeler, yigin) => {
    const f = {};
    for (const u of uyeler) {
      if (!ts.isPropertySignature(u) || !u.name) continue;
      const s = tip(u.type, yigin);
      f[u.name.getText().replace(/['"]/g, '')] = u.questionToken ? birlik([s, ilkel('null')]) : s;
    }
    return { t: 'obj', f };
  };

  const ada = (ad, yigin = []) => {
    if (disEnumlar[ad]) return { t: 'enum', v: [...disEnumlar[ad]].sort() };
    const b = bildirimler.get(ad);
    if (!b || yigin.includes(ad)) return { t: 'ref', ad };
    const y = [...yigin, ad];
    if (ts.isTypeAliasDeclaration(b)) return tip(b.type, y);
    let s = nesne(b.members, y);
    for (const h of b.heritageClauses ?? []) {
      for (const ust of h.types) s = birlestir(ada(ust.expression.getText(), y), s);
    }
    return s;
  };

  /** Fonksiyonun bildirilen dönüş tipi (Promise açılır). */
  const donus = fonksiyonAdi => {
    const f = fonksiyonlar.get(fonksiyonAdi);
    return f ? tip(f.type) : { t: 'ref', ad: `fonksiyon:${fonksiyonAdi}` };
  };

  return { ada, donus, tip, kaynaklar };
};

/** Prisma `enum Ad { A B }` blokları. */
const prismaEnumlari = metin => {
  const out = {};
  for (const m of metin.matchAll(/^enum\s+(\w+)\s*\{([^}]*)\}/gm)) {
    out[m[1]] = m[2]
      .split('\n')
      .map(s => s.replace(/\/\/.*$/, '').trim())
      .filter(s => /^\w+$/.test(s));
  }
  return out;
};

/** `/a/:id/b` · `/a/${x}/b` · `/a/\(x)/b` → `/a/{}/b`. */
const yolNormal = p =>
  ('/' + p.split('?')[0].replace(/^\/+/, ''))
    .replace(/:[A-Za-z_]+/g, '{}')
    .replace(/\$\{[^}]*\}/g, '{}')
    .replace(/\\\([^)]*\)/g, '{}')
    .replace(/\/+$/, '');

/** Okunur şekil metni (hata iletisi için). */
const yaz = s => {
  switch (s.t) {
    case 'obj': return `{ ${Object.keys(s.f).sort().map(k => `${k}: ${yaz(s.f[k])}`).join('; ')} }`;
    case 'arr': return `${yaz(s.e)}[]`;
    case 'or': return s.a.map(yaz).join(' | ');
    case 'enum': return s.v.map(v => `'${v}'`).join(' | ');
    case 'ref': return `?${s.ad}`;
    default: return s.t;
  }
};

/** İki şekil arasındaki farklar, yol yol (boş = eşit). */
const farklar = (a, b, yol = '') => {
  if (a.t !== b.t) return [`${yol || '·'}: ${yaz(a)} ≠ ${yaz(b)}`];
  if (a.t === 'obj') {
    const out = [];
    for (const k of new Set([...Object.keys(a.f), ...Object.keys(b.f)])) {
      if (!(k in a.f)) out.push(`${yol}.${k}: yalnız ikincide`);
      else if (!(k in b.f)) out.push(`${yol}.${k}: yalnız birincide`);
      else out.push(...farklar(a.f[k], b.f[k], `${yol}.${k}`));
    }
    return out;
  }
  if (a.t === 'arr') return farklar(a.e, b.e, `${yol}[]`);
  if (JSON.stringify(a) !== JSON.stringify(b)) return [`${yol || '·'}: ${yaz(a)} ≠ ${yaz(b)}`];
  return [];
};

module.exports = { okuyucu, prismaEnumlari, yolNormal, yaz, farklar, birlik };
