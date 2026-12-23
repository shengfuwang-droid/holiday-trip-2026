import type { Locale, Place, PlaceRegion } from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { createCopyButton, el } from './dom.ts';
import {
  isWynnOrEncorePlace,
  renderGoogleMapsButton,
  renderOperationalStatusBadge,
  renderPhoneButton,
  renderPlaceTagBadges,
  renderRegionBadge,
} from './place-badges.ts';
import { type VaultReadContext, renderInlineVaultSection } from './vault-panel.ts';

export type DirectoryCategoryGroup =
  | 'all'
  | 'hotel'
  | 'dining'
  | 'activity'
  | 'winery'
  | 'transit'
  | 'show-tour'
  | 'spa-grocery';

export type DirectoryRegionFilter = 'all' | 'wynn' | PlaceRegion;

export interface PlaceDirectoryState {
  search: string;
  region: DirectoryRegionFilter;
  categoryGroup: DirectoryCategoryGroup;
}

export interface PlacesTabProps {
  readonly places: readonly Place[];
  readonly locale: Locale;
  readonly state: PlaceDirectoryState;
  readonly vaultCtx: VaultReadContext;
  readonly onStateChange: () => void;
}

function matchesPlaceRegion(place: Place, regionFilter: DirectoryRegionFilter): boolean {
  if (regionFilter === 'all') {
    return true;
  }
  if (regionFilter === 'wynn') {
    return place.region === 'las-vegas' && isWynnOrEncorePlace(place);
  }
  return place.region === regionFilter;
}

function matchesPlaceCategoryGroup(
  place: Place,
  categoryGroup: DirectoryCategoryGroup,
): boolean {
  if (categoryGroup === 'all') {
    return true;
  }
  if (categoryGroup === 'show-tour') {
    return place.category === 'show' || place.category === 'tour';
  }
  if (categoryGroup === 'spa-grocery') {
    return place.category === 'spa' || place.category === 'grocery';
  }
  return place.category === categoryGroup;
}

function matchesPlaceSearch(place: Place, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return true;
  }
  const haystack = [
    place.id,
    place.name.en,
    place.name['zh-TW'],
    place.subArea.en,
    place.subArea['zh-TW'],
    place.address,
    place.plusCode ?? '',
    place.statusSummary.en,
    place.statusSummary['zh-TW'],
    place.locationAndLogisticsNote.en,
    place.locationAndLogisticsNote['zh-TW'],
    place.smokeFreeRouteNote?.en ?? '',
    place.smokeFreeRouteNote?.['zh-TW'] ?? '',
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalized);
}

function renderPlaceDirectoryCard(
  place: Place,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const statusBadge = renderOperationalStatusBadge(place, locale);
  const tagBadges = renderPlaceTagBadges(place, locale);

  const actions: HTMLElement[] = [renderGoogleMapsButton(place, locale)];
  if (place.plusCode) {
    actions.push(
      createCopyButton(
        place.plusCode,
        `📋 ${t(UI_LABELS.copyPlusCode, locale)}: ${place.plusCode}`,
        t(UI_LABELS.copiedText, locale),
      ),
    );
  }
  if (place.phone) {
    actions.push(renderPhoneButton(place.phone, locale));
  }
  if (place.websiteUrl) {
    actions.push(
      el('a', {
        className: 'btn',
        text: `↗ ${t(UI_LABELS.officialWebsite, locale)}`,
        attrs: {
          href: place.websiteUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
    );
  }

  return el(
    'article',
    {
      className: 'editorial-card',
      attrs: { 'data-place-card': place.id },
    },
    [
      el('div', { className: 'badge-row' }, [
        renderRegionBadge(place, locale),
        el('span', { className: 'badge', text: t(place.subArea, locale) }),
        statusBadge,
      ]),
      el('h3', { className: 'card-title', text: t(place.name, locale) }),
      el('p', { className: 'meta-line', text: place.address }),
      place.appleMapsHazardWarning
        ? el('div', { className: 'callout-banner hazard' }, [
            el('strong', {
              className: 'body-copy tabular-nums',
              text: `⚠ ${t(place.appleMapsHazardWarning, locale)}`,
            }),
          ])
        : null,
      el('p', {
        className: 'body-copy tabular-nums',
        text: t(place.statusSummary, locale),
      }),
      place.smokeFreeRouteNote
        ? el('p', {
            className: 'secondary-copy',
            text: `🌿 ${t(UI_LABELS.smokeFreeRoute, locale)}: ${t(place.smokeFreeRouteNote, locale)}`,
          })
        : null,
      el('p', {
        className: 'secondary-copy',
        text: `📍 ${t(UI_LABELS.locationLogisticsLabel, locale)}: ${t(place.locationAndLogisticsNote, locale)}`,
      }),
      place.petPolicyNote
        ? el('p', {
            className: 'secondary-copy',
            text: `🐾 ${t(UI_LABELS.petNoteLabel, locale)}: ${t(place.petPolicyNote, locale)}`,
          })
        : null,
      tagBadges.length > 0 ? el('div', { className: 'badge-row' }, tagBadges) : null,
      el('div', { className: 'card-actions' }, actions),
      vaultCtx.isUnlocked && place.vaultRefIds && place.vaultRefIds.length > 0
        ? renderInlineVaultSection(place.vaultRefIds, locale, vaultCtx)
        : null,
    ],
  );
}

export function renderPlacesTab(props: PlacesTabProps): HTMLElement {
  const { places, locale, state, vaultCtx, onStateChange } = props;

  const searchInput = el('input', {
    id: 'places-search-input',
    className: 'text-input',
    attrs: {
      type: 'search',
      value: state.search,
      placeholder: t(UI_LABELS.placesSearchPlaceholder, locale),
      'aria-label': t(UI_LABELS.placesSearchPlaceholder, locale),
    },
  });
  searchInput.value = state.search;

  const resetBtn = el('button', {
    id: 'places-reset-btn',
    className: 'btn',
    text: t(UI_LABELS.resetFilters, locale),
    attrs: { type: 'button' },
  });
  resetBtn.addEventListener('click', () => {
    state.search = '';
    state.region = 'all';
    state.categoryGroup = 'all';
    onStateChange();
  });

  const regionSpecs: readonly { id: DirectoryRegionFilter; text: string }[] = [
    { id: 'all', text: t(UI_LABELS.allRegions, locale) },
    { id: 'wynn', text: t(UI_LABELS.regionVegasWynn, locale) },
    { id: 'las-vegas', text: t(UI_LABELS.regionVegas, locale) },
    { id: 'zion-utah', text: t(UI_LABELS.regionZion, locale) },
    { id: 'page-az', text: t(UI_LABELS.regionPage, locale) },
    { id: 'sonoma-ca', text: t(UI_LABELS.regionSonoma, locale) },
    { id: 'airports', text: t(UI_LABELS.regionBayAirports, locale) },
  ];

  const regionChips = regionSpecs.map((spec) => {
    const chip = el('button', {
      id: `place-region-${spec.id}`,
      className: 'chip',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.region === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.region = spec.id;
      onStateChange();
    });
    return chip;
  });

  const categorySpecs: readonly { id: DirectoryCategoryGroup; text: string }[] = [
    { id: 'all', text: t(UI_LABELS.allCategories, locale) },
    { id: 'hotel', text: t(UI_LABELS.catHotel, locale) },
    { id: 'dining', text: t(UI_LABELS.catDining, locale) },
    { id: 'activity', text: t(UI_LABELS.catActivity, locale) },
    { id: 'winery', text: t(UI_LABELS.catWinery, locale) },
    { id: 'transit', text: t(UI_LABELS.catTransit, locale) },
    { id: 'show-tour', text: t(UI_LABELS.catShowTour, locale) },
    { id: 'spa-grocery', text: t(UI_LABELS.catSpaGrocery, locale) },
  ];

  const categoryChips = categorySpecs.map((spec) => {
    const chip = el('button', {
      id: `place-cat-${spec.id}`,
      className: 'chip',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.categoryGroup === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.categoryGroup = spec.id;
      onStateChange();
    });
    return chip;
  });

  const countParagraph = el('p', { className: 'secondary-copy tabular-nums' });
  const resultsGrid = el('div', { className: 'cards-grid two-col', id: 'places-results-grid' });

  const renderMatchingPlaces = (): void => {
    const matching = places.filter(
      (place) =>
        matchesPlaceRegion(place, state.region) &&
        matchesPlaceCategoryGroup(place, state.categoryGroup) &&
        matchesPlaceSearch(place, state.search),
    );

    countParagraph.textContent = `${matching.length} / ${places.length} ${t(UI_LABELS.placesCountSummary, locale)}`;

    if (matching.length === 0) {
      resultsGrid.className = 'card-stack';
      resultsGrid.replaceChildren(
        el('div', { className: 'editorial-card sandstone' }, [
          el('p', { className: 'body-copy', text: t(UI_LABELS.noMatchingPlaces, locale) }),
        ]),
      );
      return;
    }

    resultsGrid.className = 'cards-grid two-col';
    resultsGrid.replaceChildren(
      ...matching.map((place) => renderPlaceDirectoryCard(place, locale, vaultCtx)),
    );
  };

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value;
    renderMatchingPlaces();
  });

  renderMatchingPlaces();

  return el('div', { className: 'view-stack', id: 'panel-places' }, [
    el('section', { className: 'editorial-card sandstone' }, [
      el('h2', { className: 'section-heading', text: t(UI_LABELS.placesHeroTitle, locale) }),
      countParagraph,
      el('div', { className: 'search-bar' }, [searchInput, resetBtn]),
      el('div', { className: 'scroll-rail' }, regionChips),
      el('div', { className: 'wrap-rail' }, categoryChips),
    ]),
    resultsGrid,
  ]);
}
