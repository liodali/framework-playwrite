// Builds everything the server serves into dist/:
//   dist/php  offline PHP client (wasm worker, sqlite-wasm, lessons)
//   dist/ts   TypeScript/React editor, compiler worker, test runtime, lessons and type declarations
import { cpSync, existsSync, rmSync, writeFileSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import ts from "typescript-js";
import { lessons } from "./php/lessons";
import { compilerOptions, ROOT, type Files, type Lesson } from "./ts/engine/check";

const root = import.meta.dir;
const out = "dist";
rmSync(out, { recursive: true, force: true });

async function bundle(options: Parameters<typeof Bun.build>[0]) {
  const r = await Bun.build({ target: "browser", minify: true, ...options });
  if (!r.success) { console.error(r.logs); process.exit(1); }
}
const esm = { format: "esm", splitting: true, naming: { entry: "[name].js", chunk: "c-[hash].js", asset: "a/[name]-[hash].[ext]" } } as const;

// ---------- PHP ----------
// Custom PHP 8.3 build with Fiber support (see vendor/php-wasm/README.md). Falls back to the npm binary.
const VENDOR = "vendor/php-wasm/asyncify";
const vendored = (await Bun.file(`${VENDOR}/php_8_3.js`).exists()) ? VENDOR : null;
console.log(vendored ? "using vendored PHP wasm (Fibers enabled)" : "using npm PHP wasm");

const phpWasmPlugin: Bun.BunPlugin = {
  name: "php-wasm",
  setup(b) {
    // Only ship PHP 8.3; every other version loader becomes an empty stub.
    b.onResolve({ filter: /^@php-wasm\/web-(?!8-3$)[\d-]+$/ }, (a) => ({ path: a.path, namespace: "stub" }));
    // Force the asyncify build: works in every browser (JSPI gives nothing extra here) and ships one binary.
    b.onResolve({ filter: /^wasm-feature-detect$/ }, (a) => ({ path: a.path, namespace: "nojspi" }));
    b.onLoad({ filter: /.*/, namespace: "nojspi" }, () => ({ contents: "export const jspi = async () => false;", loader: "js" }));
    // Swap the npm loader for the vendored one (same API, rebuilt wasm).
    if (vendored) b.onLoad({ filter: /web-8-3\/asyncify\/php_8_3\.js$/ }, async () => ({ contents: await Bun.file(`${vendored}/php_8_3.js`).text(), loader: "js" }));
    b.onResolve({ filter: /^(node:)?worker_threads$/ }, (a) => ({ path: a.path, namespace: "stub" })); // Node-only branch
    b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export {}", loader: "js" }));
    // Vite-style `import x from "./file?url"` → emit as an asset and return its URL.
    b.onResolve({ filter: /\?url$/ }, (a) => ({ path: join(dirname(a.importer), a.path.replace(/\?url$/, "")) }));
  },
};

const php = join(out, "php");
await bundle({
  ...esm,
  entrypoints: ["php/ui/app.ts", "php/ui/php-worker.ts"],
  outdir: php,
  loader: { ".wasm": "file", ".dat": "file", ".so": "file", ".la": "file" },
  plugins: [phpWasmPlugin],
});

// The PHP loader does new URL("./8_3_37/php_8_3.wasm", import.meta.url); bun doesn't emit those, so copy it.
const wasmDir = vendored ?? "node_modules/@php-wasm/web-8-3/asyncify";
for (const v of readdirSync(wasmDir).filter((d) => /^\d+_\d+_\d+$/.test(d))) cpSync(join(wasmDir, v), join(php, v), { recursive: true });

cpSync("node_modules/@sqlite.org/sqlite-wasm/dist/sqlite3.wasm", join(php, "sqlite3.wasm"));
// intl/ICU get emitted for a lazy import we never trigger: ~40 MB we don't ship.
for (const f of readdirSync(join(php, "a"))) if (/^(intl|icu)-/.test(f)) rmSync(join(php, "a", f));

writeFileSync(join(php, "lessons.json"), JSON.stringify(lessons));
cpSync("php/ui/index.html", join(php, "index.html"));

// ---------- TypeScript / React ----------
const tsOut = join(out, "ts");
await bundle({ ...esm, entrypoints: ["ts/ui/app.ts", "ts/ui/check-worker.ts"], outdir: tsOut });
// Evaluated inside the sandboxed iframe as a classic script. React's development build is needed for act().
await bundle({
  entrypoints: ["ts/engine/frame.ts"],
  outdir: tsOut,
  format: "iife",
  // zustand/middleware reads import.meta.env, which only exists in modules.
  define: { "process.env.NODE_ENV": '"development"', "import.meta.env": "undefined" },
});
// Throws, failing the build, if the runtime ever stops being a valid classic script.
new Function(readFileSync(join(tsOut, "frame.js"), "utf8"));
cpSync("ts/ui/index.html", join(tsOut, "index.html"));
cpSync("ts/ui/style.css", join(tsOut, "style.css"));

const read = (path: string) => readFileSync(path, "utf8");
const tsLessons: Lesson[] = readdirSync("ts/lessons").sort().map((id) => {
  const dir = join("ts/lessons", id);
  const ext = existsSync(join(dir, "exercise.tsx")) ? "tsx" : "ts";
  const file = (name: string) => read(join(dir, `${name}.${ext}`));
  return { id, ext, notes: read(join(dir, "README.md")), starter: file("exercise"), test: file("lesson.test"), solution: file("solution") };
});
writeFileSync(join(tsOut, "lessons.json"), JSON.stringify(tsLessons));

// The browser type-check needs the .d.ts files of everything lessons can import. Ask the compiler
// which files that is: the test runtime imports every library, the solutions use every feature.
const program = ts.createProgram(
  [
    "ts/engine/runtime.ts",
    "ts/engine/bun-test.d.ts",
    ...tsLessons.flatMap((l) => [`ts/lessons/${l.id}/solution.${l.ext}`, `ts/lessons/${l.id}/lesson.test.${l.ext}`]),
  ].map((path) => join(root, path)),
  compilerOptions,
);
const files: Files = {};
const add = (path: string, virtual: string) => (files[`${ROOT}/${virtual}`] ??= read(path));
for (const source of program.getSourceFiles()) {
  const path = relative(root, source.fileName);
  if (path === "ts/engine/bun-test.d.ts") add(path, "bun-test.d.ts");
  else if (path.startsWith("ts/shared/")) add(path, path.slice("ts/".length));
  else if (path.startsWith("node_modules/")) {
    add(path, path);
    // Module resolution reads each package's manifest.
    for (let dir = dirname(path); dir !== "node_modules" && dir !== "."; dir = dirname(dir)) {
      const manifest = join(dir, "package.json");
      if (existsSync(manifest)) add(manifest, manifest);
    }
  }
}
writeFileSync(join(tsOut, "files.json"), JSON.stringify(files));

// ---------- shared pages ----------
cpSync("home/index.html", join(out, "home.html"));
cpSync("home/theme.css", join(out, "theme.css"));

// Service worker: the shell is cached at once, each playground when its page is first opened,
// so visitors of one do not download the other.
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) return walk(p);
    return f.endsWith(".html") ? [] : ["/dist/" + relative(out, p)];
  });
const groups = {
  core: ["/", "/dist/theme.css"],
  php: ["/php", ...walk(php)],
  ts: ["/typescript", "/react", ...walk(tsOut)],
};
const version = Bun.hash(JSON.stringify(groups) + Date.now()).toString(36);
writeFileSync(join(out, "sw.js"), `const C="fp-${version}",G=${JSON.stringify(groups)};
const add=g=>caches.open(C).then(c=>c.addAll((G[g]||[]).map(u=>new Request(u,{cache:"reload"}))));
self.oninstall=e=>e.waitUntil(add("core").then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
self.onmessage=e=>e.waitUntil(add(e.data));
self.onfetch=e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/api/"))return;
if(!u.pathname.startsWith("/dist/")){e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("/"))));return;}
e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put(e.request,c));}return res;})));};`);

for (const [name, list] of Object.entries(groups)) {
  const mb = list.filter((f) => f.startsWith("/dist/")).reduce((s, f) => s + statSync(join(out, f.slice(6))).size, 0) / 1e6;
  console.log(`${name}: ${list.length} files, ${mb.toFixed(1)} MB`);
}
