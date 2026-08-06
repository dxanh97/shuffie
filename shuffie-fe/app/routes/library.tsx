import { DeckLibrary } from "~/components/library/DeckLibrary";
import { ScreenMessage } from "~/components/layout/ScreenMessage";
import { useDeckLibrary } from "~/context/DeckLibraryContext";

export function meta() {
  return [
    { title: "Shuffie" },
    { name: "description", content: "Build decks, then shuffle and deal them." },
  ];
}

export default function LibraryRoute() {
  const { status } = useDeckLibrary();

  if (status === "loading") return <ScreenMessage>Loading decks…</ScreenMessage>;
  return <DeckLibrary />;
}
