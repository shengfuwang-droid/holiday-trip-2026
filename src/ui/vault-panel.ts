import type { Locale, VaultRecord } from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { createCopyButton, el } from './dom.ts';

export interface VaultReadContext {
  readonly isUnlocked: boolean;
  readonly getRecord: (vaultItemId: string) => VaultRecord | undefined;
  readonly onRequestUnlock: (triggerButton: HTMLElement) => void;
}

export interface VaultRenderOptions {
  readonly flat?: boolean;
}

export function renderVaultRecordBlock(
  record: VaultRecord,
  locale: Locale,
  options?: VaultRenderOptions,
): HTMLElement {
  const codeLabel =
    record.category === 'hotel'
      ? t(UI_LABELS.hotelConfirmationCode, locale)
      : t(UI_LABELS.bookingCode, locale);

  const copyLabel = t(UI_LABELS.copyText, locale);
  const copiedLabel = t(UI_LABELS.copiedText, locale);

  const codeRows: HTMLElement[] = [];

  for (const code of record.confirmationCodes) {
    codeRows.push(
      el('div', { className: 'code-chip-row' }, [
        el('div', {}, [
          el('span', { className: 'meta-line', text: `${codeLabel}: ` }),
          el('span', { className: 'mono-code', text: code }),
        ]),
        createCopyButton(code, copyLabel, copiedLabel),
      ]),
    );
  }

  for (const ticket of record.eTickets ?? []) {
    codeRows.push(
      el('div', { className: 'code-chip-row' }, [
        el('div', {}, [
          el('span', { className: 'meta-line', text: `${t(UI_LABELS.eTicket, locale)}: ` }),
          el('span', { className: 'mono-code', text: ticket }),
        ]),
        createCopyButton(ticket, copyLabel, copiedLabel),
      ]),
    );
  }

  for (const field of record.feeBreakdown ?? []) {
    codeRows.push(
      el('div', { className: 'code-chip-row' }, [
        el('div', {}, [
          el('span', { className: 'meta-line', text: `${t(field.label, locale)}: ` }),
          el('strong', { className: 'tabular-nums', text: field.value }),
        ]),
        field.copyable ? createCopyButton(field.value, copyLabel, copiedLabel) : null,
      ]),
    );
  }

  const detailParagraphs: HTMLElement[] = [];

  if (record.bookedUnder) {
    detailParagraphs.push(
      el('p', {
        className: 'secondary-copy',
        text: `${t(UI_LABELS.vaultBookedUnder, locale)}: ${record.bookedUnder}`,
      }),
    );
  }

  if (record.assignedGuests && record.assignedGuests.length > 0) {
    detailParagraphs.push(
      el('p', {
        className: 'secondary-copy',
        text: `${t(UI_LABELS.vaultGuests, locale)}: ${record.assignedGuests.join(', ')}`,
      }),
    );
  }

  if (record.totalCost) {
    detailParagraphs.push(
      el('p', {
        className: 'secondary-copy tabular-nums',
        text: `${t(UI_LABELS.vaultTotalCost, locale)}: ${record.totalCost}`,
      }),
    );
  }

  if (record.rateSummary) {
    detailParagraphs.push(
      el('p', {
        className: 'secondary-copy tabular-nums',
        text: `${t(UI_LABELS.vaultRateDetails, locale)}: ${t(record.rateSummary, locale)}`,
      }),
    );
  }

  if (record.corporateIdNote) {
    detailParagraphs.push(
      el('p', {
        className: 'badge badge-warning',
        text: `🪪 ${t(record.corporateIdNote, locale)}`,
      }),
    );
  }

  if (record.notes) {
    detailParagraphs.push(
      el('p', {
        className: 'secondary-copy',
        text: t(record.notes, locale),
      }),
    );
  }

  const linkButtons: HTMLElement[] = [];
  for (const link of record.privateLinks ?? []) {
    linkButtons.push(
      el('a', {
        className: 'btn',
        text: `↗ ${t(link.label, locale)}`,
        attrs: {
          href: link.url,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
    );
  }

  return el(
    'div',
    { className: options?.flat ? 'lodging-vault-inline' : 'sub-panel vault-panel' },
    [
      el('div', { className: 'badge-row' }, [
        el('span', {
          className: 'section-kicker',
          text: `🔓 ${t(record.title, locale)}`,
        }),
        el('span', { className: 'meta-line tabular-nums', text: record.dateLabel }),
      ]),
      ...codeRows,
      ...detailParagraphs,
      linkButtons.length > 0 ? el('div', { className: 'card-actions' }, linkButtons) : null,
    ],
  );
}

export function renderInlineVaultSection(
  vaultItemIds: readonly string[] | undefined,
  locale: Locale,
  vaultCtx: VaultReadContext,
  options?: VaultRenderOptions,
): HTMLElement | null {
  if (!vaultItemIds || vaultItemIds.length === 0) {
    return null;
  }

  if (!vaultCtx.isUnlocked) {
    const unlockBtn = el('button', {
      className: 'btn btn-sage',
      text: t(UI_LABELS.unlockInlinePrompt, locale),
      attrs: { type: 'button' },
    });
    unlockBtn.addEventListener('click', () => {
      vaultCtx.onRequestUnlock(unlockBtn);
    });
    return unlockBtn;
  }

  const uniqueIds = Array.from(new Set(vaultItemIds));
  const records = uniqueIds
    .map((id) => vaultCtx.getRecord(id))
    .filter((rec): rec is VaultRecord => rec !== undefined);

  if (records.length === 0) {
    return null;
  }

  const container = el('div', {
    className: options?.flat ? 'lodging-vault-inline-list' : 'card-stack',
  });
  for (const rec of records) {
    container.appendChild(renderVaultRecordBlock(rec, locale, options));
  }
  return container;
}
