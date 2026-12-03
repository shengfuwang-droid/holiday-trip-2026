import type {
  ActionAlert,
  ActionAlertPriority,
  Locale,
  Place,
  TripDataset,
} from '../types/index.ts';
import { UI_LABELS, sortActionAlertsChronologically, t } from '../utils/index.ts';
import { type DialogTrapHandle, el, openDialogWithFocusTrap } from './dom.ts';
import {
  renderGoogleMapsButton,
  renderOperationalStatusBadge,
  renderPhoneButton,
  renderRegionBadge,
} from './place-badges.ts';
import { type VaultReadContext, renderInlineVaultSection } from './vault-panel.ts';

export interface AlertsDrawerProps {
  readonly dataset: TripDataset;
  readonly places: readonly Place[];
  readonly placesById: ReadonlyMap<string, Place>;
  readonly locale: Locale;
  readonly vaultCtx: VaultReadContext;
}

function renderPriorityBadge(priority: ActionAlertPriority, locale: Locale): HTMLElement {
  if (priority === 'critical') {
    return el('span', {
      className: 'badge badge-closed',
      text: `⚡ ${t(UI_LABELS.priorityCritical, locale)}`,
    });
  }
  if (priority === 'high') {
    return el('span', {
      className: 'badge badge-warning',
      text: t(UI_LABELS.priorityHigh, locale),
    });
  }
  return el('span', {
    className: 'badge',
    text: t(UI_LABELS.priorityMedium, locale),
  });
}

function renderActionAlertCard(
  alert: ActionAlert,
  dataset: TripDataset,
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const linkedPlaces = alert.placeIds
    .map((pid) => placesById.get(pid))
    .filter((p): p is Place => p !== undefined);

  const comment = alert.unresolvedCommentId
    ? dataset.unresolvedComments.find((c) => c.id === alert.unresolvedCommentId)
    : undefined;

  return el('article', { className: 'editorial-card', id: alert.id }, [
    el('div', { className: 'badge-row' }, [
      el('span', {
        className: 'badge badge-time tabular-nums',
        text: t(alert.deadlineLabel, locale),
      }),
      renderPriorityBadge(alert.priority, locale),
    ]),
    el('h4', { className: 'card-title', text: t(alert.title, locale) }),
    el('p', { className: 'body-copy', text: t(alert.summary, locale) }),
    comment
      ? el('div', { className: 'sub-panel' }, [
          el('p', {
            className: 'section-kicker tabular-nums',
            text: `💬 ${comment.id} · ${comment.authorName}`,
          }),
          el('p', {
            className: 'secondary-copy',
            text: `👥 ${t(comment.taggedMembersLabel, locale)}`,
          }),
          el('p', { className: 'secondary-copy', text: t(comment.summary, locale) }),
        ])
      : null,
    linkedPlaces.length > 0
      ? el(
          'div',
          { className: 'card-actions' },
          linkedPlaces.flatMap((p) => [
            renderGoogleMapsButton(
              p,
              locale,
              `📍 ${t(UI_LABELS.navigateShort, locale)}: ${t(p.name, locale)}`,
            ),
            p.phone ? renderPhoneButton(p.phone, locale) : null,
          ]),
        )
      : null,
    renderInlineVaultSection(alert.vaultItemIds, locale, vaultCtx),
  ]);
}

export interface AlertsDialogBundle {
  readonly dialog: HTMLDialogElement;
  readonly open: (trigger?: HTMLElement | null) => void;
}

export function createAlertsDrawerDialog(props: AlertsDrawerProps): AlertsDialogBundle {
  const { dataset, places, placesById, locale, vaultCtx } = props;

  let trapHandle: DialogTrapHandle | null = null;

  const closeBtn = el('button', {
    id: 'btn-close-alerts',
    className: 'btn',
    text: `✕ ${t(UI_LABELS.closeDialog, locale)}`,
    attrs: { type: 'button' },
  });
  closeBtn.addEventListener('click', () => {
    trapHandle?.close();
  });

  const sortedAlerts = sortActionAlertsChronologically(dataset.actionAlerts);
  const sortedCutoffs = [...dataset.chronologicalCutoffs].sort((a, b) =>
    a.sortDateIso.localeCompare(b.sortDateIso),
  );
  const restrictedVenues = places.filter((p) => p.operationalStatus !== 'open');

  const alertsSection = el('section', { className: 'card-stack' }, [
    el('h3', { className: 'section-heading', text: t(UI_LABELS.alertsOpenSection, locale) }),
    ...sortedAlerts.map((alert) =>
      renderActionAlertCard(alert, dataset, placesById, locale, vaultCtx),
    ),
  ]);

  const cutoffsSection = el('section', { className: 'card-stack' }, [
    el('h3', { className: 'section-heading', text: t(UI_LABELS.alertsCutoffsSection, locale) }),
    el('div', { className: 'editorial-card' }, [
      el(
        'div',
        { className: 'divider-list' },
        sortedCutoffs.map((cutoff) => {
          const place = cutoff.placeId ? placesById.get(cutoff.placeId) : undefined;
          return el('div', { className: 'divider-item', attrs: { 'data-cutoff-id': cutoff.id } }, [
            el('div', { className: 'badge-row' }, [
              el('span', {
                className: 'badge badge-time tabular-nums',
                text: t(cutoff.cutoffLabel, locale),
              }),
              place ? renderRegionBadge(place, locale) : null,
            ]),
            el('p', { className: 'body-copy', text: t(cutoff.summary, locale) }),
            place
              ? el('div', { className: 'card-actions' }, [
                  renderGoogleMapsButton(place, locale),
                ])
              : null,
          ]);
        }),
      ),
    ]),
  ]);

  const closuresSection = el('section', { className: 'card-stack' }, [
    el('h3', {
      className: 'section-heading',
      text: t(UI_LABELS.alertsClosuresSection, locale),
    }),
    el('div', { className: 'editorial-card' }, [
      el(
        'div',
        { className: 'divider-list' },
        restrictedVenues.map((venue) =>
          el(
            'div',
            { className: 'divider-item', attrs: { 'data-closure-place': venue.id } },
            [
              el('div', { className: 'badge-row' }, [
                renderRegionBadge(venue, locale),
                renderOperationalStatusBadge(venue, locale),
              ]),
              el('h4', { className: 'card-title', text: t(venue.name, locale) }),
              el('p', {
                className: 'secondary-copy tabular-nums',
                text: t(venue.statusSummary, locale),
              }),
              venue.operationalStatus !== 'permanently-closed'
                ? el('div', { className: 'card-actions' }, [renderGoogleMapsButton(venue, locale)])
                : null,
            ],
          ),
        ),
      ),
    ]),
  ]);

  const dialog = el(
    'dialog',
    {
      id: 'alerts-dialog',
      className: 'editorial-dialog',
      attrs: { 'aria-labelledby': 'alerts-dialog-title' },
    },
    [
      el('div', { className: 'dialog-header' }, [
        el('h2', {
          id: 'alerts-dialog-title',
          className: 'dialog-title',
          text: t(UI_LABELS.alertsDialogTitle, locale),
        }),
        closeBtn,
      ]),
      el('div', { className: 'dialog-body' }, [
        alertsSection,
        cutoffsSection,
        closuresSection,
      ]),
    ],
  );

  return {
    dialog,
    open(trigger?: HTMLElement | null): void {
      trapHandle = openDialogWithFocusTrap(dialog, trigger, '#btn-close-alerts');
    },
  };
}
