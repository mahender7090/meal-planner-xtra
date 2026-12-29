import type { StorageAdapter } from "../store/storage";

/**
 * In-memory StorageAdapter for tests. `data` is the "disk": it survives creating a new store on the same fake.
 * Set `gate` to a promise to hold every write open until it settles (delayed-write tests).
 */
export function createFakeStorage(initial: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(initial));
  const adapter: StorageAdapter & {
    data: Map<string, string>;
    failWrites: boolean;
    writes: number;
    gate: Promise<void> | null;
  } = {
    data,
    failWrites: false,
    writes: 0,
    gate: null,
    async getItem(key) {
      return data.has(key) ? (data.get(key) as string) : null;
    },
    async setItem(key, value) {
      if (adapter.gate) await adapter.gate;
      if (adapter.failWrites) throw new Error("disk full");
      adapter.writes += 1;
      data.set(key, value);
    },
  };
  return adapter;
}

/** A gate you open by hand: `const { gate, open } = makeGate(); disk.gate = gate; ...; open();` */
export function makeGate() {
  let open!: () => void;
  const gate = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { gate, open };
}
