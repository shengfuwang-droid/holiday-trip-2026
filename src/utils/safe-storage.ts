const memoryStorageFallback = new Map<string, string>();

export function safeStorageGetItem(key: string): string | null {
  try {
    const storage = globalThis.localStorage;
    if (storage && typeof storage.getItem === 'function') {
      return storage.getItem(key);
    }
  } catch {
    return memoryStorageFallback.get(key) ?? null;
  }
  return memoryStorageFallback.get(key) ?? null;
}

export function safeStorageSetItem(key: string, value: string): void {
  try {
    const storage = globalThis.localStorage;
    if (storage && typeof storage.setItem === 'function') {
      storage.setItem(key, value);
      return;
    }
  } catch {
    // Sandboxed <iframe sandbox="allow-scripts"> throws SecurityError synchronously; fall back to memory Map
  }
  memoryStorageFallback.set(key, value);
}

export function safeStorageRemoveItem(key: string): void {
  memoryStorageFallback.delete(key);
  try {
    const storage = globalThis.localStorage;
    if (storage && typeof storage.removeItem === 'function') {
      storage.removeItem(key);
    }
  } catch {
    // Ignore SecurityError in sandboxed contexts
  }
}

export function clearMemoryStorageFallback(): void {
  memoryStorageFallback.clear();
}
