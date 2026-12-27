# Algorithm Atlas

Study interview problems, algorithms, data structures, and Git through interactive visualizations. All traces run in the browser. Saved problems and solved status use local storage.

**Live demo:** https://beingmartinbmc.github.io/algorithm-visualizer/

---

## Study a problem

The home page opens **Container With Most Water**. Open **Problems** to search 4,151 LeetCode listings and 150 interactive walkthroughs by number, title, or topic. Filter by difficulty, walkthrough availability, and progress. **Problem list** inside a lesson opens with interactive walkthroughs selected. Every walkthrough has a direct link at `/problems/<number>` under the app base path. Other listings open on LeetCode. The catalog is an offline metadata snapshot from [leetcode-question-data](https://github.com/Zanger67/leetcode-question-data), with Premium listings labeled. Newly published problems appear when the snapshot is refreshed.

1. Read the description, run either example, or use **Edit input** to try a small case of your own. Each lesson lists its visualization limits.
2. Step through the state changes and switch to **Code** to see the corresponding JavaScript line. Use Space to play or pause, the arrow keys to step, R to restart, and F to expand the diagram.
3. Open **Approach** for the reasoning and complexity. Bookmark the problem to revisit it or mark it solved. Progress is local to this browser.

Topics include hash tables, prefix sums, two pointers, sliding windows, greedy choices, interval merging, rotated binary search, quickselect, dynamic programming, monotonic stacks, backtracking, bit manipulation, KMP, tree recursion, flood fill, topological sorting, and union find.

## Other visualizations

- **Sorting** — bubble, selection, insertion, quick, heap, merge with step-by-step bar animation and audio.
- **Graph traversals** — BFS, DFS, Dijkstra, A* on an interactive grid; draw walls, place start/end, generate mazes.
- **Tree traversals** — in/pre/post/level-order on a randomized binary tree.
- **Trie** — word and prefix search with character-by-character traversal.
- **Data structures** — Stack, Queue, Array, Linked List, BST/AVL/Red-Black trees, Trie, Segment Tree, Fenwick Tree.
- **Algorithm playground** — binary/ternary search, Tower of Hanoi, rat-in-a-maze, Dutch national flag, Top-K, queue-via-stacks, stack-via-queues, grid search.
- **Games**
  - Fibonacci Spiral Builder
  - Dijkstra Delivery Simulator
  - World Map Flight Planner (Dijkstra, A*, BFS, greedy)
  - Algorithm Battles (head-to-head sort & pathfind races)
  - Sudoku Solver (4×4 / 9×9 / 16×16, with uniqueness-checked puzzles)
  - Mahjong Hand Solver (backtracking)
  - Evolution Simulator (genetic algorithm)
  - Rubik's Cube Solver
- **Git Visualizer** — a 1.7k-LOC pure-TS Git simulator with terminal, commit-DAG canvas, freeplay mode, and guided lessons (init/add/commit, branching, merging, rebase, reset, stash, cherry-pick, remotes, push/pull, etc.).
- **Visualize Your Code** — enter a bounded JavaScript subset and play through line highlights, variable snapshots, array bars, and console output. A whitelist interpreter enforces source, operation, loop, trace, time, and memory limits without `eval` or browser-code execution.

## Quick start

Requires Node 22+.

```bash
npm install
npm run dev            # Vite dev server with HMR
npm run lint           # ESLint (strict; CI blocks on errors)
npm test               # run the Vitest suite once
npm run test:watch     # Vitest in watch mode
npm run test:coverage  # run tests with v8 coverage report
npm run build          # tsc + vite build → docs/ for GitHub Pages
npm run preview        # serve the production build locally
```

## Architecture

The codebase follows a strict feature-folder pattern. Every visualization lives in `src/features/<feature>/` and is composed of:

```
features/<feature>/
├── <Feature>Page.tsx          # thin composition: <Canvas /> + <Controls />
├── components/                # presentational React components
├── hooks/use<Feature>.ts      # state machine + step playback
├── algorithms/ (or engine/)   # pure, framework-free TS — the actual algorithm
└── types/<feature>.ts         # shared types and constants
```

The pure-TS layer (`algorithms/` or `engine/`) returns arrays of `Step` objects (step descriptions + visualization payloads). The hook drives forward/backward/auto-play through that array. The components render whatever the current step says. This:

- keeps algorithm code unit-testable and reusable across features (e.g. `games/battles` reuses `traversals/graph/algorithms` directly),
- makes step-back / scrubbing / replay free,
- separates "what the algorithm does" from "how it animates."

### Adding an interview problem

Add a `Problem` in `src/features/problems/algorithms/`. Include a unique problem number, examples, a JavaScript solution, and a pure trace builder with input bounds. Each step points to a one-based solution line and supplies chart, matrix, or row data. The tests run each checked-in solution against the examples and compare its result with the trace. The browser never executes the solution strings.

### Adding a new visualization

1. Create `src/features/myThing/`.
2. Write `algorithms/myThing.ts` — a pure function from input → `MyThingStep[]`.
3. Write `hooks/useMyThing.ts` — `useState` for the step pointer, `setTimeout` (or the shared `useSound` hook) for playback.
4. Write `components/MyThingCanvas.tsx` and `MyThingControls.tsx`.
5. Add a `MyThingPage.tsx` that composes the above.
6. Lazy-import the page in `src/App.tsx` and add a `<Route>`.

### Cross-cutting helpers

- `src/hooks/useStepPlayback.ts` — one cancellable timer for playback and seeking.
- `src/lib/treeLayout.ts` — shared node placement for traversals and search trees.
- `src/lib/MinHeap.ts` — generic binary heap. Used by Dijkstra and A*.
- `src/lib/audioContext.ts` — single shared, lazy `AudioContext` with autoplay-policy and Safari-interrupted-state handling.
- `src/components/ErrorBoundary.tsx` — wraps the route tree; one crashing visualization can't blank the app.
- `src/components/RouteFallback.tsx` — Suspense fallback for lazy-loaded routes.

## Tech stack

| Area       | Choice                                      |
|------------|---------------------------------------------|
| Build      | Vite 7, React 19, TypeScript 5 (strict)     |
| Styling    | Tailwind CSS v4 (`@tailwindcss/vite`)       |
| Routing    | `react-router-dom` v7 with code-split routes |
| Icons      | `lucide-react`                              |
| Code parsing | Acorn 8 + a bounded, purpose-built interpreter |
| Audio      | Web Audio API (single shared `AudioContext`) |
| Lint       | ESLint flat config + `typescript-eslint` + `react-hooks` |

## Deploy

Production build outputs to `docs/`, ready for GitHub Pages:

```bash
npm run build
# docs/index.html, docs/assets/*, docs/.nojekyll, docs/404.html
```

`docs/404.html` is a copy of `index.html` so GitHub Pages serves the SPA on deep links (the `BrowserRouter` `basename="/algorithm-visualizer"` matches the repo name). `.nojekyll` disables Jekyll processing of underscore-prefixed assets.

## Project status

- **TypeScript:** `tsc -b` passes with zero errors. Strict mode, `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`.
- **ESLint:** zero errors, zero warnings.
- **Tests:** Vitest covers interview walkthroughs, sorting, pathfinding, tree traversal and layout, linked lists, and the code interpreter. CI runs `vitest run --coverage` and blocks merges below an 85% coverage gate.
- **Bundle:** initial route loads only landing-page + section-index chunks; feature pages are code-split.

## License

MIT.
