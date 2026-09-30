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
 *     `<ad>Client.<m>(yol)`a aynen geçiren fonksiyon (A-10 `sk.service.ts`).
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

/** `'/a'` · `` `/a/${x}` `` · `API_URL + '/a'` → '/a/{}'; çözülemezse null. */
const literalPath = (node, sf) => {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    let s = node.head.text;
    for (const span of node.templateSpans) {
      const expr = span.expression.getText(sf);
      s += (expr === 'API_URL' ? '' : '{}') + span.literal.text;
    }
    return s;
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const l = node.left.getText(sf) === 'API_URL' ? '' : literalPath(node.left, sf);
    // `'/items/' + id` — sağdaki çalışma anı değeri bir yol segmentidir.
    const r = literalPath(node.right, sf) ?? (l !== null && l.endsWith('/') ? '{}' : null);
    return l === null || r === null ? null : l + r;
  }
  return null;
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
    // sarmalayıcı (`const guvenliGet = async (yol) => apiClient.get(yol)`):
    // çağrı sarmalayıcının kendi yerinde sayılır, içteki `(yol)` sayılmaz.
    const wrappers = new Map();
    const icCagrilar = new Set();
    const visitWrap = n => {
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer &&
          (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer))) {
        const p0 = n.initializer.parameters[0];
        const param = p0 && ts.isIdentifier(p0.name) ? p0.name.text : null;
        const bul = m => {
          if (param && ts.isCallExpression(m) && ts.isPropertyAccessExpression(m.expression) &&
              ts.isIdentifier(m.expression.expression) && /Client$/.test(m.expression.expression.text) &&
              METHODS.has(m.expression.name.text) && m.arguments[0] &&
              ts.isIdentifier(m.arguments[0]) && m.arguments[0].text === param) {
            wrappers.set(n.name.text, { method: m.expression.name.text, client: m.expression.expression.text });
            icCagrilar.add(m);
          }
          ts.forEachChild(m, bul);
        };
        bul(n.initializer);
      }
      ts.forEachChild(n, visitWrap);
    };
    visitWrap(sf);

    const visit = n => {
      if (ts.isCallExpression(n)) {
        const callee = n.expression;
        if (ts.isIdentifier(callee) && wrappers.has(callee.text) && n.arguments[0]) {
          const w = wrappers.get(callee.text);
          const raw = literalPath(n.arguments[0], sf);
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
          const raw = literalPath(n.arguments[0], sf);
          const line = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
          const prefix = prefixes.get(callee.expression.text) ?? '';
          calls.push({
            method: callee.name.text.toUpperCase(),
            path: raw === null ? null : normalize(prefix + raw),
            yer: `${rel}:${line}`,
          });
        }
        if (ts.isIdentifier(callee) && callee.text === 'fetch' && n.arguments[0]) {
          const argText = n.arguments[0].getText(sf);
          if (/API_URL/.test(argText)) {
            const raw = literalPath(n.arguments[0], sf);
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
