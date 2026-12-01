import type { Locale, LocalizedText } from '../types/index.ts';
import { UI_LABELS, safeStorageGetItem, safeStorageSetItem, t } from '../utils/index.ts';
import { el } from './dom.ts';

/**
 * Manual UI mode (ticket 06). `'full'` is the existing editorial layout and the default for
 * everyone; `'phone'` is an opt-in, phone-optimized chrome (compact header + fixed bottom tab
 * bar). Only layout/navigation chrome differs — every feature renders identically. CSS keys all
 * Phone view rules off `.app-shell[data-ui-mode="phone"]`.
 */
export type UiMode = 'full' | 'phone';

export const UI_MODE_STORAGE_KEY = 'holiday-trip-ui-mode';

interface UiModeToggleConfig {
  readonly nextMode: UiMode;
  readonly icon: string;
  readonly label: LocalizedText;
  readonly ariaLabel: LocalizedText;
}

const UI_MODE_TOGGLE_CONFIG: Readonly<Record<UiMode, UiModeToggleConfig>> = {
  full: {
    nextMode: 'phone',
    icon: '📱',
    label: UI_LABELS.uiModePhone,
    ariaLabel: UI_LABELS.uiModeSwitchToPhoneAria,
  },
  phone: {
    nextMode: 'full',
    icon: '🖥️',
    label: UI_LABELS.uiModeFull,
    ariaLabel: UI_LABELS.uiModeSwitchToFullAria,
  },
};

/** Pure: anything other than the exact string `'phone'` falls back to the default `'full'`. */
export function normalizeUiMode(value: unknown): UiMode {
  return value === 'phone' ? 'phone' : 'full';
}

export function getNextUiMode(mode: UiMode): UiMode {
  return UI_MODE_TOGGLE_CONFIG[mode].nextMode;
}

export function readPersistedUiMode(): UiMode {
  return normalizeUiMode(safeStorageGetItem(UI_MODE_STORAGE_KEY));
}

export function persistUiMode(mode: UiMode): void {
  safeStorageSetItem(UI_MODE_STORAGE_KEY, mode);
}

export interface UiModeToggleProps {
  readonly uiMode: UiMode;
  readonly locale: Locale;
  readonly onToggle: () => void;
}

/**
 * `#ui-mode-toggle`: plain destination-action button (`📱 Phone view` ↔ `🖥️ Full view`) with no
 * `aria-pressed` (which would contradict a destination label for screen readers). Its `aria-label`
 * explicitly includes the visible text (WCAG 2.5.3 Label in Name).
 */
export function renderUiModeToggle(props: UiModeToggleProps): HTMLButtonElement {
  const { uiMode, locale, onToggle } = props;
  const config = UI_MODE_TOGGLE_CONFIG[uiMode];
  const btn = el(
    'button',
    {
      id: 'ui-mode-toggle',
      className: 'btn ui-mode-toggle',
      attrs: {
        type: 'button',
        'aria-label': t(config.ariaLabel, locale),
      },
    },
    [
      el('span', { text: config.icon, attrs: { 'aria-hidden': 'true' } }),
      el('span', { text: t(config.label, locale) }),
    ],
  );
  btn.addEventListener('click', onToggle);
  return btn;
}
