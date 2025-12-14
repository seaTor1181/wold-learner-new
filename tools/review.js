// tools/review.js
// Node 18+, zero deps. Writes review/review-report.md

const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src");
const OUTDIR = path.join(ROOT, "review");
const OUT = path.join(OUTDIR, "review-report.md");

// ---------- helpers ----------
const read = (p) => { try { return fs.readFileSync(p, "utf8"); } catch { return ""; } };
const exists = (p) => { try { fs.accessSync(p); return true; } catch { return false; } };
const rel = (p) => p.replace(ROOT + path.sep, "").replace(/\\/g, "/");
const sizeKB = (p) => (fs.statSync(p).size / 1024).toFixed(1);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    e.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
function tree(dir, prefix = "") {
  const parts = fs.readdirSync(dir, { withFileTypes: true }).sort((a,b)=>a.name.localeCompare(b.name));
  return parts.map((e, i) => {
    const branch = i === parts.length - 1 ? "└─" : "├─";
    const line = `${prefix}${branch} ${e.name}`;
    return e.isDirectory()
      ? line + "\n" + tree(path.join(dir, e.name), `${prefix}${i===parts.length-1?"  ":"│ "}  `)
      : line;
  }).join("\n");
}

// ---------- gather ----------
if (!exists(SRC)) {
  console.error("src/ not found at " + SRC);
  process.exit(1);
}

const ALL = walk(SRC).filter(f => !/\.d\.ts$/.test(f));
const CODE = ALL.filter(f => /\.(ts|tsx|js|jsx|json|css)$/.test(f));

// imports
const IMPORT_RE = /import\s+(?:[\s\S]*?)\s+from\s+["']([^"']+)["']/g;
const DYN_RE = /import\(\s*["']([^"']+)["']\s*\)/g;
const EXT = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/page.tsx", "/page.ts"];

const tsconfigPath = path.join(ROOT, "tsconfig.json");
let aliasDir = null;
if (exists(tsconfigPath)) {
  try {
    const ts = JSON.parse(read(tsconfigPath));
    const at = ts?.compilerOptions?.paths?.["@/*"]?.[0];
    if (at) aliasDir = path.join(ROOT, at.replace("*",""));
  } catch {}
}
const resolveWithExt = (base) => EXT.map(e => base+e).find(exists) || null;
const resolveImport = (from, spec) => {
  if (spec.startsWith("@/")) {
    if (!aliasDir) return null;
    return resolveWithExt(path.join(aliasDir, spec.slice(2)));
  }
  if (spec.startsWith(".")) {
    return resolveWithExt(path.join(path.dirname(from), spec));
  }
  return null; // external
};

const graph = new Map();
for (const f of CODE) {
  const src = read(f);
  const set = new Set();
  let m;
  IMPORT_RE.lastIndex = 0;
  while ((m = IMPORT_RE.exec(src))) { const p = resolveImport(f, m[1]); if (p) set.add(p); }
  DYN_RE.lastIndex = 0;
  while ((m = DYN_RE.exec(src))) { const p = resolveImport(f, m[1]); if (p) set.add(p); }
  graph.set(f, set);
}

// routes
const isLayout = (f) => /src[\/\\]app[\/\\]layout\.tsx$/.test(f);
const isPage = (f) => /src[\/\\]app[\/\\].*[\/\\]page\.tsx$/.test(f) || /src[\/\\]app[\/\\]page\.tsx$/.test(f);
const layouts = CODE.filter(isLayout);
const pages = CODE.filter(isPage);
const entries = [...layouts, ...pages];

// reachability from entries
const reachable = new Set(entries);
const stack = [...entries];
while (stack.length) {
  const cur = stack.pop();
  for (const dep of graph.get(cur) || []) {
    if (!reachable.has(dep)) { reachable.add(dep); stack.push(dep); }
  }
}
const unused = CODE.filter(f => !reachable.has(f));

// header checks (layout + imported headers)
const layout = layouts[0] || "";
const layoutDeps = [...(graph.get(layout) || [])];
const headerFiles = [layout, ...layoutDeps.filter(d => /components[\/\\].*header/i.test(d))].filter(Boolean);
const headerCode = headerFiles.map(read).join("\n");
const hasHome = /href=.{0,40}["']\/["']/.test(headerCode) && /Home/.test(headerCode);
const hasAdmin = /href=.{0,120}\/admin(\/words)?["']/.test(headerCode) && /Admin/.test(headerCode);
const showsPoints = /(Points|Streak)/.test(headerCode) || /HeaderProgress/.test(headerCode);

// hydration scan (server using browser-only apis)
const browserWords = /\b(window|document|localStorage|sessionStorage|navigator|speechSynthesis|Audio)\b/;
const useClient = /^\uFEFF?\s*["']use client["']/;
const hydrationIssues = CODE
  .filter(f => /\.(ts|tsx)$/.test(f))
  .map(f => {
    const src = read(f);
    const isClient = useClient.test(src);
    const usesBrowser = browserWords.test(src);
    const inApp = /src[\/\\]app[\/\\]/.test(f);
    if (inApp && !isClient && usesBrowser) return rel(f);
    return null;
  })
  .filter(Boolean);

// LettersScreen checks
const lettersScreen = CODE.find(f => /components[\/\\]LettersScreen\.tsx$/.test(f));
const lsCode = lettersScreen ? read(lettersScreen) : "";
const lsHasBump = /bumpLetterLastSeen/.test(lsCode);
const lastSeenConditional = /lastSeenLabel &&|\(mounted &&/.test(lsCode);

// largest files
const largest = CODE
  .map(f => ({ f, kb: Number(sizeKB(f)) }))
  .sort((a,b)=>b.kb-a.kb)
  .slice(0, 20);

// ---------- write report ----------
if (!exists(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true });
const out = [];

out.push("# Wold Learner – Code Review");
out.push("");
out.push("## File tree (src)");
out.push("```");
out.push(tree(SRC));
out.push("```");

out.push("## Routes");
pages.length ? pages.forEach(p => out.push("- " + rel(p))) : out.push("- (none found)");

out.push("");
out.push("## Header / Letters Checks");
out.push(`- Header Home link: ${hasHome ? "✅" : "❌"}`);
out.push(`- Header Admin link: ${hasAdmin ? "✅" : "❌"}`);
out.push(`- Points/Streak shown in header: ${showsPoints ? "✅" : "❌"}`);
out.push(`- LettersScreen bumps lastSeen: ${lsHasBump ? "❌ (should be off)" : "✅ off"}`);
out.push(`- LettersScreen hides empty/unstable 'Last seen': ${lastSeenConditional ? "✅" : "❌"}`);

out.push("");
out.push("## Hydration / server misuse (browser APIs in Server Components)");
if (hydrationIssues.length) hydrationIssues.forEach(f => out.push("- " + f));
else out.push("- No obvious issues.");

out.push("");
out.push("## Possibly unused files (not reachable from app/layout + pages)");
if (unused.length) unused.forEach(f => out.push("- " + rel(f)));
else out.push("- (none)");

out.push("");
out.push("## Largest source files (top 20)");
largest.forEach(({f,kb}) => out.push(`- ${rel(f)} — ${kb} KB`));

fs.writeFileSync(OUT, out.join("\n"), "utf8");
console.log("✅ Wrote", rel(OUT));
