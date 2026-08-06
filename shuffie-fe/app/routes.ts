import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  layout("routes/app-layout.tsx", [
    index("routes/library.tsx"),
    route("decks/:deckId", "routes/deck-editor.tsx"),
    route("decks/:deckId/play", "routes/deck-table.tsx"),
  ]),
] satisfies RouteConfig;
