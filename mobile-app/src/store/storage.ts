// AD-9: the plan store talks to storage only through this adapter, so tests and the dev switch can wrap it.

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface FailableAdapter extends StorageAdapter {
  /** When true, every setItem rejects. Wired to the dev-only switch (visible only when __DEV__ is true). */
  failWrites: boolean;
}

export function withWriteFailureSwitch(inner: StorageAdapter): FailableAdapter {
  const adapter: FailableAdapter = {
    failWrites: false,
    getItem: (key) => inner.getItem(key),
    setItem: (key, value) =>
      adapter.failWrites ? Promise.reject(new Error("Forced save failure (dev switch)")) : inner.setItem(key, value),
  };
  return adapter;
}
