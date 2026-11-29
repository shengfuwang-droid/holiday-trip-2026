import type {
  BookingVaultEnvelope,
  Locale,
  VaultRecord,
} from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { VaultAuthError, unlockVault } from '../vault/index.ts';
import { type DialogTrapHandle, el, openDialogWithFocusTrap } from './dom.ts';
import { renderVaultRecordBlock } from './vault-panel.ts';

export interface VaultModalProps {
  readonly vaultEnvelope: BookingVaultEnvelope;
  readonly locale: Locale;
  readonly unlockedRecords: Readonly<Record<string, VaultRecord>> | null;
  readonly onUnlocked: (records: Readonly<Record<string, VaultRecord>>) => void;
  readonly onLock: () => void;
}

export interface VaultDialogBundle {
  readonly dialog: HTMLDialogElement;
  readonly open: (trigger?: HTMLElement | null) => void;
}

export function createVaultModalDialog(props: VaultModalProps): VaultDialogBundle {
  const { vaultEnvelope, locale, unlockedRecords, onUnlocked, onLock } = props;

  let trapHandle: DialogTrapHandle | null = null;

  const closeBtn = el('button', {
    id: 'btn-close-vault',
    className: 'btn',
    text: `✕ ${t(UI_LABELS.closeDialog, locale)}`,
    attrs: { type: 'button' },
  });
  closeBtn.addEventListener('click', () => {
    trapHandle?.close();
  });

  let bodyNodes: HTMLElement[];

  if (unlockedRecords !== null) {
    const lockBtn = el('button', {
      id: 'btn-lock-vault',
      className: 'btn btn-primary',
      text: `🔒 ${t(UI_LABELS.lockBookingVault, locale)}`,
      attrs: { type: 'button' },
    });
    lockBtn.addEventListener('click', () => {
      trapHandle?.close();
      onLock();
    });

    const allRecords = Object.values(unlockedRecords);
    bodyNodes = [
      el('div', { className: 'callout-banner sage' }, [
        el('p', {
          className: 'body-copy',
          text: t(UI_LABELS.vaultMemorySecurityNote, locale),
        }),
        el('div', { className: 'card-actions' }, [lockBtn]),
      ]),
      el('h3', {
        className: 'section-heading',
        text: `${t(UI_LABELS.vaultAllRecordsHeading, locale)} (${allRecords.length})`,
      }),
      el(
        'div',
        { className: 'card-stack' },
        allRecords.map((rec) => renderVaultRecordBlock(rec, locale)),
      ),
    ];
  } else {
    const pinInput = el('input', {
      id: 'vault-pin-input',
      className: 'text-input',
      attrs: {
        type: 'password',
        name: 'vault-pin',
        autocomplete: 'off',
        autocapitalize: 'off',
        spellcheck: 'false',
        placeholder: t(UI_LABELS.vaultPinPlaceholder, locale),
        required: 'true',
      },
    });

    let pinVisible = false;
    const togglePinVisBtn = el('button', {
      id: 'btn-toggle-pin-visibility',
      className: 'btn',
      text: t(UI_LABELS.vaultShowPin, locale),
      attrs: {
        type: 'button',
        'aria-pressed': 'false',
      },
    });
    togglePinVisBtn.addEventListener('click', () => {
      pinVisible = !pinVisible;
      pinInput.type = pinVisible ? 'text' : 'password';
      togglePinVisBtn.textContent = pinVisible
        ? t(UI_LABELS.vaultHidePin, locale)
        : t(UI_LABELS.vaultShowPin, locale);
      togglePinVisBtn.setAttribute('aria-pressed', String(pinVisible));
    });

    const errorBox = el('div', {
      id: 'vault-error-msg',
      className: 'callout-banner hazard',
      attrs: {
        role: 'alert',
        'aria-live': 'assertive',
        hidden: 'true',
      },
    });

    const submitBtn = el('button', {
      id: 'btn-submit-pin',
      className: 'btn btn-primary',
      text: `🔓 ${t(UI_LABELS.vaultUnlockSubmit, locale)}`,
      attrs: { type: 'submit' },
    });

    const form = el(
      'form',
      {
        id: 'vault-pin-form',
        className: 'card-stack',
      },
      [
        el('label', {
          className: 'section-kicker',
          text: t(UI_LABELS.vaultPinLabel, locale),
          attrs: { for: 'vault-pin-input' },
        }),
        el('div', { className: 'search-bar' }, [pinInput, togglePinVisBtn]),
        errorBox,
        el('div', { className: 'card-actions' }, [submitBtn]),
      ],
    );

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const enteredPin = pinInput.value;
      errorBox.setAttribute('hidden', 'true');
      errorBox.textContent = '';
      submitBtn.disabled = true;
      submitBtn.textContent = t(UI_LABELS.vaultUnlockingBusy, locale);

      void unlockVault(vaultEnvelope, enteredPin)
        .then((payload) => {
          pinInput.value = '';
          trapHandle?.close();
          onUnlocked(payload.records);
        })
        .catch((err: unknown) => {
          submitBtn.disabled = false;
          submitBtn.textContent = `🔓 ${t(UI_LABELS.vaultUnlockSubmit, locale)}`;
          errorBox.removeAttribute('hidden');
          if (err instanceof VaultAuthError) {
            errorBox.textContent = `⚠ ${t(UI_LABELS.vaultWrongPinError, locale)}`;
          } else {
            errorBox.textContent = `⚠ ${err instanceof Error ? err.message : t(UI_LABELS.vaultWrongPinError, locale)}`;
          }
          pinInput.focus();
        });
    });

    bodyNodes = [
      el('p', { className: 'body-copy', text: t(UI_LABELS.vaultDialogIntro, locale) }),
      form,
      el('p', {
        className: 'meta-line',
        text: t(UI_LABELS.vaultMemorySecurityNote, locale),
      }),
    ];
  }

  const dialogTitleText =
    unlockedRecords !== null
      ? t(UI_LABELS.vaultDialogTitleUnlocked, locale)
      : t(UI_LABELS.vaultDialogTitleLocked, locale);

  const dialog = el(
    'dialog',
    {
      id: 'vault-dialog',
      className: 'editorial-dialog',
      attrs: { 'aria-labelledby': 'vault-dialog-title' },
    },
    [
      el('div', { className: 'dialog-header' }, [
        el('h2', {
          id: 'vault-dialog-title',
          className: 'dialog-title',
          text: dialogTitleText,
        }),
        closeBtn,
      ]),
      el('div', { className: 'dialog-body' }, bodyNodes),
    ],
  );

  return {
    dialog,
    open(trigger?: HTMLElement | null): void {
      const initialSelector = unlockedRecords !== null ? '#btn-lock-vault' : '#vault-pin-input';
      trapHandle = openDialogWithFocusTrap(dialog, trigger, initialSelector);
    },
  };
}
