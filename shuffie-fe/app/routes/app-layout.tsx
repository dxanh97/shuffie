import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, useMatches } from "react-router";
import clsx from "clsx";
import { useState } from "react";

import { AppHeader } from "~/components/layout/AppHeader";
import { FeltBackdrop } from "~/components/layout/FeltBackdrop";
import { NoticeBar } from "~/components/layout/NoticeBar";
import { DeckLibraryProvider, useDeckLibrary } from "~/context/DeckLibraryContext";
import { SoundProvider } from "~/context/SoundContext";
import type { RouteHandle } from "~/types";

const FELT =
  "bg-[radial-gradient(120%_90%_at_50%_0%,var(--color-felt-hi)_0%,var(--color-felt-lo)_70%,var(--color-felt-deep)_100%)]";

function AppShell() {
  const { notice, setNotice } = useDeckLibrary();
  const matches = useMatches();
  const fullscreen = matches.some(
    (match) => (match.handle as RouteHandle | undefined)?.fullscreen,
  );

  return (
    <div
      className={clsx(
        "text-cream relative flex w-full flex-col font-sans",
        FELT,
        fullscreen ? "h-screen overflow-hidden" : "min-h-screen overflow-auto",
      )}
    >
      <FeltBackdrop />
      <AppHeader />
      {notice && <NoticeBar message={notice} onDismiss={() => setNotice("")} />}
      <Outlet />
    </div>
  );
}

/** Wraps every screen in the session-wide deck library and sound settings. */
export default function AppLayout() {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: Infinity,
            refetchOnWindowFocus: false,
            retry: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      <SoundProvider>
        <DeckLibraryProvider>
          <AppShell />
        </DeckLibraryProvider>
      </SoundProvider>
    </QueryClientProvider>
  );
}
