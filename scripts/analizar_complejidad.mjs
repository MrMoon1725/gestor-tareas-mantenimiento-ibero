#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
function getArg(flag, fallback) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const repoDir = path.resolve(getArg("--repo", process.cwd()));
const outPath = getArg("--out", "");
const version = getArg("--version", "auto");

function collectFiles(dir, exts, skipDirs = new Set(["node_modules", ".git", "scripts", "tests", "docs"])) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) {
        results.push(...collectFiles(full, exts, skipDirs));
      }
    } else if (exts.includes(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results.sort();
}

function stripCommentsAndStrings(code) {
  let out = "";
  let i = 0;
  let state = "normal";
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (state === "normal") {
      if (ch === "/" && next === "/") {
        state = "line_comment";
        i += 2;
      } else if (ch === "/" && next === "*") {
        state = "block_comment";
        i += 2;
      } else if (ch === "'" || ch === '"') {
        state = ch;
        out += " ";
        i += 1;
      } else if (ch === "`") {
        state = ch;
        out += " ";
        i += 1;
      } else {
        out += ch;
        i += 1;
      }
    } else if (state === "line_comment") {
      if (ch === "\n") {
        state = "normal";
        out += "\n";
      }
      i += 1;
    } else if (state === "block_comment") {
      if (ch === "*" && next === "/") {
        state = "normal";
        i += 2;
      } else {
        if (ch === "\n") out += "\n";
        i += 1;
      }
    } else {
      if (ch === "\\") {
        i += 2;
      } else if (ch === state) {
        state = "normal";
        i += 1;
      } else {
        if (ch === "\n") out += "\n";
        i += 1;
      }
    }
  }
  return out;
}

function countDecisions(cleanBody) {
  let count = 0;
  const patterns = [
    /\bif\s*\(/g,
    /\belse\s+if\s*\(/g,
    /\bfor\s*\(/g,
    /\bwhile\s*\(/g,
    /\bcase\b/g,
    /\bcatch\s*(\(|\{)/g,
    /\?(?!\?|\.)/g,
    /&&/g,
    /\|\|/g,
    /\?\?/g,
  ];
  for (const re of patterns) {
    const matches = cleanBody.match(re);
    if (matches) count += matches.length;
  }
  // avoid double counting `else if` as both `else if` and `if`
  const elseIfs = cleanBody.match(/\belse\s+if\s*\(/g);
  if (elseIfs) count -= elseIfs.length;
  return count;
}

function findMatchingBrace(text, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return text.length - 1;
}

function analyzeJsFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const lines = raw.split(/\r?\n/);
  const clean = stripCommentsAndStrings(raw);
  const cleanLines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);

  const functions = [];
  const fnPatterns = [
    { re: /function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/g, kind: "function" },
    { re: /([A-Za-z_$][\w$]*)\s*:\s*function\s*\([^)]*\)\s*\{/g, kind: "method" },
    { re: /([A-Za-z_$][\w$]*)\s*=\s*\([^)]*\)\s*=>\s*\{/g, kind: "arrow" },
    { re: /\.addEventListener\(\s*["'`][^"'`]+["'`]\s*,\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*\{/g, kind: "handler" },
  ];

  const seenStarts = new Set();
  for (const { re, kind } of fnPatterns) {
    let m;
    while ((m = re.exec(clean)) !== null) {
      const braceIdx = clean.indexOf("{", m.index);
      if (braceIdx === -1 || seenStarts.has(braceIdx)) continue;
      // Skip outer IIFE wrapper `(function () { ... })()`
      const prefix = clean.slice(Math.max(0, m.index - 2), m.index + 8);
      if (kind === "function" && !m[1]) continue;

      seenStarts.add(braceIdx);
      const endIdx = findMatchingBrace(clean, braceIdx);
      const body = clean.slice(braceIdx, endIdx + 1);
      const startLine = clean.slice(0, m.index).split(/\n/).length;
      const endLine = clean.slice(0, endIdx + 1).split(/\n/).length;
      const lineCount = endLine - startLine + 1;
      const name = kind === "handler" ? `eventHandler@L${startLine}` : m[1];
      const vg = 1 + countDecisions(body);
      functions.push({
        file: path.relative(repoDir, filePath).replace(/\\/g, "/"),
        name,
        lines: lineCount,
        complexity: vg,
      });
    }
  }

  const innerHtmlMatches = clean.match(/\.innerHTML\b/g) || [];
  const rawInnerHtml = raw.match(/\.innerHTML\s*=/g) || [];
  const inlineOnclickInJs = raw.match(/\bonclick\s*=/gi) || [];

  return {
    file: path.relative(repoDir, filePath).replace(/\\/g, "/"),
    totalLines: lines.length,
    effectiveLines: cleanLines.length,
    innerHtmlCount: Math.max(innerHtmlMatches.length, rawInnerHtml.length),
    onclickCount: inlineOnclickInJs.length,
    functions,
  };
}

const jsFiles = collectFiles(repoDir, [".js"]);
const htmlFiles = collectFiles(repoDir, [".html"]);

const fileReports = jsFiles.map(analyzeJsFile);
const allFunctions = fileReports.flatMap((f) => f.functions);

let htmlOnclickCount = 0;
for (const hf of htmlFiles) {
  const htmlRaw = fs.readFileSync(hf, "utf8");
  const matches = htmlRaw.match(/\bonclick\s*=/gi) || [];
  htmlOnclickCount += matches.length;
}

let testCount = 0;
const testFile = path.join(repoDir, "tests", "reingenieria.test.js");
if (fs.existsSync(testFile)) {
  const testRaw = fs.readFileSync(testFile, "utf8");
  const matches = testRaw.match(/(?<!function\s)\brunTest\s*\(/g) || [];
  testCount = matches.length;
}

const totalLines = fileReports.reduce((acc, f) => acc + f.totalLines, 0);
const effectiveLines = fileReports.reduce((acc, f) => acc + f.effectiveLines, 0);
const innerHtmlTotal = fileReports.reduce((acc, f) => acc + f.innerHtmlCount, 0);
const onclickTotal = htmlOnclickCount + fileReports.reduce((acc, f) => acc + f.onclickCount, 0);

const complexities = allFunctions.map((f) => f.complexity);
const maxComplexity = complexities.length ? Math.max(...complexities) : 0;
const avgComplexity = complexities.length
  ? Number((complexities.reduce((a, b) => a + b, 0) / complexities.length).toFixed(2))
  : 0;

const summary = {
  version: version === "auto" ? (jsFiles.length > 1 ? "v2.0" : "v1.0") : version,
  repoDir: repoDir.replace(/\\/g, "/"),
  jsFileCount: jsFiles.length,
  totalLines,
  effectiveLines,
  functionCount: allFunctions.length,
  maxComplexity,
  avgComplexity,
  innerHtmlCount: innerHtmlTotal,
  onclickCount: onclickTotal,
  automatedTestCount: testCount,
  files: fileReports.map((f) => ({
    file: f.file,
    totalLines: f.totalLines,
    effectiveLines: f.effectiveLines,
    functionCount: f.functions.length,
    innerHtmlCount: f.innerHtmlCount,
  })),
  functions: allFunctions,
};

if (outPath) {
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(path.resolve(outPath), JSON.stringify(summary, null, 2), "utf8");
}

console.log(`=== Auditoría de Complejidad (${summary.version}) ===`);
console.log(`Archivos JS        : ${summary.jsFileCount}`);
console.log(`Líneas totales     : ${summary.totalLines} (efectivas: ${summary.effectiveLines})`);
console.log(`Funciones medidas  : ${summary.functionCount}`);
console.log(`Complejidad máx V(G): ${summary.maxComplexity}`);
console.log(`Complejidad prom.  : ${summary.avgComplexity}`);
console.log(`Usos de innerHTML  : ${summary.innerHtmlCount}`);
console.log(`Manejadores onclick: ${summary.onclickCount}`);
console.log(`Pruebas automáticas: ${summary.automatedTestCount}`);
