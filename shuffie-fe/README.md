# Shuffie

Build decks of cards, then shuffle and deal them on a felt table.

Built with [React Router](https://reactrouter.com/) (framework mode, SSR),
TypeScript and [Tailwind CSS](https://tailwindcss.com/) v4.

## Getting started

```bash
yarn install
```

```bash
yarn dev
```

The app runs at `http://localhost:5173`.

## Scripts

| Script              | What it does                               |
| ------------------- | ------------------------------------------ |
| `yarn dev`          | Dev server with HMR                        |
| `yarn build`        | Production build into `build/`             |
| `yarn start`        | Serve the production build                 |
| `yarn typecheck`    | Route typegen, then `tsc`                  |
| `yarn lint`         | ESLint (type-aware, React, hooks, a11y)    |
| `yarn lint:fix`     | ESLint with `--fix`                        |
| `yarn format`       | Prettier, including Tailwind class sorting |
| `yarn format:check` | Fail if anything is unformatted            |

## Screens

| Route                 | Screen                                            |
| --------------------- | ------------------------------------------------- |
| `/`                   | The library: every deck, and a button to make one |
| `/decks/:deckId`      | The editor: rename, add, edit and delete cards    |
| `/decks/:deckId/play` | The table: shuffle, deal, reveal and discard      |

## Layout

```
app/
  root.tsx              Document shell, fonts, error boundary
  routes.ts             Route table
  app.css               Design tokens (@theme), keyframes, .msym
  types.ts              Domain and table types
  routes/
    app-layout.tsx      Felt background, header, notices, providers
    library.tsx         /
    deck-editor.tsx     /decks/:deckId
    deck-table.tsx      /decks/:deckId/play
  components/
    ui/                 Chip, Modal, Field, CountBadge, Sym …
    card/               The card chassis: Card, CardFace, CardBack
    layout/             Header, backdrop, notice bar, messages
    library/            Deck grid, tiles, the new-deck dialog
    editor/             Deck editor, card dialog, name input
    table/              The table, its cards, controls and scrim
  context/
    DeckLibraryContext  Decks for the session: load, save, delete
    SoundContext        Sound on/off, and the player
  hooks/
    useTableEngine      All table state and the shuffle choreography
    useTableKeyboard    Table shortcuts
    useSfx              Synthesised card sounds
    useElementSize      ResizeObserver for the stage
    useIconFont         Icon-font readiness
    usePrefersReducedMotion
    useTimers           Timeouts for choreographed animation
  lib/
    table-layout        Pure geometry: where every card belongs
    decks               Deck records, split from their artwork
    storage             window.storage → localStorage → memory
    image               Downscaling uploaded artwork
    random              Shuffles, riffles, and stable per-card noise
    constants, format, math
```

## Keyboard

On the table: `S` shuffle and deal, `N` rake in the discards, `←`/`→` move
along the fan, `Enter` reveal, `D` discard, `R` or `Esc` put it back, `V` look
through the discard pile.

## Notes

### Styling

Tailwind carries every static style. Inline styles are reserved for values
computed at runtime — chiefly the card chassis, where every measurement is
scaled from a 300px reference by a single factor `k`, and the table, where
each card's position is a transform.

Colours, easings, shadows and animations are tokens in `app.css` under
`@theme static`. `static` matters: some tokens are referenced from inline
styles, which Tailwind's scanner cannot see and would otherwise drop.

### Persistence

Decks are stored client-side. `lib/storage` picks the first backend that
works: a host-provided `window.storage`, then `localStorage`, then memory. If
it lands on memory the app says so, since decks will not survive a reload.

Artwork is kept in a separate key per deck (`art:<id>`), so the library can
list decks without loading images.

### Rendering

The app server-renders, but storage is client-only, so the deck library
hydrates on mount through a context rather than a route loader. Screens show a
loading state until it is ready.
