# snaprole-ui

React component library for Snaprole. Components are developed and previewed in Storybook; the package is built with Vite for publishing.

## Setup

```bash
bun install
```

## Develop (preview components)

Start Storybook this is the main way to run and interact with components locally:

```bash
bun run storybook
```

Open [http://localhost:6006](http://localhost:6006).

## Build the library

Produces `dist/` (ESM, UMD, and TypeScript declarations) for use in other apps:

```bash
bun run build
```

## Other scripts

| Command | Purpose |
| --- | --- |
| `bun run build-storybook` | Static Storybook export |
| `bun run lint` | ESLint |
| `bun run lint:fix` | ESLint with auto-fix |

There is no root `index.ts` app entry — `src/index.ts` is the library’s public export surface only.
