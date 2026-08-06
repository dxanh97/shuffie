/* ------------------------------------------------------------------ *
 *  Persistence.
 *
 *  Three backends, chosen in that order on first use: a host-provided
 *  `window.storage`, `localStorage`, then memory. The memory tier keeps
 *  the app usable for one session wherever the other two are missing or
 *  locked down, which is also what the server sees.
 * ------------------------------------------------------------------ */

interface HostStorage {
  get(key: string): Promise<{ value: string } | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

declare global {
  interface Window {
    storage?: HostStorage;
  }
}

interface Backend {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

const memory = new Map<string, string>();

/* the sync backends still hand back promises, so callers need not care which
   tier they landed on; a synchronous throw is caught by the caller's try */
const memoryBackend: Backend = {
  read: (key) => Promise.resolve(memory.get(key) ?? null),
  write: (key, value) => {
    memory.set(key, value);
    return Promise.resolve();
  },
  remove: (key) => {
    memory.delete(key);
    return Promise.resolve();
  },
};

const hostBackend = (host: HostStorage): Backend => ({
  async read(key) {
    try {
      const hit = await host.get(key);
      return hit ? hit.value : null;
    } catch {
      return null; /* missing keys throw */
    }
  },
  write: (key, value) => host.set(key, value),
  remove: (key) => host.delete(key),
});

const localBackend = (): Backend => ({
  read: (key) => Promise.resolve(window.localStorage.getItem(key)),
  write: (key, value) => {
    window.localStorage.setItem(key, value);
    return Promise.resolve();
  },
  remove: (key) => {
    window.localStorage.removeItem(key);
    return Promise.resolve();
  },
});

const localStorageWorks = (): boolean => {
  try {
    const probe = "shuffie:probe";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false; /* disabled, or private mode with a zero quota */
  }
};

let backend: Backend | null = null;

const pick = (): Backend => {
  if (backend) return backend;
  /* never cache the server's choice — the client picks again on hydrate */
  if (typeof window === "undefined") return memoryBackend;
  backend = window.storage
    ? hostBackend(window.storage)
    : localStorageWorks()
      ? localBackend()
      : memoryBackend;
  return backend;
};

/** True when writes survive a reload. */
export const isDurable = (): boolean =>
  typeof window !== "undefined" && pick() !== memoryBackend;

export const store = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await pick().read(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  },

  /** False when the write was rejected, usually because it blew the quota. */
  async set(key: string, value: unknown): Promise<boolean> {
    try {
      await pick().write(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  async remove(key: string): Promise<boolean> {
    try {
      await pick().remove(key);
      return true;
    } catch {
      return false;
    }
  },
};
