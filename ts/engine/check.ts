// Type-checks and transpiles one lesson against an in-memory file system. No Node or DOM APIs:
// it runs in the browser worker, and in Bun for `bun run selftest:web`.
import ts from "typescript-js";

export type Files = Record<string, string>; // virtual path under ROOT -> contents
export type Lesson = {
  id: string; ext: "ts" | "tsx"; track: string; kind: "step" | "summary";
  title: string; notes: string; syntax: string; task: string; hint: string;
  starter: string; test: string; solution: string;
  shared: string; // source of the shared/ files the lesson imports, for display
};
export type Report = { ok: boolean; output: string };
/** A type or syntax error. `line` is 0 when it is in neither the exercise nor its tests. */
export type Problem = { line: number; inTests: boolean; message: string };
export type Prepared = { types: Report; problems: Problem[]; modules: Files; entry: string };
export type Built = { modules: Files; entry: string; error: string };

export const ROOT = "/app";
const LIB = `${ROOT}/node_modules/typescript-js/lib`;

/** Mirrors ts/tsconfig.json, which the CLI `bun run check` uses. */
export const compilerOptions: ts.CompilerOptions = {
  target: ts.ScriptTarget.ESNext,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ["lib.esnext.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
  types: [],
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  noUncheckedIndexedAccess: true,
  noEmit: true,
  skipLibCheck: true,
  allowImportingTsExtensions: true,
};

/** Every loop body calls __guard(), so an endless loop throws instead of freezing the tab. */
const loopGuard: ts.TransformerFactory<ts.SourceFile> = (context) => (source) => {
  const f = context.factory;
  const guarded = (body: ts.Statement) =>
    f.createBlock([
      f.createExpressionStatement(f.createCallExpression(f.createIdentifier("__guard"), undefined, [])),
      ...(ts.isBlock(body) ? body.statements : [body]),
    ], true);
  const visit = (node: ts.Node): ts.Node => {
    const n = ts.visitEachChild(node, visit, context);
    if (ts.isForStatement(n)) return f.updateForStatement(n, n.initializer, n.condition, n.incrementor, guarded(n.statement));
    if (ts.isForOfStatement(n)) return f.updateForOfStatement(n, n.awaitModifier, n.initializer, n.expression, guarded(n.statement));
    if (ts.isForInStatement(n)) return f.updateForInStatement(n, n.initializer, n.expression, guarded(n.statement));
    if (ts.isWhileStatement(n)) return f.updateWhileStatement(n, n.expression, guarded(n.statement));
    if (ts.isDoStatement(n)) return f.updateDoStatement(n, guarded(n.statement), n.expression);
    return n;
  };
  return ts.visitNode(source, visit) as ts.SourceFile;
};

const transpile = (path: string, code: string) =>
  ts.transpileModule(code, {
    fileName: path,
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    transformers: { before: [loopGuard] },
  });
const toJs = (path: string, code: string) => transpile(path, code).outputText;

const sharedModules = (files: Files) =>
  Object.fromEntries(Object.keys(files).filter((p) => p.startsWith(`${ROOT}/shared/`)).map((p) => [p, toJs(p, files[p]!)]));

/** Transpile without type-checking, for Run and the preview. `entry` is the exercise itself. */
export function build(files: Files, lesson: Pick<Lesson, "id" | "ext">, code: string): Built {
  const entry = `${ROOT}/lessons/${lesson.id}/exercise.${lesson.ext}`;
  const { outputText, diagnostics = [] } = transpile(entry, code);
  const error = diagnostics.map((d) => {
    const line = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : 0;
    return `line ${line}: ${ts.flattenDiagnosticMessageText(d.messageText, "\n")}`;
  }).join("\n");
  return { modules: { ...sharedModules(files), [entry]: outputText }, entry, error };
}

/** `files` holds the libraries' type declarations and ts/shared. */
export function createChecker(files: Files) {
  const directories = new Set<string>();
  for (const path of Object.keys(files))
    for (let d = path; (d = d.slice(0, d.lastIndexOf("/"))); ) directories.add(d);
  const parsed = new Map<string, ts.SourceFile>(); // library files are parsed once

  return (lesson: Pick<Lesson, "id" | "ext" | "test">, code: string): Prepared => {
    const dir = `${ROOT}/lessons/${lesson.id}`;
    const exercise = `${dir}/exercise.${lesson.ext}`;
    const entry = `${dir}/lesson.test.${lesson.ext}`;
    const edited: Files = { [exercise]: code, [entry]: lesson.test };
    const read = (path: string) => edited[path] ?? files[path];
    directories.add(`${ROOT}/lessons`).add(dir);

    const host: ts.CompilerHost = {
      getSourceFile(path, version) {
        if (path in edited) return ts.createSourceFile(path, edited[path]!, version);
        let source = parsed.get(path);
        if (!source && files[path] !== undefined) parsed.set(path, (source = ts.createSourceFile(path, files[path]!, version)));
        return source;
      },
      getDefaultLibFileName: () => `${LIB}/lib.d.ts`,
      getDefaultLibLocation: () => LIB,
      writeFile: () => {},
      getCurrentDirectory: () => ROOT,
      getCanonicalFileName: (path) => path,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => "\n",
      fileExists: (path) => read(path) !== undefined,
      readFile: read,
      // @types/react imports from "./", so a trailing slash has to work.
      directoryExists: (path) => directories.has(path.replace(/\/$/, "")),
      getDirectories: () => [],
      realpath: (path) => path,
    };
    const program = ts.createProgram([exercise, entry, `${ROOT}/bun-test.d.ts`], compilerOptions, host);
    const diagnostics = ts.getPreEmitDiagnostics(program);
    const output = ts.formatDiagnostics(diagnostics, host).trim();
    const problems = diagnostics.slice(0, 50).map((d): Problem => {
      const ours = d.file && (d.file.fileName === exercise || d.file.fileName === entry) ? d.file : undefined;
      return {
        line: ours ? ours.getLineAndCharacterOfPosition(d.start ?? 0).line + 1 : 0,
        inTests: ours?.fileName === entry,
        message: ts.flattenDiagnosticMessageText(d.messageText, "\n"),
      };
    });

    const modules: Files = { ...sharedModules(files), [exercise]: toJs(exercise, code), [entry]: toJs(entry, lesson.test) };
    return { types: { ok: !output, output: output.slice(0, 20_000) }, problems, modules, entry };
  };
}
