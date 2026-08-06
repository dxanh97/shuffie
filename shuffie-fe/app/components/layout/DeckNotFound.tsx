import { ChipLink } from "~/components/ui";

export function DeckNotFound() {
  return (
    <div className="relative z-20 flex flex-col items-start gap-4 px-5 py-5">
      <p className="text-cream/65 text-[15px]">
        That deck could not be opened. It may have been deleted.
      </p>
      <ChipLink to="/" variant="panel">
        Back to decks
      </ChipLink>
    </div>
  );
}
