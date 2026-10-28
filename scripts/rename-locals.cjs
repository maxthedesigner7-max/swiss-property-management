// Scope-aware renaming of local variables, using TypeScript's rename refactoring
// (the same one editors use), so shadowed names and shorthand properties are
// handled correctly. Verify the result with scripts/refactor-check.cjs.
//
// Usage: node scripts/rename-locals.cjs <file> < spec
// Spec lines: "<line> <oldName>[#<nth>] <newName>". The variable is identified
// by the nth occurrence (default 1st) of oldName on that line (1-based line).
// Blank lines and lines starting with "//" are ignored.
const ts = require("typescript");
const fs = require("fs");
const path = require("path");

const fileName = path.resolve(process.argv[2]);
const text = fs.readFileSync(fileName, "utf8");
const spec = fs
  .readFileSync(0, "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("//"));

const options = {
  allowJs: true,
  jsx: ts.JsxEmit.Preserve,
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  noResolve: true,
  types: [],
};
const service = ts.createLanguageService({
  getScriptFileNames: () => [fileName],
  getScriptVersion: () => "0",
  getScriptSnapshot: (f) =>
    f === fileName ? ts.ScriptSnapshot.fromString(text) : fs.existsSync(f) ? ts.ScriptSnapshot.fromString(fs.readFileSync(f, "utf8")) : undefined,
  getCurrentDirectory: () => process.cwd(),
  getCompilationSettings: () => options,
  getDefaultLibFileName: (o) => ts.getDefaultLibFilePath(o),
  fileExists: (f) => f === fileName || fs.existsSync(f),
  readFile: (f) => (f === fileName ? text : fs.readFileSync(f, "utf8")),
  readDirectory: ts.sys.readDirectory,
});
const sourceFile = service.getProgram().getSourceFile(fileName);
const lineStarts = sourceFile.getLineStarts();

function findIdentifier(line, name, nth) {
  const start = lineStarts[line - 1];
  const end = line < lineStarts.length ? lineStarts[line] : text.length;
  let seen = 0;
  let found = null;
  (function visit(node) {
    if (found || node.end < start || node.pos > end) return;
    if (ts.isIdentifier(node) && node.text === name) {
      const pos = node.getStart(sourceFile);
      if (pos >= start && pos < end && ++seen === nth) found = node;
    }
    ts.forEachChild(node, visit);
  })(sourceFile);
  return found;
}

const edits = [];
const claimed = new Map();
let errors = 0;
for (const entry of spec) {
  const match = entry.match(/^(\d+)\s+([\w$]+)(?:#(\d+))?\s+([\w$]+)$/);
  if (!match) {
    console.error(`bad spec line: ${entry}`);
    errors++;
    continue;
  }
  const [, line, oldName, nth, newName] = match;
  const node = findIdentifier(Number(line), oldName, Number(nth ?? 1));
  if (!node) {
    console.error(`not found: line ${line} ${oldName}#${nth ?? 1}`);
    errors++;
    continue;
  }
  const locations = service.findRenameLocations(fileName, node.getStart(sourceFile), false, false, {
    providePrefixAndSuffixTextForRename: true,
  });
  if (!locations?.length) {
    console.error(`cannot rename: line ${line} ${oldName}`);
    errors++;
    continue;
  }
  for (const loc of locations) {
    if (loc.fileName !== fileName) continue;
    const key = loc.textSpan.start;
    if (claimed.has(key) && claimed.get(key) !== entry) {
      console.error(`conflict: "${entry}" and "${claimed.get(key)}" rename the same variable`);
      errors++;
      continue;
    }
    claimed.set(key, entry);
    edits.push({ start: key, length: loc.textSpan.length, text: (loc.prefixText ?? "") + newName + (loc.suffixText ?? "") });
  }
}
if (errors) {
  console.error(`${errors} problem(s); file not changed`);
  process.exit(1);
}
const unique = [...new Map(edits.map((e) => [e.start, e])).values()].sort((a, b) => b.start - a.start);
let output = text;
for (const e of unique) output = output.slice(0, e.start) + e.text + output.slice(e.start + e.length);
fs.writeFileSync(fileName, output);
console.log(`renamed ${spec.length} variable(s), ${unique.length} occurrence(s) in ${path.relative(process.cwd(), fileName)}`);
