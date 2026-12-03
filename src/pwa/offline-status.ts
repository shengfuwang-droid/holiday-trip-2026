export const DEFAULT_SW_UPDATE_CHECK_INTERVAL_MS = 30_000;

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
  readonly onDispose: (cleanup: () => void) => () => void;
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
  update?: () => Promise<void | MinimalSwRegistrationLike>;
}

export interface MinimalSwRegisterOptions {
  readonly scope?: string;
  readonly updateViaCache?: 'imports' | 'all' | 'none';
}

export interface MinimalSwContainerLike {
  readonly controller?: MinimalServiceWorkerLike | null;
  readonly ready?: Promise<MinimalSwRegistrationLike>;
  register: (
    scriptURL: string,
    options?: MinimalSwRegisterOptions,
  ) => Promise<MinimalSwRegistrationLike>;
  addEventListener?: (
    type: 'message' | 'controllerchange',
    listener: (event: Event) => void,
  ) => void;
  removeEventListener?: (
    type: 'message' | 'controllerchange',
    listener: (event: Event) => void,
  ) => void;
}

export interface MinimalDialogLike {
  addEventListener: (
    type: 'close',
    listener: () => void,
    options?: { readonly once?: boolean },
  ) => void;
  removeEventListener?: (type: 'close', listener: () => void) => void;
}

export interface MinimalDocumentLike {
  readonly visibilityState: string;
  addEventListener: (type: 'visibilitychange', listener: () => void) => void;
  removeEventListener: (type: 'visibilitychange', listener: () => void) => void;
  querySelector?: (selectors: string) => unknown;
  querySelectorAll?: (selectors: string) => Iterable<MinimalDialogLike>;
}

export interface RegisterSwOverrides {
  readonly protocol?: string;
  readonly origin?: string;
  readonly standalonePreview?: boolean;
  readonly serviceWorkerContainer?: MinimalSwContainerLike | null;
  readonly canAutoReload?: () => boolean;
  readonly onReload?: () => void;
  readonly updateCheckIntervalMs?: number;
  readonly now?: () => number;
  readonly documentRef?: MinimalDocumentLike | null;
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

function safeGetDocument(): MinimalDocumentLike | null {
  try {
    if (typeof document !== 'undefined') {
      return document;
    }
  } catch {
    // Non-DOM or restricted sandbox context
  }
  return null;
}

function defaultOnReload(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.location?.reload === 'function') {
      window.location.reload();
    }
  } catch {
    // Safely ignore reload failures in restricted sandbox contexts
  }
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
  let disposed = false;
  const listeners = new Set<(state: PwaConnectivityState) => void>();
  const disposeCallbacks = new Set<() => void>();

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
    onDispose(cleanup: () => void): () => void {
      if (disposed) {
        cleanup();
        return () => {};
      }
      disposeCallbacks.add(cleanup);
      return () => {
        disposeCallbacks.delete(cleanup);
      };
    },
    dispose(): void {
      if (disposed) {
        return;
      }
      disposed = true;
      listeners.clear();
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
      for (const cleanup of disposeCallbacks) {
        cleanup();
      }
      disposeCallbacks.clear();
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

interface DeferredReloadController {
  readonly requestReload: () => void;
  readonly flushPendingReload: () => boolean;
  readonly dispose: () => void;
}

function createDeferredReloadController(options: {
  readonly docRef: MinimalDocumentLike | null;
  readonly canAutoReload: () => boolean;
  readonly onReload: () => void;
}): DeferredReloadController {
  let hasReloaded = false;
  let pendingReload = false;
  let isDisposed = false;
  const dialogCloseCleanups = new Map<MinimalDialogLike, () => void>();

  const clearDialogCloseListeners = (): void => {
    for (const [dialog, detach] of dialogCloseCleanups) {
      detach();
      dialogCloseCleanups.delete(dialog);
    }
  };

  const attachOpenDialogCloseListeners = (): void => {
    if (!options.docRef?.querySelectorAll) {
      return;
    }
    for (const dialog of options.docRef.querySelectorAll('dialog[open]')) {
      if (dialogCloseCleanups.has(dialog)) {
        continue;
      }
      const onDialogClose = (): void => {
        dialogCloseCleanups.delete(dialog);
        requestReload();
      };
      dialog.addEventListener('close', onDialogClose, { once: true });
      dialogCloseCleanups.set(dialog, () => {
        dialog.removeEventListener?.('close', onDialogClose);
      });
    }
  };

  const performReload = (): void => {
    hasReloaded = true;
    pendingReload = false;
    clearDialogCloseListeners();
    options.onReload();
  };

  const requestReload = (): void => {
    if (hasReloaded || isDisposed) {
      return;
    }
    if (options.canAutoReload()) {
      performReload();
      return;
    }
    pendingReload = true;
    attachOpenDialogCloseListeners();
  };

  const flushPendingReload = (): boolean => {
    if (!pendingReload || hasReloaded || isDisposed) {
      return false;
    }
    if (options.canAutoReload()) {
      performReload();
      return true;
    }
    attachOpenDialogCloseListeners();
    return false;
  };

  const dispose = (): void => {
    isDisposed = true;
    pendingReload = false;
    clearDialogCloseListeners();
  };

  return { requestReload, flushPendingReload, dispose };
}

interface ThrottledUpdatePoller {
  readonly setRegistration: (registration: MinimalSwRegistrationLike) => void;
  readonly triggerCheck: (force: boolean) => void;
  readonly dispose: () => void;
}

function createThrottledUpdatePoller(options: {
  readonly store: PwaStatusStore;
  readonly intervalMs: number;
  readonly now: () => number;
}): ThrottledUpdatePoller {
  let isDisposed = false;
  let lastUpdateCheckAt: number | null = null;
  let activeRegistration: MinimalSwRegistrationLike | null = null;

  return {
    setRegistration(registration: MinimalSwRegistrationLike): void {
      if (!isDisposed) {
        activeRegistration = registration;
      }
    },
    triggerCheck(force: boolean): void {
      if (isDisposed || options.store.getState() === 'offline-mode') {
        return;
      }
      const updateFn = activeRegistration?.update;
      if (typeof updateFn !== 'function') {
        return;
      }
      const currentTime = options.now();
      if (
        !force &&
        lastUpdateCheckAt !== null &&
        currentTime - lastUpdateCheckAt < options.intervalMs
      ) {
        return;
      }
      lastUpdateCheckAt = currentTime;
      try {
        const maybePromise = updateFn.call(activeRegistration);
        if (maybePromise && typeof maybePromise.catch === 'function') {
          void maybePromise.catch(() => {
            // Safely swallow offline/transient SW update check rejections
          });
        }
      } catch {
        // Safely swallow synchronous update() errors in restricted webviews
      }
    },
    dispose(): void {
      isDisposed = true;
      activeRegistration = null;
    },
  };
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

  const docRef: MinimalDocumentLike | null =
    overrides?.documentRef !== undefined ? overrides.documentRef : safeGetDocument();
  const canAutoReload =
    overrides?.canAutoReload ??
    (() => (docRef?.querySelector ? docRef.querySelector('dialog[open]') === null : true));
  const onReload = overrides?.onReload ?? defaultOnReload;
  const updateCheckIntervalMs =
    overrides?.updateCheckIntervalMs ?? DEFAULT_SW_UPDATE_CHECK_INTERVAL_MS;
  const now = overrides?.now ?? (() => Date.now());

  const reloadController = createDeferredReloadController({
    docRef,
    canAutoReload,
    onReload,
  });
  const updatePoller = createThrottledUpdatePoller({
    store,
    intervalMs: updateCheckIntervalMs,
    now,
  });

  let hasController = Boolean(swContainer.controller);
  let isDisposed = false;
  let hasAttachedSwListeners = false;
  let hasAttachedVisibility = false;

  const handleSwMessage = (event: Event): void => {
    if (isDisposed || !('data' in event)) {
      return;
    }
    const payload: unknown = event.data;
    if (isPlainRecord(payload) && payload['type'] === 'HOLIDAY_PWA_OFFLINE_READY') {
      store.markOfflineReady();
    }
  };

  const handleControllerChange = (): void => {
    if (isDisposed) {
      return;
    }
    if (!hasController) {
      hasController = true;
      return;
    }
    reloadController.requestReload();
  };

  const handleVisibilityChange = (): void => {
    if (isDisposed || docRef?.visibilityState !== 'visible') {
      return;
    }
    if (reloadController.flushPendingReload()) {
      return;
    }
    updatePoller.triggerCheck(false);
  };

  const cleanup = (): void => {
    if (isDisposed) {
      return;
    }
    isDisposed = true;
    reloadController.dispose();
    updatePoller.dispose();
    if (hasAttachedSwListeners) {
      swContainer.removeEventListener?.('message', handleSwMessage);
      swContainer.removeEventListener?.('controllerchange', handleControllerChange);
      hasAttachedSwListeners = false;
    }
    if (hasAttachedVisibility && docRef) {
      docRef.removeEventListener('visibilitychange', handleVisibilityChange);
      hasAttachedVisibility = false;
    }
  };

  const unregisterDispose = store.onDispose(cleanup);
  if (isDisposed) {
    return false;
  }

  try {
    swContainer.addEventListener?.('message', handleSwMessage);
    swContainer.addEventListener?.('controllerchange', handleControllerChange);
    hasAttachedSwListeners = true;

    const registration = await swContainer.register('./sw.js', {
      scope: './',
      updateViaCache: 'none',
    });

    if (isDisposed) {
      return false;
    }

    updatePoller.setRegistration(registration);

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

    updatePoller.triggerCheck(true);

    if (docRef) {
      docRef.addEventListener('visibilitychange', handleVisibilityChange);
      hasAttachedVisibility = true;
    }

    return true;
  } catch {
    // Safely swallow SecurityError on restricted webviews / iframe sandboxes
    unregisterDispose();
    cleanup();
    return false;
  }
}
