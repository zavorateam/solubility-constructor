/**
 * Angular's Node-based Vitest runner may create jsdom with an opaque origin.
 * Browsers always provide localStorage for the app's same-origin context, so
 * supply a small Storage-compatible fallback when the test DOM does not.
 */
function createMemoryStorage(): Storage {
  const values = new Map<string, string>();

  return {
    get length(): number {
      return values.size;
    },
    clear(): void {
      values.clear();
    },
    getItem(key: string): string | null {
      return values.get(String(key)) ?? null;
    },
    key(index: number): string | null {
      return [...values.keys()][index] ?? null;
    },
    removeItem(key: string): void {
      values.delete(String(key));
    },
    setItem(key: string, value: string): void {
      values.set(String(key), String(value));
    },
  };
}

if (typeof window !== 'undefined') {
  let localStorageAvailable = false;
  try {
    localStorageAvailable = Boolean(window.localStorage);
  } catch {
    // Access to localStorage throws for jsdom's default opaque origin.
  }

  if (!localStorageAvailable) {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: createMemoryStorage(),
    });
  }
}
