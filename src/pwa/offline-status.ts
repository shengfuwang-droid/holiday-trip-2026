export type PwaConnectivityState = 'online' | 'offline-ready' | 'offline-mode';

export interface PwaStatusStoreOptions {
  readonly initialOnline?: boolean;
  readonly initialCachedReady?: boolean;
}

export interface PwaStatusStore {
  readonly getState: () => PwaConnectivityState;
  readonly markOfflineReady: () => void;
  readonly syncNavigatorOnlineState: (isOnline?: boolean) => void;
  readonly subscribe: (listener: (state: PwaConnectivityState) => void) => () => void;
  readonly dispose: () => void;
}

export interface ServiceWorkerEnvironmentCheck {
  readonly protocol?: string;
  readonly origin?: string;
  readonly hasServiceWorker?: boolean;
  readonly standalonePreview?: boolean;
}

export interface MinimalServiceWorkerLike {
  readonly state?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  postMessage?: (message: unknown) => void;
}

export interface MinimalSwRegistrationLike {
  readonly active?: MinimalServiceWorkerLike | null;
  readonly installing?: MinimalServiceWorkerLike | null;
  readonly waiting?: MinimalServiceWorkerLike | null;
  addEventListener?: (type: string, listener: () => void) => void;
}

export interface MinimalSwContainerLike {
  readonly controller?: MinimalServiceWorkerLike | null;
  readonly ready?: Promise<MinimalSwRegistrationLike>;
  register: (
    scriptURL: string,
    options?: { readonly scope?: string },
  ) => Promise<MinimalSwRegistrationLike>;
  addEventListener?: (type: string, listener: (event: MessageEvent) => void) => void;
}

export interface RegisterSwOverrides {
  readonly protocol?: string;
  readonly origin?: string;
  readonly standalonePreview?: boolean;
  readonly serviceWorkerContainer?: MinimalSwContainerLike | null;
}

declare global {
  var __HOLIDAY_STANDALONE_PREVIEW__: boolean | undefined;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStandalonePreviewFlagged(): boolean {
  return globalThis.__HOLIDAY_STANDALONE_PREVIEW__ === true;
}

function detectNavigatorOnline(): boolean {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      return navigator.onLine;
    }
  } catch {
    // Default to online in restricted sandbox contexts
  }
  return true;
}

function safeGetServiceWorkerContainer(): MinimalSwContainerLike | null {
  try {
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      Boolean(navigator.serviceWorker)
    ) {
      return navigator.serviceWorker;
    }
  } catch {
    // Accessing navigator.serviceWorker throws SecurityError in <iframe sandbox="allow-scripts">
  }
  return null;
}

function safeGetLocationProtocol(): string | undefined {
  try {
    return typeof location !== 'undefined' ? location.protocol : undefined;
  } catch {
    return undefined;
  }
}

function safeGetLocationOrigin(): string | undefined {
  try {
    return typeof location !== 'undefined' ? location.origin : undefined;
  } catch {
    return undefined;
  }
}

export function shouldRegisterServiceWorker(env?: ServiceWorkerEnvironmentCheck): boolean {
  const standalonePreview = env?.standalonePreview ?? isStandalonePreviewFlagged();
  if (standalonePreview) {
    return false;
  }

  const hasSw = env?.hasServiceWorker ?? Boolean(safeGetServiceWorkerContainer());
  if (!hasSw) {
    return false;
  }

  const protocol = env?.protocol ?? safeGetLocationProtocol();
  if (protocol !== 'https:' && protocol !== 'http:') {
    return false;
  }

  const origin = env?.origin ?? safeGetLocationOrigin();
  if (!origin || origin === 'null' || origin.startsWith('file:')) {
    return false;
  }

  return true;
}

export function createPwaStatusStore(options?: PwaStatusStoreOptions): PwaStatusStore {
  let isOnline = options?.initialOnline ?? detectNavigatorOnline();
  let isCachedReady = options?.initialCachedReady ?? isStandalonePreviewFlagged();
  const listeners = new Set<(state: PwaConnectivityState) => void>();

  const computeState = (): PwaConnectivityState => {
    if (!isOnline) {
      return 'offline-mode';
    }
    if (isCachedReady) {
      return 'offline-ready';
    }
    return 'online';
  };

  const notify = (): void => {
    const state = computeState();
    for (const listener of listeners) {
      listener(state);
    }
  };

  const handleOnline = (): void => {
    if (!isOnline) {
      isOnline = true;
      notify();
    }
  };

  const handleOffline = (): void => {
    if (isOnline) {
      isOnline = false;
      notify();
    }
  };

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }

  return {
    getState: computeState,
    markOfflineReady(): void {
      if (!isCachedReady) {
        isCachedReady = true;
        notify();
      }
    },
    syncNavigatorOnlineState(nextOnline?: boolean): void {
      const resolved = nextOnline ?? detectNavigatorOnline();
      if (resolved !== isOnline) {
        isOnline = resolved;
        notify();
      }
    },
    subscribe(listener: (state: PwaConnectivityState) => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose(): void {
      listeners.clear();
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    },
  };
}

function observeWorkerActivation(
  worker: MinimalServiceWorkerLike | null | undefined,
  onActivated: () => void,
): void {
  if (!worker) {
    return;
  }
  if (worker.state === 'activated') {
    onActivated();
    return;
  }
  worker.addEventListener?.('statechange', () => {
    if (worker.state === 'activated') {
      onActivated();
    }
  });
}

export async function registerCanyonServiceWorker(
  store: PwaStatusStore,
  overrides?: RegisterSwOverrides,
): Promise<boolean> {
  if (overrides?.standalonePreview ?? isStandalonePreviewFlagged()) {
    return false;
  }

  const swContainer: MinimalSwContainerLike | null =
    overrides?.serviceWorkerContainer !== undefined
      ? overrides.serviceWorkerContainer
      : safeGetServiceWorkerContainer();

  const allowed = shouldRegisterServiceWorker({
    protocol: overrides?.protocol,
    origin: overrides?.origin,
    standalonePreview: overrides?.standalonePreview,
    hasServiceWorker: Boolean(swContainer),
  });

  if (!allowed || !swContainer) {
    return false;
  }

  try {
    swContainer.addEventListener?.('message', (event: MessageEvent) => {
      const payload: unknown = event.data;
      if (isPlainRecord(payload) && payload['type'] === 'HOLIDAY_PWA_OFFLINE_READY') {
        store.markOfflineReady();
      }
    });

    const registration = await swContainer.register('./sw.js', { scope: './' });

    if (registration.active) {
      store.markOfflineReady();
      registration.active.postMessage?.({ type: 'HOLIDAY_PWA_PING_STATUS' });
    }

    observeWorkerActivation(registration.installing, () => store.markOfflineReady());
    observeWorkerActivation(registration.waiting, () => store.markOfflineReady());

    registration.addEventListener?.('updatefound', () => {
      observeWorkerActivation(registration.installing, () => store.markOfflineReady());
    });

    if (swContainer.controller) {
      store.markOfflineReady();
    }

    if (swContainer.ready) {
      void swContainer.ready
        .then(() => {
          store.markOfflineReady();
        })
        .catch(() => {
          // Ignore restricted webview readiness rejections
        });
    }

    return true;
  } catch {
    // Safely swallow SecurityError on restricted webviews / iframe sandboxes
    return false;
  }
}
