# framework-playwrite

Learning playgrounds behind one home page: pick a card, write code, check it.
Live at <https://playwrite.op.dev.kahuna.adetify.com>.

| Path | Playground | Where code runs |
| --- | --- | --- |
| `/php` | PHP: basics → PHP 8 → OOP → async → sorting → storing | in the browser (PHP 8.3 wasm) or sandboxed on the server |
| `/typescript` | TypeScript: 25 lessons, inference → async | in the browser only |
| `/react` | React and state management: 28 lessons, with a live preview | in the browser only |

## Run

```sh
bun install
bun run serve          # http://localhost:3000 (PHP "Server" mode needs docker or podman)
```

Each track is a few small steps (syntax, a task, a hint) and one larger ⭐ exercise. On `/react` your
component renders as you type; on `/typescript`, ▶ Run shows what your code logs.

Cmd/Ctrl+Enter = Check. Progress and code are saved in the browser. After the first visit a
playground also works offline, and a new release reloads the open page once.

## Terminal

```sh
bun run play           # PHP lessons: list, `play 1`, `play check 1`, `play solution 1`
bun run check 01       # TS/React ⭐ exercises: types + tests of ts/lessons/01-*/exercise (red until solved)
bun run preview        # React lessons in the browser, hot reload
bun run typecheck
bun run selftest       # every reference solution passes
```

PHP lessons are in `php/lessons.ts`. Terminal checks use your files; the web editor keeps its own copy.

## Writing TypeScript and React lessons

`ts/steps/<folder>.md` holds the small steps of a track. Each folder in `ts/lessons/` is the ⭐ exercise
that ends it (`README.md`, `exercise`, `lesson.test`, `solution`). `ts/catalog.ts` joins them at build
time and fails on a missing section. A step looks like this:

````md
## 08a-use-state: useState
What the idea is, in a few sentences.
### syntax
### task
### hint
### starter
### solution
### test
````

`syntax`, `starter`, `solution` and `test` are fenced code blocks (`ts` or `tsx`; a `tsx` starter makes
it a React lesson). A React step needs a default export that renders without props, for the preview.

## How checking works

- **PHP, in the browser:** PHP 8.3 compiled to WebAssembly in a Web Worker, killed after 8s. Fibers work
  thanks to a patched build in `vendor/php-wasm`.
- **PHP, on the server:** `php/runner.ts` runs it with no ini, exec/socket/curl/env functions disabled,
  `open_basedir` per run, 64M memory, ulimits, a 6s kill, 4 at a time, rate limited per IP
  (burst 10, 20/min; `RATE_BURST`, `RATE_PER_MIN`). Without `PHP_SANDBOX=1` it uses a throwaway container.
- **TypeScript and React:** the compiler type-checks in a Web Worker, then the lesson's tests run in a
  sandboxed iframe that cannot reach the page or its storage. `ts/engine/` implements the part of
  `bun:test` the lessons use; a lesson that needs another matcher must add it in `runtime.ts` and
  `bun-test.d.ts` (`bun run selftest:web` fails until it does). The server never runs this code.
- **Run and preview:** transpiled without a type check and run in the same kind of iframe. A loop that
  blocks for 2s is stopped.

## Which state tool?

The ⭐ exercises in folders 10–13 build the **same cart with the same test**, so compare the solutions side by side.

| Tool | Where state lives | Re-renders | Setup | Use when |
| --- | --- | --- | --- | --- |
| `useState` + lifting | a parent | parent and children | none | a few nearby components (**start here**) |
| `useReducer` + Context | a provider | every consumer | small | theme, user, modest shared state |
| Zustand | store outside React | only changed selection | small | shared state that changes often |
| Redux Toolkit | one central store | only changed selection | more | large team or app, devtools, strict flow |
| TanStack Query | cache of server data | subscribers of a query | small | anything fetched from an API |

Client state (cart, form, theme) and server state (users, orders) are different; apps often use Query
plus one of the others.

## Deploy

See [`deploy/README.md`](deploy/README.md). Branch protection: signed commits only, no force-push,
and changes to `.github/` and `deploy/` need the owner's review.
