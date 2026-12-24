import type {
  CarFreeShuttlePlan,
  Locale,
  Place,
  SmokeFreeRouteGuide,
} from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { createCopyButton, el } from './dom.ts';
import { renderGoogleMapsButton } from './place-badges.ts';

export function renderAntelopeHazardBanner(
  antelopePlace: Place,
  locale: Locale,
): HTMLElement {
  const plusCode = antelopePlace.plusCode ?? 'RM9R+XH Page, Arizona';
  const copyBtn = createCopyButton(
    plusCode,
    `📋 ${t(UI_LABELS.copyPlusCode, locale)}: ${plusCode}`,
    t(UI_LABELS.copiedText, locale),
  );

  return el(
    'section',
    {
      className: 'callout-banner hazard',
      attrs: { 'aria-label': t(UI_LABELS.antelopeHazardKicker, locale) },
    },
    [
      el('p', {
        className: 'callout-kicker',
        text: `⚠ ${t(UI_LABELS.antelopeHazardKicker, locale)}`,
      }),
      el('h3', {
        className: 'card-title',
        text: `${t(antelopePlace.name, locale)} · ${plusCode}`,
      }),
      el('p', {
        className: 'body-copy tabular-nums',
        text: antelopePlace.appleMapsHazardWarning
          ? t(antelopePlace.appleMapsHazardWarning, locale)
          : t(UI_LABELS.antelopeHazardBody, locale),
      }),
      el('div', { className: 'card-actions' }, [
        renderGoogleMapsButton(antelopePlace, locale),
        copyBtn,
      ]),
    ],
  );
}

export function renderZionShuttleCard(
  shuttlePlan: CarFreeShuttlePlan,
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  defaultOpen = true,
  onOpenZionMap?: () => void,
): HTMLElement {
  const rulesList = el(
    'ul',
    { className: 'body-copy' },
    shuttlePlan.rules.map((rule) => el('li', { text: t(rule, locale) })),
  );

  const stepNodes = shuttlePlan.steps.map((step) => {
    const stepPlaces = step.placeIds
      .map((pid) => placesById.get(pid))
      .filter((p): p is Place => p !== undefined);

    return el('div', { className: 'divider-item' }, [
      el('div', { className: 'badge-row' }, [
        el('span', {
          className: 'badge badge-time tabular-nums',
          text: `#${step.stepNumber} · ${t(step.timeWindow, locale)}`,
        }),
      ]),
      el('h4', { className: 'card-title', text: t(step.title, locale) }),
      el('p', { className: 'body-copy', text: t(step.description, locale) }),
      stepPlaces.length > 0
        ? el(
            'div',
            { className: 'card-actions' },
            stepPlaces.map((p) =>
              renderGoogleMapsButton(
                p,
                locale,
                `📍 ${t(UI_LABELS.navigateShort, locale)}: ${t(p.name, locale)}`,
              ),
            ),
          )
        : null,
    ]);
  });

  const detailsBody = el('div', { className: 'details-content' }, [
    el('p', { className: 'section-kicker', text: t(UI_LABELS.shuttleRulesTitle, locale) }),
    rulesList,
    el('div', { className: 'divider-list' }, stepNodes),
  ]);

  const detailsEl = el(
    'details',
    {
      className: 'editorial-details',
      attrs: defaultOpen ? { open: '' } : undefined,
    },
    [
      el('summary', {
        text: `${t(UI_LABELS.shuttle, locale)} · ${t(UI_LABELS.shuttleStepsSummary, locale)}`,
      }),
      detailsBody,
    ],
  );

  const zionMapLauncherRow = onOpenZionMap
    ? el('div', { className: 'card-actions' }, [
        (() => {
          const btn = el('button', {
            id: 'btn-shuttle-zion-map',
            className: 'btn btn-primary',
            text: t(UI_LABELS.zionMapOpenFull, locale),
            attrs: { type: 'button' },
          });
          btn.addEventListener('click', onOpenZionMap);
          return btn;
        })(),
      ])
    : null;

  return el('section', { className: 'callout-banner warning' }, [
    el('p', {
      className: 'callout-kicker',
      text: `🚌 ${t(UI_LABELS.shuttleCardKicker, locale)}`,
    }),
    el('h3', { className: 'card-title', text: t(shuttlePlan.title, locale) }),
    el('p', { className: 'body-copy', text: t(shuttlePlan.overview, locale) }),
    el('div', { className: 'sub-panel' }, [
      el('strong', {
        className: 'body-copy tabular-nums',
        text: `⏰ ${t(shuttlePlan.criticalLastBusWarning, locale)}`,
      }),
    ]),
    zionMapLauncherRow,
    detailsEl,
  ]);
}

export function renderSmokeFreeRouteCard(
  routeGuide: SmokeFreeRouteGuide,
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  defaultOpen = false,
): HTMLElement {
  const tramButtons = routeGuide.tramStationPlaceIds
    .map((pid) => placesById.get(pid))
    .filter((p): p is Place => p !== undefined)
    .map((p) =>
      renderGoogleMapsButton(
        p,
        locale,
        `📍 ${t(UI_LABELS.navigateShort, locale)}: ${t(p.name, locale)}`,
      ),
    );

  const routeBlocks = routeGuide.routes.map((route) =>
    el('div', { className: 'divider-item' }, [
      el('h4', { className: 'card-title', text: t(route.title, locale) }),
      el('p', { className: 'secondary-copy', text: t(route.summary, locale) }),
      el(
        'ol',
        { className: 'body-copy' },
        route.steps.map((step) =>
          el('li', {
            // Strip leading "1. " because <ol> numbers items cleanly, or keep as unordered
            text: t(step, locale).replace(/^\d+\.\s*/, ''),
          }),
        ),
      ),
    ]),
  );

  const tipBlocks = routeGuide.arrivalTips.map((tip) =>
    el('div', { className: 'divider-item' }, [
      el('strong', { text: t(tip.topic, locale) }),
      el('p', { className: 'secondary-copy', text: t(tip.guidance, locale) }),
    ]),
  );

  const detailsEl = el(
    'details',
    {
      className: 'editorial-details',
      attrs: defaultOpen ? { open: '' } : undefined,
    },
    [
      el('summary', { text: t(UI_LABELS.smokeFreeExpandSummary, locale) }),
      el('div', { className: 'details-content' }, [
        el('p', { className: 'secondary-copy', text: t(routeGuide.originAdvantage, locale) }),
        el('div', { className: 'divider-list' }, [...routeBlocks, ...tipBlocks]),
        tramButtons.length > 0 ? el('div', { className: 'card-actions' }, tramButtons) : null,
      ]),
    ],
  );

  const routeMapFigure = routeGuide.routeMapImage
    ? el('figure', { className: 'route-map-figure' }, [
        el('img', {
          className: 'route-map-img',
          attrs: {
            src: routeGuide.routeMapImage.src,
            alt: t(routeGuide.routeMapImage.alt, locale),
            width: String(routeGuide.routeMapImage.width),
            height: String(routeGuide.routeMapImage.height),
            loading: 'lazy',
            decoding: 'async',
          },
        }),
        el('figcaption', {
          className: 'route-map-caption',
          text: t(routeGuide.routeMapImage.caption, locale),
        }),
      ])
    : null;

  return el('section', { className: 'callout-banner sage' }, [
    el('p', {
      className: 'callout-kicker',
      text: `🌿 ${t(UI_LABELS.smokeFreeCardKicker, locale)}`,
    }),
    el('h3', { className: 'card-title', text: t(routeGuide.title, locale) }),
    el('p', { className: 'body-copy', text: t(UI_LABELS.smokeFreeCriticalRule, locale) }),
    el('p', { className: 'secondary-copy', text: t(routeGuide.cosmopolitanMomofukuNote, locale) }),
    routeGuide.artsDistrict1228Note
      ? el('p', { className: 'secondary-copy', text: t(routeGuide.artsDistrict1228Note, locale) })
      : null,
    routeMapFigure,
    detailsEl,
  ]);
}
