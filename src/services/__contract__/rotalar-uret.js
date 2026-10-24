/**
 * Server rota tablosu — KAYNAKTAN, çalışma anı olmadan.
 *
 * Neden `openapi.json` değil: Server'daki `@openapi` blokları elle yazılır ve
 * gerçek rotadan ayrışabilir (ölçülen örnek: `mission.route.ts` bloğu
 * `/intel/active-missions` der, Express rotası `/intel/positions`). Doğru
 * olan Express'in kendisidir; bu betik `app.ts`'teki `app.use` bağlarını ve
 * route dosyalarındaki `router.<method>` / `router.use` satırlarını
 * TypeScript AST'iyle okur. Sunucu kodu çalıştırılmaz, `.env` okunmaz.
 *
 * Kullanım (RN kökünden):
 *   node src/services/__contract__/rotalar-uret.js ../Server
 * Çıktı: `src/services/__contract__/server-rotalar.json` (commit'lenir; jest
 * sözleşme testi onu okur). Server değişince yeniden üretilir.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ts = require('typescript');

const METHODS = new Set(['get', 'post', 'put', 'patch', 'delete']);

const rotaTablosu = serverRootArg => {
  const serverRoot = path.resolve(serverRootArg);
  const appFile = path.join(serverRoot, 'src', 'app.ts');

  const parse = file =>
    ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);

  const resolveModule = (fromFile, spec) => {
    const base = path.resolve(path.dirname(fromFile), spec);
    for (const c of [base + '.ts', path.join(base, 'index.ts'), base]) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
    }
    return null;
  };

  /** import adı → { file, exportName } ('default' ya da adlı dışa aktarım). */
  const importsOf = sf => {
    const map = new Map();
    for (const st of sf.statements) {
      if (!ts.isImportDeclaration(st) || !st.importClause) continue;
      const file = resolveModule(sf.fileName, st.moduleSpecifier.text);
      if (!file) continue;
      const { name, namedBindings } = st.importClause;
      if (name) map.set(name.text, { file, exportName: 'default' });
      if (namedBindings && ts.isNamedImports(namedBindings)) {
        for (const el of namedBindings.elements) {
          map.set(el.name.text, { file, exportName: (el.propertyName || el.name).text });
        }
      }
    }
    return map;
  };

  /** Bir dosyada dışa aktarılan router'ın yerel değişken adı. */
  const localRouterName = (sf, exportName) => {
    let found = null;
    const visit = n => {
      if (found) return;
      if (exportName === 'default' && ts.isExportAssignment(n) && ts.isIdentifier(n.expression)) {
        found = n.expression.text;
      }
      if (exportName !== 'default' && ts.isVariableStatement(n) &&
          n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
        for (const d of n.declarationList.declarations) {
          if (d.name.getText() === exportName) found = exportName;
        }
      }
      if (exportName !== 'default' && ts.isExportDeclaration(n) && n.exportClause &&
          ts.isNamedExports(n.exportClause)) {
        for (const el of n.exportClause.elements) {
          if (el.name.text === exportName) {
            if (n.moduleSpecifier) {
              found = { reexport: resolveModule(sf.fileName, n.moduleSpecifier.text),
                name: (el.propertyName || el.name).text };
            } else {
              found = (el.propertyName || el.name).text;
            }
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
    return found;
  };

  const joinPath = (a, b) => {
    const j = ('/' + [a, b].map(s => s.replace(/^\/+|\/+$/g, '')).filter(Boolean).join('/'));
    return j === '' ? '/' : j;
  };

  const insideIf = node => {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isIfStatement(p)) return true;
      if (ts.isSourceFile(p)) return false;
    }
    return false;
  };

  const routes = [];
  const unresolved = [];
  const seen = new Set();

  /** `routerVar` adlı nesneye bağlı rotaları `prefix` altında topla. */
  const collect = (file, routerVar, prefix, conditional) => {
    const key = `${file}#${routerVar}#${prefix}`;
    if (seen.has(key)) return;
    seen.add(key);
    const sf = parse(file);
    const imports = importsOf(sf);
    const visit = n => {
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) &&
          ts.isIdentifier(n.expression.expression) && n.expression.expression.text === routerVar) {
        const method = n.expression.name.text;
        const args = n.arguments;
        const first = args[0];
        const firstPath = first && ts.isStringLiteralLike(first) ? first.text : null;
        const cond = conditional || insideIf(n);
        if (METHODS.has(method) && firstPath !== null) {
          routes.push({ method: method.toUpperCase(), path: joinPath(prefix, firstPath),
            conditional: cond, file: path.relative(serverRoot, file) });
        } else if (method === 'use') {
          const subPrefix = firstPath !== null ? joinPath(prefix, firstPath) : prefix;
          for (const a of args) {
            if (!ts.isIdentifier(a)) continue;
            const imp = imports.get(a.text);
            if (imp) {
              descend(imp.file, imp.exportName, subPrefix, cond);
            } else if (a.text !== routerVar && isLocalRouter(sf, a.text)) {
              collect(file, a.text, subPrefix, cond);
            }
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  };

  const isLocalRouter = (sf, name) =>
    new RegExp(`\\b(const|let)\\s+${name}\\s*(:[^=]+)?=\\s*(express\\.)?Router\\(`).test(sf.text);

  const descend = (file, exportName, prefix, conditional) => {
    const sf = parse(file);
    const local = localRouterName(sf, exportName);
    if (local && typeof local === 'object' && local.reexport) {
      return descend(local.reexport, local.name, prefix, conditional);
    }
    // Router tanımlamayan dosya ya da router olmayan dışa aktarım = middleware
    // (`authenticator`, `logger` …); rota üretmez.
    if (!/\bRouter\(/.test(sf.text)) return;
    if (!local || typeof local === 'object') {
      unresolved.push({ file: path.relative(serverRoot, file), exportName, prefix });
      return;
    }
    if (!isLocalRouter(sf, local)) return;
    collect(file, local, prefix, conditional);
  };

  collect(appFile, 'app', '/', false);

  const norm = p => p.replace(/:[A-Za-z0-9_]+/g, '{}');
  const uniq = new Map();
  for (const r of routes) {
    const k = `${r.method} ${norm(r.path)}`;
    const prev = uniq.get(k);
    // Aynı yol hem koşulsuz hem koşullu bağlıysa koşulsuz kazanır.
    if (!prev || (prev.conditional && !r.conditional)) uniq.set(k, { ...r, key: k });
  }

  let commit = 'bilinmiyor';
  let branch = 'bilinmiyor';
  try {
    commit = execSync('git rev-parse --short=8 HEAD', { cwd: serverRoot }).toString().trim();
    branch = execSync('git branch --show-current', { cwd: serverRoot }).toString().trim() || 'detached';
  } catch (_) {}

  const out = {
    kaynak: `Server ${branch} @ ${commit}`,
    uretici: 'src/services/__contract__/rotalar-uret.js',
    not: 'Express rota tablosu kaynaktan (AST). ":param" → "{}". conditional = if bloğu içinde bağlı.',
    rotalar: [...uniq.values()]
      .sort((a, b) => a.key.localeCompare(b.key))
      .map(r => ({ key: r.key, conditional: r.conditional, file: r.file })),
    cozulemeyen: unresolved,
  };
  return out;
};

module.exports = { rotaTablosu };

if (require.main === module) {
  const out = rotaTablosu(process.argv[2] || '../Server');
  const dest = path.join(__dirname, 'server-rotalar.json');
  fs.writeFileSync(dest, JSON.stringify(out, null, 2) + '\n');
  console.log(`${out.rotalar.length} rota · ${out.cozulemeyen.length} çözülemeyen · ${out.kaynak} → ${path.relative(process.cwd(), dest)}`);
}
