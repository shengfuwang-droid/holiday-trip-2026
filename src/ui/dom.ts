export type ChildNodeSpec = Node | string | null | undefined | false;

export interface ElementOptions {
  readonly id?: string;
  readonly className?: string;
  readonly text?: string;
  readonly attrs?: Readonly<Record<string, string | undefined>>;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: ElementOptions,
  children?: readonly ChildNodeSpec[],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (options?.id) {
    node.id = options.id;
  }
  if (options?.className) {
    node.className = options.className;
  }
  if (options?.text !== undefined) {
    node.textContent = options.text;
  }
  if (options?.attrs) {
    for (const [key, val] of Object.entries(options.attrs)) {
      if (val !== undefined) {
        node.setAttribute(key, val);
      }
    }
  }
  if (children) {
    appendChildren(node, children);
  }
  return node;
}

export function appendChildren(parent: Node, children: readonly ChildNodeSpec[]): void {
  for (const child of children) {
    if (!child) {
      continue;
    }
    if (typeof child === 'string') {
      parent.appendChild(document.createTextNode(child));
    } else {
      parent.appendChild(child);
    }
  }
}

export function normalizePhoneHref(phone: string): string {
  const trimmed = phone.trim();
  if (trimmed.startsWith('+')) {
    return `tel:+${trimmed.slice(1).replace(/\D/g, '')}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10) {
    return `tel:+1${digits}`;
  }
  return `tel:${digits}`;
}

export async function copyToClipboard(value: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to textarea fallback when sandboxed iframes block Clipboard API
  }

  try {
    if (typeof document === 'undefined' || !document.body) {
      return false;
    }
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    try {
      textarea.focus({ preventScroll: true });
      textarea.select();
      textarea.setSelectionRange(0, value.length);
      return typeof document.execCommand === 'function' ? document.execCommand('copy') : true;
    } finally {
      if (textarea.parentNode) {
        textarea.parentNode.removeChild(textarea);
      }
    }
  } catch {
    return false;
  }
}

export function createCopyButton(
  valueToCopy: string,
  labelText: string,
  copiedLabelText: string,
  buttonClass = 'btn',
): HTMLButtonElement {
  const button = el('button', {
    className: buttonClass,
    text: labelText,
    attrs: {
      type: 'button',
      'aria-live': 'polite',
    },
  });

  let resetTimer: ReturnType<typeof setTimeout> | null = null;
  button.addEventListener('click', () => {
    void copyToClipboard(valueToCopy)
      .then(() => {
        button.textContent = copiedLabelText;
        if (resetTimer !== null) {
          clearTimeout(resetTimer);
        }
        resetTimer = setTimeout(() => {
          button.textContent = labelText;
        }, 1800);
      })
      .catch(() => {
        // Never allow unhandled rejection from restricted clipboard environments
      });
  });

  return button;
}

const FOCUSABLE_SELECTOR = [
  'button:not([disabled])',
  'a[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export interface DialogTrapHandle {
  close: () => void;
}

export function openDialogWithFocusTrap(
  dialog: HTMLDialogElement,
  returnFocusTarget?: HTMLElement | null,
  initialFocusSelector?: string,
): DialogTrapHandle {
  const previousActive =
    returnFocusTarget ??
    (document.activeElement instanceof HTMLElement ? document.activeElement : null);

  if (!dialog.open) {
    if (typeof dialog.showModal === 'function') {
      try {
        dialog.showModal();
      } catch {
        dialog.setAttribute('open', '');
      }
    } else {
      dialog.setAttribute('open', '');
    }
  }

  const getFocusable = (): HTMLElement[] =>
    Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDialog();
      return;
    }
    if (event.key !== 'Tab') {
      return;
    }
    const focusable = getFocusable();
    if (focusable.length === 0) {
      return;
    }
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const onClickBackdrop = (event: MouseEvent): void => {
    if (event.target === dialog) {
      closeDialog();
    }
  };

  const cleanup = (): void => {
    dialog.removeEventListener('keydown', onKeyDown);
    dialog.removeEventListener('click', onClickBackdrop);
  };

  const closeDialog = (): void => {
    cleanup();
    if (dialog.open) {
      if (typeof dialog.close === 'function') {
        try {
          dialog.close();
        } catch {
          dialog.removeAttribute('open');
        }
      } else {
        dialog.removeAttribute('open');
      }
    }
    if (previousActive && document.contains(previousActive)) {
      previousActive.focus();
    }
  };

  dialog.addEventListener('keydown', onKeyDown);
  dialog.addEventListener('click', onClickBackdrop);

  const preferred = initialFocusSelector
    ? dialog.querySelector<HTMLElement>(initialFocusSelector)
    : null;
  const targetFocus = preferred ?? getFocusable()[0];
  targetFocus?.focus();

  return { close: closeDialog };
}
