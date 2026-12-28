# fun

A small collection of hard puzzles. SvelteKit, Tailwind CSS, no backend. Progress is saved in the browser.

```sh
npm install
npm run dev
npm test
npm run check
npm run build
```

## Adding a puzzle

1. Create `src/routes/<slug>/+page.svelte`. The page owns the whole screen: layout, colors, controls, and a link back home.
2. Use `load` and `save` from `#lib/progress.js` to remember the board and show its status on the home page.
3. Add it to `src/lib/puzzles.js` with `built: true` and a symbol from `src/lib/symbols/`.
4. Test that it has exactly one solution.
