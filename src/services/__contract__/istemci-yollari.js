/**
 * RN'nin sunucuya attığı her REST çağrısı — kaynaktan (TypeScript AST).
 *
 * Yakalanan biçimler:
 *   • `<ad>Client.<get|post|put|patch|delete>('/yol' | `/yol/${id}`, …)`
 *     (`apiClient`, `leaderboardClient`, `caravanClient`, … — adı `Client`
 *     ile biten her alıcı). `new ApiClient({ baseURL: API_URL + '/önek' })`
 *     ile kurulan istemcinin öneki yola eklenir.
 *   • `fetch(`${API_URL}/yol`, { method })`.
 *   • Yerel sarmalayıcı: `guvenliGet('/yol')` — gövdesi ilk parametreyi
 *     `<ad>Client.<m>(yol)`a aynen geçiren fonksiyon (A-10 `sk.service.ts`),
 *     ya da `fetch`/`getir`e `${taban}${yol}` diye geçiren fonksiyon
 *     (`jsonGetir('/market/tickers', …)`, `pazarIstemcisi.ts`).
 *   • Enjekte istemci: `istemci('/yol', 'GET')` · `b.istemci(…, 'POST', g)` —
 *     yöntem ikinci argümanda yazılı (`sk/terminal/servis.ts`). Yöntemi
 *     değişken olan çağrı içteki geçiştir, sayılmaz.
 *   • Taban adresi değişken `fetch`/`getir`: `ortam.getir(`${taban}${YOL}`,
 *     { method })` — ilk `${…}` taban, gerisi yol (`rehber/huni.ts`).
 * Dosya düzeyi `const YOL = '/a'` sabiti yol yerine çözülür.
 * Şablon parçası `${…}` → `{}` (sunucu tarafında `:param`).
 * Binance klasörü dışarıda (A-2'nin sökümü; sunucuya gitmez).
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const METHODS = new Set(['get', 'post', 'put', 'patch', 'delete']);
const HARIC = [/\/services\/binance\//, /\/__contract__\//, /\/__tests__\//];

const walk = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    return /\.(ts|tsx)$/.test(e.name) && !/\.d\.ts$/.test(e.name) ? [p] : [];
  });

/**
 * `'/a'` · `` `/a/${x}` `` · `API_URL + '/a'` · `YOL` (dosya sabiti) → '/a/{}';
 * çözülemezse null.
 */
const literalPath = (node, sf, sabitler = new Map()) => {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isIdentifier(node) && sabitler.has(node.text)) return sabitler.get(node.text);
  if (ts.isTemplateExpression(node)) {
    let s = node.head.text;
    for (const span of node.templateSpans) {
      const e = span.expression;
      const deger = e.getText(sf) === 'API_URL' ? ''
        : ts.isIdentifier(e) && sabitler.has(e.text) ? sabitler.get(e.text) : '{}';
      s += deger + span.literal.text;
    }
    return s;
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const l = node.left.getText(sf) === 'API_URL' ? '' : literalPath(node.left, sf, sabitler);
    // `'/items/' + id` — sağdaki çalışma anı değeri bir yol segmentidir.
    const r = literalPath(node.right, sf, sabitler) ?? (l !== null && l.endsWith('/') ? '{}' : null);
    return l === null || r === null ? null : l + r;
  }
  return null;
};

/** `fetch(…)` · `getir(…)` · `ortam.getir(…)`. */
const fetchBenzeri = callee =>
  (ts.isIdentifier(callee) && (callee.text === 'fetch' || callee.text === 'getir')) ||
  (ts.isPropertyAccessExpression(callee) && callee.name.text === 'getir');

/** `` `${taban}/a` `` — baştaki `${…}` taban adres mi (API_URL dışında)? */
const tabanliSablon = (node, sf) =>
  ts.isTemplateExpression(node) && node.head.text === '' && node.templateSpans.length > 0 &&
  node.templateSpans[0].expression.getText(sf) !== 'API_URL';

/** `` `${taban}/a/${YOL}` `` → '/a' + YOL; taban atlanır. */
const tabanSonrasi = (node, sf, sabitler) => {
  const [ilk, ...geri] = node.templateSpans;
  let s = ilk.literal.text;
  for (const span of geri) {
    const e = span.expression;
    s += (ts.isIdentifier(e) && sabitler.has(e.text) ? sabitler.get(e.text) : '{}') + span.literal.text;
  }
  return s;
};

/** `fetch(url, { method: 'POST' })` → 'POST'; yazılı değilse GET. */
const initYontemi = init => {
  if (init && ts.isObjectLiteralExpression(init)) {
    for (const pr of init.properties) {
      if (ts.isPropertyAssignment(pr) && ts.isIdentifier(pr.name) && pr.name.text === 'method' &&
          ts.isStringLiteralLike(pr.initializer)) {
        return pr.initializer.text.toLowerCase();
      }
    }
  }
  return 'get';
};

const normalize = p => {
  const clean = p.split('?')[0].replace(/\{\}[^/]*/g, '{}');
  return ('/' + clean.replace(/^\/+/, '')).replace(/\/+$/, '') || '/';
};

const istemciYollari = srcRoot => {
  const calls = [];
  for (const file of walk(srcRoot)) {
    const rel = path.relative(path.dirname(srcRoot), file);
    if (HARIC.some(re => re.test('/' + rel))) continue;
    const sf = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    // Dosya düzeyi yol sabitleri: `const YOL = '/logs/error'`.
    const sabitler = new Map();
    for (const st of sf.statements) {
      if (!ts.isVariableStatement(st) || !/^const\b/.test(st.declarationList.getText(sf))) continue;
      for (const d of st.declarationList.declarations) {
        if (ts.isIdentifier(d.name) && d.initializer && ts.isStringLiteralLike(d.initializer) &&
            d.initializer.text.startsWith('/')) {
          sabitler.set(d.name.text, d.initializer.text);
        }
      }
    }
    // Bu dosyada kurulan istemcilerin önekleri.
    const prefixes = new Map();
    const visitNew = n => {
      if (ts.isVariableDeclaration(n) && n.initializer && ts.isNewExpression(n.initializer) &&
          n.initializer.expression.getText(sf) === 'ApiClient') {
        const opts = n.initializer.arguments?.[0];
        if (opts && ts.isObjectLiteralExpression(opts)) {
          for (const pr of opts.properties) {
            if (ts.isPropertyAssignment(pr) && pr.name.getText(sf) === 'baseURL') {
              const lp = pr.initializer.getText(sf) === 'API_URL' ? '' : literalPath(pr.initializer, sf);
              prefixes.set(n.name.getText(sf), lp ?? '');
            }
          }
        }
      }
      ts.forEachChild(n, visitNew);
    };
    visitNew(sf);

    // Yolu ilk parametresiyle aynen `<ad>Client.<m>(yol)`a geçiren yerel
    // sarmalayıcı (`const guvenliGet = async (yol) => apiClient.get(yol)`),
    // ya da `fetch`/`getir`e `${taban}${yol}` diye geçiren (`jsonGetir`):
    // çağrı sarmalayıcının kendi yerinde sayılır, içteki `(yol)` sayılmaz.
    const wrappers = new Map();
    const icCagrilar = new Set();
    const visitWrap = n => {
      let ad = null;
      let fn = null;
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer &&
          (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))) {
        ad = n.name.text;
        fn = n.initializer;
      } else if (ts.isFunctionDeclaration(n) && n.name && n.body) {
        ad = n.name.text;
        fn = n;
      }
      if (fn) {
        const p0 = fn.parameters[0];
        const param = p0 && ts.isIdentifier(p0.name) ? p0.name.text : null;
        const paramMi = e => ts.isIdentifier(e) && e.text === param;
        const bul = m => {
          if (param && ts.isCallExpression(m) && ts.isPropertyAccessExpression(m.expression) &&
              ts.isIdentifier(m.expression.expression) && /Client$/.test(m.expression.expression.text) &&
              METHODS.has(m.expression.name.text) && m.arguments[0] && paramMi(m.arguments[0])) {
            wrappers.set(ad, { method: m.expression.name.text, client: m.expression.expression.text });
            icCagrilar.add(m);
          }
          const a0 = ts.isCallExpression(m) ? m.arguments[0] : null;
          if (param && a0 && fetchBenzeri(m.expression) && tabanliSablon(a0, sf) &&
              a0.templateSpans.length === 2 && a0.templateSpans[0].literal.text === '' &&
              paramMi(a0.templateSpans[1].expression) && a0.templateSpans[1].literal.text === '') {
            wrappers.set(ad, { method: initYontemi(m.arguments[1]), client: null });
            icCagrilar.add(m);
          }
          ts.forEachChild(m, bul);
        };
        bul(fn);
      }
      ts.forEachChild(n, visitWrap);
    };
    visitWrap(sf);

    const visit = n => {
      if (ts.isCallExpression(n)) {
        const callee = n.expression;
        if (ts.isIdentifier(callee) && wrappers.has(callee.text) && n.arguments[0]) {
          const w = wrappers.get(callee.text);
          const raw = literalPath(n.arguments[0], sf, sabitler);
          const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
          const prefix = prefixes.get(w.client) ?? '';
          calls.push({
            method: w.method.toUpperCase(),
            path: raw === null ? null : normalize(prefix + raw),
            yer: `${rel}:${line}`,
          });
        }
        if (!icCagrilar.has(n) && ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression) &&
            /Client$/.test(callee.expression.text) && METHODS.has(callee.name.text) && n.arguments[0]) {
          const raw = literalPath(n.arguments[0], sf, sabitler);
          const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
          const prefix = prefixes.get(callee.expression.text) ?? '';
          calls.push({
            method: callee.name.text.toUpperCase(),
            path: raw === null ? null : normalize(prefix + raw),
            yer: `${rel}:${line}`,
          });
        }
        // Enjekte istemci: `istemci('/yol', 'GET')` · `b.istemci('/yol', 'POST', g)`.
        const yontemArg = n.arguments[1];
        if (((ts.isIdentifier(callee) && callee.text === 'istemci') ||
             (ts.isPropertyAccessExpression(callee) && callee.name.text === 'istemci')) &&
            n.arguments[0] && yontemArg && ts.isStringLiteralLike(yontemArg) &&
            METHODS.has(yontemArg.text.toLowerCase())) {
          const raw = literalPath(n.arguments[0], sf, sabitler);
          const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
          calls.push({ method: yontemArg.text.toUpperCase(), path: raw === null ? null : normalize(raw), yer: `${rel}:${line}` });
        }
        // Taban adresi değişken fetch benzeri: `ortam.getir(`${taban}${YOL}`, { method })`.
        if (!icCagrilar.has(n) && fetchBenzeri(callee) && n.arguments[0] && tabanliSablon(n.arguments[0], sf)) {
          const raw = tabanSonrasi(n.arguments[0], sf, sabitler);
          const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
          calls.push({ method: initYontemi(n.arguments[1]).toUpperCase(), path: normalize(raw), yer: `${rel}:${line}` });
        }
        if (ts.isIdentifier(callee) && callee.text === 'fetch' && n.arguments[0]) {
          const argText = n.arguments[0].getText(sf);
          if (/API_URL/.test(argText)) {
            const raw = literalPath(n.arguments[0], sf, sabitler);
            let method = 'GET';
            const init = n.arguments[1];
            if (init && ts.isObjectLiteralExpression(init)) {
              for (const pr of init.properties) {
                if (ts.isPropertyAssignment(pr) && pr.name.getText(sf) === 'method' &&
                    ts.isStringLiteralLike(pr.initializer)) {
                  method = pr.initializer.text.toUpperCase();
                }
              }
            }
            const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
            calls.push({ method, path: raw === null ? null : normalize(raw), yer: `${rel}:${line}` });
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return calls.map(c => ({ ...c, key: c.path === null ? null : `${c.method} ${c.path}` }));
};

module.exports = { istemciYollari };

/**
 * İstemci anahtarı sunucu rotasına uyar mı? Segment segment: sunucunun `{}`
 * segmenti her değeri karşılar (`/app-info/{}` ← `/app-info/ANDROID`);
 * istemcinin `{}` segmenti (çalışma anı değeri) YALNIZ sunucu `{}`'ine uyar —
 * değer bilinmediği için bir sabit segmentle eşleştiği varsayılmaz.
 */
const eslesir = (clientKey, serverKey) => {
  const [cm, cp] = clientKey.split(' ');
  const [sm, sp] = serverKey.split(' ');
  if (cm !== sm) return false;
  const c = cp.split('/');
  const s = sp.split('/');
  if (c.length !== s.length) return false;
  return c.every((seg, i) => s[i] === '{}' || seg === s[i]);
};

module.exports.eslesir = eslesir;
