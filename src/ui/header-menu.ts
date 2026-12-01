import type { Locale } from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { el } from './dom.ts';

export interface HeaderMenuProps {
  readonly locale: Locale;
  readonly alertCount: number;
  readonly isOpen: boolean;
  readonly items: readonly HTMLElement[];
  readonly onOpenChange?: (isOpen: boolean) => void;
}

export interface HeaderMenuHandle {
  readonly element: HTMLElement;
  readonly trigger: HTMLButtonElement;
  readonly close: (options?: { readonly returnFocus?: boolean }) => void;
  readonly destroy: () => void;
}

function isTargetInside(container: HTMLElement, target: EventTarget | null): boolean {
  if (target === null) {
    return false;
  }
  const nodeCtor = container.ownerDocument.defaultView?.Node;
  if (typeof nodeCtor === 'function' && target instanceof nodeCtor) {
    return container.contains(target);
  }
  return target === container;
}

/**
 * Compact collapsible header dropdown menu shared by Full view and Phone view.
 * Implements the WAI-ARIA Disclosure pattern: owns its trigger button (#btn-header-menu),
 * anchored panel (#header-menu-panel), and document-level outside-click / Escape dismissal
 * listeners (attached only while open).
 */
export function createHeaderMenu(props: HeaderMenuProps): HeaderMenuHandle {
  const { locale, alertCount, items, onOpenChange } = props;
  let open = props.isOpen;
  let listenersAttached = false;

  const ariaLabelBase = t(UI_LABELS.headerMenuAria, locale);
  const triggerAriaLabel =
    alertCount > 0 ? `${ariaLabelBase} (${String(alertCount)})` : ariaLabelBase;

  const trigger = el(
    'button',
    {
      id: 'btn-header-menu',
      className: 'btn header-menu-trigger',
      attrs: {
        type: 'button',
        'aria-expanded': String(open),
        'aria-controls': 'header-menu-panel',
        'aria-label': triggerAriaLabel,
      },
    },
    [
      el('span', {
        className: 'header-menu-icon',
        text: '☰',
        attrs: { 'aria-hidden': 'true' },
      }),
      el('span', {
        className: 'header-menu-label',
        text: t(UI_LABELS.headerMenuLabel, locale),
      }),
      alertCount > 0
        ? el('span', {
            className: 'count-pill header-menu-alert-badge',
            text: String(alertCount),
            attrs: { 'aria-hidden': 'true' },
          })
        : null,
    ],
  );

  const panel = el(
    'div',
    {
      id: 'header-menu-panel',
      className: 'header-menu-panel',
      attrs: {
        role: 'group',
        'aria-label': t(UI_LABELS.headerMenuPanelAria, locale),
      },
    },
    items,
  );
  panel.hidden = !open;

  const element = el('div', { className: 'header-menu' }, [trigger, panel]);

  const ownerDoc = element.ownerDocument;

  const detachDocumentListeners = (): void => {
    if (!listenersAttached) {
      return;
    }
    listenersAttached = false;
    ownerDoc.removeEventListener('pointerdown', onOutsideEvent);
    ownerDoc.removeEventListener('click', onOutsideEvent);
    ownerDoc.removeEventListener('keydown', onKeyDown);
  };

  const attachDocumentListeners = (): void => {
    if (listenersAttached) {
      return;
    }
    listenersAttached = true;
    ownerDoc.addEventListener('pointerdown', onOutsideEvent);
    ownerDoc.addEventListener('click', onOutsideEvent);
    ownerDoc.addEventListener('keydown', onKeyDown);
  };

  const setOpen = (nextOpen: boolean, options?: { readonly returnFocus?: boolean }): void => {
    open = nextOpen;
    trigger.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) {
      attachDocumentListeners();
    } else {
      detachDocumentListeners();
    }
    onOpenChange?.(open);
    if (!open && options?.returnFocus) {
      trigger.focus({ preventScroll: true });
    }
  };

  const isMenuActive = (): boolean => {
    if (!open) {
      detachDocumentListeners();
      return false;
    }
    if (!element.isConnected) {
      setOpen(false);
      return false;
    }
    return true;
  };

  function onOutsideEvent(event: Event): void {
    if (!isMenuActive() || isTargetInside(element, event.target)) {
      return;
    }
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (!isMenuActive()) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false, { returnFocus: true });
    }
  }

  trigger.addEventListener('click', () => {
    setOpen(!open);
  });

  if (open) {
    attachDocumentListeners();
  }

  return {
    element,
    trigger,
    close: (options) => {
      if (open) {
        setOpen(false, options);
      } else {
        detachDocumentListeners();
      }
    },
    destroy: detachDocumentListeners,
  };
}
