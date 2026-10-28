// Proves a cleanup refactor did not change behaviour.
//
// Compares each file with its version at a git ref (default HEAD) after both are
// transpiled to plain JS (types and comments removed). The two syntax trees must
// match node for node; the only allowed difference is a consistent renaming of
// non-exported local bindings (parameters, variables, local functions). Property
// names, string literals, exported names and globals must stay identical.
//
// Usage: node scripts/refactor-check.cjs [--ref <git-ref>] <file>...
const ts = require("typescript");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const args = process.argv.slice(2);
let ref = "HEAD";
if (args[0] === "--ref") {
  ref = args[1];
  args.splice(0, 2);
}

const MAX_DIFFS = 12;

function toJs(source, fileName) {
  return ts.transpileModule(source, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.Preserve,
      removeComments: true,
    },
  }).outputText;
}

function compareFile(file) {
  let oldSource;
  try {
    oldSource = execFileSync("git", ["show", `${ref}:${file}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return { file, status: "NEW", diffs: [] };
  }
  const ext = file.endsWith(".tsx") || file.endsWith(".jsx") ? ".jsx" : ".js";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "refactor-check-"));
  const oldPath = path.join(dir, "old" + ext);
  const newPath = path.join(dir, "new" + ext);
  fs.writeFileSync(oldPath, toJs(oldSource, file));
  fs.writeFileSync(newPath, toJs(fs.readFileSync(file, "utf8"), file));

  const program = ts.createProgram([oldPath, newPath], {
    allowJs: true,
    jsx: ts.JsxEmit.Preserve,
    noEmit: true,
    noResolve: true,
    types: [],
    target: ts.ScriptTarget.ESNext,
  });
  const checker = program.getTypeChecker();
  const oldSf = program.getSourceFile(oldPath);
  const newSf = program.getSourceFile(newPath);
  const diffs = [];
  const forward = new Map();
  const backward = new Map();

  const where = (node) => {
    const sf = node.getSourceFile();
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    return `${sf === oldSf ? "old" : "new"}:${line + 1} ${node.getText(sf).replace(/\s+/g, " ").slice(0, 90)}`;
  };
  const fail = (a, b, why) => {
    if (diffs.length < MAX_DIFFS) diffs.push(a === b ? `${why}\n      ${where(a)}` : `${why}\n      ${where(a)}\n      ${where(b)}`);
  };

  // When statements were added or removed, line the two statement lists up
  // (best-similarity alignment) so every other statement is still compared.
  const kindCounts = new Map();
  const profile = (n) => {
    if (!kindCounts.has(n)) {
      const counts = new Map();
      const visit = (x) => {
        counts.set(x.kind, (counts.get(x.kind) ?? 0) + 1);
        if (ts.isIdentifier(x) || ts.isStringLiteral(x)) counts.set("t:" + x.text, (counts.get("t:" + x.text) ?? 0) + 1);
        ts.forEachChild(x, visit);
      };
      visit(n);
      kindCounts.set(n, counts);
    }
    return kindCounts.get(n);
  };
  const exportedName = (n) =>
    (ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n)) && n.name && isExported(n)
      ? n.name.text
      : ts.isVariableStatement(n) && isExported(n.declarationList.declarations[0])
        ? n.declarationList.declarations[0].name.getText()
        : null;
  const similarity = (x, y) => {
    if (x.kind !== y.kind) return 0;
    const ex = exportedName(x);
    const ey = exportedName(y);
    if (ex || ey) return ex === ey ? 1 : 0;
    const px = profile(x);
    const py = profile(y);
    let shared = 0;
    let total = 0;
    for (const key of new Set([...px.keys(), ...py.keys()])) {
      shared += Math.min(px.get(key) ?? 0, py.get(key) ?? 0);
      total += Math.max(px.get(key) ?? 0, py.get(key) ?? 0);
    }
    return total ? shared / total : 1;
  };
  const alignStatements = (as, bs) => {
    if (as.length === bs.length && as.every((x, i) => x.kind === bs[i].kind)) {
      as.forEach((x, i) => walk(x, bs[i]));
      return;
    }
    const score = Array.from({ length: as.length + 1 }, () => Array(bs.length + 1).fill(0));
    const sim = (i, j) => similarity(as[i], bs[j]);
    for (let i = 1; i <= as.length; i++) {
      for (let j = 1; j <= bs.length; j++) {
        const s = sim(i - 1, j - 1);
        score[i][j] = Math.max(score[i - 1][j], score[i][j - 1], s > 0.3 ? score[i - 1][j - 1] + s : -1);
      }
    }
    const pairs = [];
    for (let i = as.length, j = bs.length; i > 0 || j > 0; ) {
      if (i > 0 && j > 0 && sim(i - 1, j - 1) > 0.3 && score[i][j] === score[i - 1][j - 1] + sim(i - 1, j - 1)) {
        pairs.unshift([as[i - 1], bs[j - 1]]);
        i--;
        j--;
      } else if (j > 0 && (i === 0 || score[i][j] === score[i][j - 1])) {
        pairs.unshift([null, bs[--j]]);
      } else {
        pairs.unshift([as[--i], null]);
      }
    }
    for (const [x, y] of pairs) {
      if (x && y) walk(x, y);
      else if (x) fail(x, x, "statement removed");
      else fail(y, y, "statement added");
    }
  };

  const unparen = (n) => {
    while (n && ts.isParenthesizedExpression(n)) n = n.expression;
    return n;
  };
  const kids = (n) => {
    const out = [];
    ts.forEachChild(n, (c) => {
      out.push(unparen(c));
    });
    return out;
  };

  const isExported = (decl) => {
    let d = decl;
    if (ts.isVariableDeclaration(d)) d = d.parent?.parent;
    return !!d && ts.canHaveModifiers(d) && (ts.getCombinedModifierFlags(d) & ts.ModifierFlags.Export) !== 0;
  };
  const renamable = (sym, sf) =>
    !!sym &&
    !!sym.declarations?.length &&
    sym.declarations.every((d) => d.getSourceFile() === sf && !isExported(d) && !ts.isImportSpecifier(d) && !ts.isImportClause(d) && !ts.isNamespaceImport(d));

  const symbolOf = (id) => {
    const parent = id.parent;
    if (parent && ts.isShorthandPropertyAssignment(parent) && parent.name === id) {
      return checker.getShorthandAssignmentValueSymbol(parent);
    }
    return checker.getSymbolAtLocation(id);
  };

  // Identifiers that name a property / attribute rather than a binding.
  const isKey = (id) => {
    const p = id.parent;
    if (!p) return false;
    return (
      (ts.isPropertyAccessExpression(p) && p.name === id) ||
      (ts.isPropertyAssignment(p) && p.name === id) ||
      (ts.isMethodDeclaration(p) && p.name === id) ||
      (ts.isGetAccessorDeclaration(p) && p.name === id) ||
      (ts.isSetAccessorDeclaration(p) && p.name === id) ||
      (ts.isPropertyDeclaration(p) && p.name === id) ||
      (ts.isJsxAttribute(p) && p.name === id) ||
      (ts.isQualifiedName(p) && p.right === id) ||
      (ts.isLabeledStatement(p) && p.label === id) ||
      ((ts.isBreakStatement(p) || ts.isContinueStatement(p)) && p.label === id)
    );
  };

  const compareIdentifiers = (a, b) => {
    if (isKey(a) || isKey(b)) {
      if (a.text !== b.text) fail(a, b, "property/attribute name changed");
      return;
    }
    const sa = symbolOf(a);
    const sb = symbolOf(b);
    if (renamable(sa, oldSf) && renamable(sb, newSf)) {
      const f = forward.get(sa);
      const r = backward.get(sb);
      if ((f && f !== sb) || (r && r !== sa)) fail(a, b, "inconsistent rename");
      forward.set(sa, sb);
      backward.set(sb, sa);
      return;
    }
    if (a.text !== b.text) fail(a, b, "non-local name changed (import/export/global)");
  };

  const keyText = (name) =>
    ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name) || ts.isPrivateIdentifier(name) ? name.text : null;

  const objectProp = (n) => {
    if (ts.isShorthandPropertyAssignment(n)) return { key: n.name.text, keyNode: n.name, value: n.name, init: n.objectAssignmentInitializer };
    if (ts.isPropertyAssignment(n)) return { key: keyText(n.name), keyNode: n.name, value: unparen(n.initializer) };
    return null;
  };
  const bindingProp = (n) => ({
    key: n.propertyName ? keyText(n.propertyName) : ts.isIdentifier(n.name) ? n.name.text : null,
    keyNode: n.propertyName ?? n.name,
    value: n.name,
    init: n.initializer,
    rest: !!n.dotDotDotToken,
  });

  const compareKeyed = (pa, pb, a, b) => {
    if (pa.key === null || pb.key === null) {
      walk(pa.keyNode, pb.keyNode);
    } else if (pa.key !== pb.key) {
      fail(a, b, "object key changed");
      return;
    }
    walk(pa.value, pb.value);
    if (!!pa.init !== !!pb.init) fail(a, b, "default value added/removed");
    else if (pa.init) walk(unparen(pa.init), unparen(pb.init));
  };

  function walk(a, b) {
    if (diffs.length >= MAX_DIFFS) return;
    a = unparen(a);
    b = unparen(b);
    if (!a || !b) {
      if (a !== b) fail(a ?? b, b ?? a, "node missing");
      return;
    }
    const pa = objectProp(a);
    const pb = objectProp(b);
    if (pa && pb) return compareKeyed(pa, pb, a, b);
    if (ts.isBindingElement(a) && ts.isBindingElement(b) && ts.isObjectBindingPattern(a.parent)) {
      const ba = bindingProp(a);
      const bb = bindingProp(b);
      if (ba.rest !== bb.rest) return fail(a, b, "rest element changed");
      if (ba.rest) return walk(a.name, b.name);
      return compareKeyed(ba, bb, a, b);
    }
    if (ts.isImportSpecifier(a) && ts.isImportSpecifier(b)) {
      if ((a.propertyName ?? a.name).text !== (b.propertyName ?? b.name).text) fail(a, b, "imported name changed");
      return;
    }
    if (ts.isExportSpecifier(a) && ts.isExportSpecifier(b)) {
      if (a.name.text !== b.name.text) fail(a, b, "exported name changed");
      compareIdentifiers(a.propertyName ?? a.name, b.propertyName ?? b.name);
      return;
    }
    if (a.kind !== b.kind) return fail(a, b, `different syntax (${ts.SyntaxKind[a.kind]} vs ${ts.SyntaxKind[b.kind]})`);
    if (ts.isIdentifier(a)) return compareIdentifiers(a, b);
    if (ts.isLiteralLike?.(a) || ts.isLiteralExpression(a) || ts.isTemplateLiteralToken?.(a)) {
      if (a.text !== b.text) fail(a, b, "literal changed");
      return;
    }
    if (ts.isJsxText(a)) {
      const norm = (t) => t.replace(/\s*\n\s*/g, " ").trim();
      if (norm(a.text) !== norm(b.text)) fail(a, b, "JSX text changed");
      return;
    }
    if ((ts.isPrefixUnaryExpression(a) || ts.isPostfixUnaryExpression(a)) && a.operator !== b.operator) {
      return fail(a, b, "operator changed");
    }
    if (ts.isVariableDeclarationList(a) && (a.flags & ts.NodeFlags.BlockScoped) !== 0 !== ((b.flags & ts.NodeFlags.BlockScoped) !== 0)) {
      return fail(a, b, "var vs let/const changed");
    }
    if (ts.isSourceFile(a) || ts.isBlock(a) || ts.isModuleBlock(a)) {
      return alignStatements([...a.statements], [...b.statements]);
    }
    const ka = kids(a);
    const kb = kids(b);
    if (ka.length !== kb.length) return fail(a, b, "different number of child nodes");
    for (let i = 0; i < ka.length; i++) walk(ka[i], kb[i]);
  }

  walk(oldSf, newSf);
  fs.rmSync(dir, { recursive: true, force: true });
  return { file, status: diffs.length ? "CHANGED" : "EQUIVALENT", diffs, renames: forward.size };
}

let failed = 0;
for (const file of args) {
  const r = compareFile(file);
  if (r.status === "CHANGED") failed++;
  console.log(`${r.status.padEnd(10)} ${file}`);
  for (const d of r.diffs) console.log("    - " + d);
}
process.exit(failed ? 1 : 0);
