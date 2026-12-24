import type {
  GuideEntry,
  GuideSectionId,
  Locale,
  Place,
  TripDataset,
} from '../types/index.ts';
import { UI_LABELS, formatGuideTabSectionCode, t } from '../utils/index.ts';
import { el } from './dom.ts';
import type {
  GuideCategoryFilter,
  GuideRegionFilter,
  GuideTagFilter,
  GuidesSubView,
  KoreanSubFilter,
} from './index.ts';
import {
  renderGoogleMapsButton,
  renderOperationalStatusBadge,
  renderPhoneButton,
  renderPlaceTagBadges,
  renderRegionBadge,
} from './place-badges.ts';
import { type VaultReadContext, renderInlineVaultSection } from './vault-panel.ts';
import {
  type ZionTrailMapState,
  renderZionTrailMapSubPage,
} from './zion-trail-map.ts';

export interface GuideFilterState {
  search: string;
  regionFilter: GuideRegionFilter;
  categoryFilter: GuideCategoryFilter;
  sectionId: GuideSectionId | 'all';
  koreanSub: KoreanSubFilter;
  tagFilter: GuideTagFilter;
}

export interface GuidesTabProps {
  readonly dataset: TripDataset;
  readonly placesById: ReadonlyMap<string, Place>;
  readonly locale: Locale;
  readonly state: GuideFilterState;
  readonly subView: GuidesSubView;
  readonly zionMapState: ZionTrailMapState;
  readonly showZionMapBackButton: boolean;
  readonly vaultCtx: VaultReadContext;
  readonly onSelectSubView: (subView: GuidesSubView) => void;
  readonly onBackFromZionMap: () => void;
  readonly onStateChange: () => void;
}

function matchesGuideCategoryFilter(
  place: Place | undefined,
  categoryFilter: GuideCategoryFilter,
): boolean {
  if (categoryFilter === 'all') {
    return true;
  }
  if (!place) {
    return false;
  }
  return place.category === categoryFilter;
}

function matchesGuideTagFilter(
  entry: GuideEntry,
  place: Place | undefined,
  tagFilter: GuideTagFilter,
): boolean {
  if (tagFilter === 'all') {
    return true;
  }
  if (!place) {
    return false;
  }
  if (tagFilter === 'open-on-holiday') {
    return place.operationalStatus === 'open';
  }
  if (tagFilter === 'smoke-free') {
    return place.tags.includes('smoke-free') || Boolean(place.smokeFreeRouteNote);
  }
  if (tagFilter === 'closures-only') {
    return place.operationalStatus !== 'open' || Boolean(entry.dateSuitabilityNote);
  }
  return true;
}

function matchesGuideSearch(
  entry: GuideEntry,
  place: Place | undefined,
  query: string,
): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return true;
  }
  const haystack = [
    entry.categoryLabel.en,
    entry.categoryLabel['zh-TW'],
    entry.bestForLabel.en,
    entry.bestForLabel['zh-TW'],
    entry.highlights.en,
    entry.highlights['zh-TW'],
    entry.distanceOrHoursLabel.en,
    entry.distanceOrHoursLabel['zh-TW'],
    entry.dateSuitabilityNote?.en ?? '',
    entry.dateSuitabilityNote?.['zh-TW'] ?? '',
    place?.name.en ?? '',
    place?.name['zh-TW'] ?? '',
    place?.subArea.en ?? '',
    place?.subArea['zh-TW'] ?? '',
    place?.statusSummary.en ?? '',
    place?.statusSummary['zh-TW'] ?? '',
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalized);
}

function renderGuideEntryCard(
  entry: GuideEntry,
  dataset: TripDataset,
  placesById: ReadonlyMap<string, Place>,
  locale: Locale,
  vaultCtx: VaultReadContext,
): HTMLElement {
  const place = placesById.get(entry.placeId);
  const secondaryPlaces = (entry.secondaryPlaceIds ?? [])
    .map((pid) => placesById.get(pid))
    .filter((p): p is Place => p !== undefined);

  const unresolvedComment = entry.unresolvedCommentId
    ? dataset.unresolvedComments.find((c) => c.id === entry.unresolvedCommentId)
    : undefined;

  const topBadges: HTMLElement[] = [];
  if (place) {
    topBadges.push(renderRegionBadge(place, locale));
    const statusBadge = renderOperationalStatusBadge(place, locale);
    if (statusBadge) {
      topBadges.push(statusBadge);
    }
  }
  topBadges.push(el('span', { className: 'badge', text: t(entry.categoryLabel, locale) }));
  if (entry.priceTier) {
    topBadges.push(el('span', { className: 'badge tabular-nums', text: entry.priceTier }));
  }
  if (entry.ratingLabel) {
    topBadges.push(el('span', { className: 'badge tabular-nums', text: `★ ${entry.ratingLabel}` }));
  }

  const suitabilityBadges = place ? renderPlaceTagBadges(place, locale) : [];

  const actions: HTMLElement[] = [];
  if (place) {
    actions.push(renderGoogleMapsButton(place, locale));
    if (place.phone) {
      actions.push(renderPhoneButton(place.phone, locale));
    }
  }
  for (const sec of secondaryPlaces) {
    actions.push(
      renderGoogleMapsButton(
        sec,
        locale,
        `📍 ${t(UI_LABELS.navigateShort, locale)}: ${t(sec.name, locale)}`,
      ),
    );
  }

  return el(
    'article',
    {
      className: 'editorial-card',
      attrs: { 'data-guide-card': entry.id },
    },
    [
      el('div', { className: 'badge-row' }, topBadges),
      el('h4', {
        className: 'card-title',
        text: place ? t(place.name, locale) : entry.id,
      }),
      el('p', {
        className: 'meta-line tabular-nums',
        text: `${t(entry.bestForLabel, locale)} · ${t(entry.distanceOrHoursLabel, locale)}`,
      }),
      el('p', { className: 'body-copy', text: t(entry.highlights, locale) }),
      entry.dateSuitabilityNote
        ? el('p', {
            className: 'badge badge-warning tabular-nums',
            text: `📅 ${t(entry.dateSuitabilityNote, locale)}`,
          })
        : null,
      place && place.operationalStatus !== 'open'
        ? el('div', { className: 'callout-banner warning' }, [
            el('p', {
              className: 'body-copy tabular-nums',
              text: `⚠ ${t(place.statusSummary, locale)}`,
            }),
          ])
        : place
          ? el('p', {
              className: 'secondary-copy tabular-nums',
              text: t(place.statusSummary, locale),
            })
          : null,
      place?.smokeFreeRouteNote
        ? el('p', {
            className: 'secondary-copy',
            text: `🌿 ${t(UI_LABELS.smokeFreeRoute, locale)}: ${t(place.smokeFreeRouteNote, locale)}`,
          })
        : null,
      place
        ? el('p', {
            className: 'secondary-copy',
            text: `📍 ${t(UI_LABELS.locationLogisticsLabel, locale)}: ${t(place.locationAndLogisticsNote, locale)}`,
          })
        : null,
      unresolvedComment
        ? el('div', { className: 'callout-banner warning' }, [
            el('p', {
              className: 'callout-kicker',
              text: `💬 Google Doc · ${unresolvedComment.id}`,
            }),
            el('p', {
              className: 'body-copy',
              text: t(unresolvedComment.summary, locale),
            }),
            renderInlineVaultSection([unresolvedComment.vaultItemId], locale, vaultCtx, {
              flat: true,
            }),
          ])
        : null,
      suitabilityBadges.length > 0 ? el('div', { className: 'badge-row' }, suitabilityBadges) : null,
      actions.length > 0 ? el('div', { className: 'card-actions' }, actions) : null,
    ],
  );
}

export function renderGuidesTab(props: GuidesTabProps): HTMLElement {
  const {
    dataset,
    placesById,
    locale,
    state,
    subView,
    zionMapState,
    showZionMapBackButton,
    vaultCtx,
    onSelectSubView,
    onBackFromZionMap,
    onStateChange,
  } = props;

  const directorySwitchBtn = el('button', {
    id: 'guides-view-directory',
    className: 'btn view-switch-btn',
    text: t(UI_LABELS.guidesSubViewDirectory, locale),
    attrs: {
      type: 'button',
      'aria-pressed': String(subView === 'directory'),
    },
  });
  directorySwitchBtn.addEventListener('click', () => onSelectSubView('directory'));

  const zionMapSwitchBtn = el('button', {
    id: 'guides-view-zion-map',
    className: 'btn view-switch-btn',
    text: t(UI_LABELS.guidesSubViewZionMap, locale),
    attrs: {
      type: 'button',
      'aria-pressed': String(subView === 'zion-map'),
    },
  });
  zionMapSwitchBtn.addEventListener('click', () => onSelectSubView('zion-map'));

  const subViewSwitcher = el(
    'div',
    {
      className: 'guides-subview-switcher',
      attrs: {
        role: 'group',
        'aria-label': t(UI_LABELS.guidesSubViewAria, locale),
      },
    },
    [directorySwitchBtn, zionMapSwitchBtn],
  );

  if (subView === 'zion-map') {
    return el(
      'div',
      {
        className: 'view-stack',
        id: 'panel-guides',
        attrs: { 'data-guides-subview': 'zion-map' },
      },
      [
        subViewSwitcher,
        renderZionTrailMapSubPage({
          locale,
          state: zionMapState,
          showBackButton: showZionMapBackButton,
          onBack: onBackFromZionMap,
          onStateChange,
        }),
      ],
    );
  }

  const searchInput = el('input', {
    id: 'guides-search-input',
    className: 'text-input',
    attrs: {
      type: 'search',
      value: state.search,
      placeholder: t(UI_LABELS.guidesSearchPlaceholder, locale),
      'aria-label': t(UI_LABELS.guidesSearchPlaceholder, locale),
    },
  });
  searchInput.value = state.search;

  const clearBtn = el('button', {
    id: 'guides-search-clear',
    className: 'btn',
    text: t(UI_LABELS.clearSearch, locale),
    attrs: { type: 'button' },
  });
  clearBtn.addEventListener('click', () => {
    state.search = '';
    state.regionFilter = 'all';
    state.categoryFilter = 'all';
    state.sectionId = 'all';
    state.koreanSub = 'all';
    state.tagFilter = 'all';
    onStateChange();
  });

  // Region Filter Chips (using GuideSectionMeta.regionFilter)
  const regionSpecs: readonly { id: GuideRegionFilter; text: string }[] = [
    { id: 'all', text: t(UI_LABELS.guideRegionAll, locale) },
    { id: 'las-vegas', text: t(UI_LABELS.guideRegionLasVegas, locale) },
    { id: 'wynn', text: t(UI_LABELS.guideRegionWynn, locale) },
    { id: 'zion-utah', text: t(UI_LABELS.guideRegionZion, locale) },
    { id: 'sonoma-ca', text: t(UI_LABELS.guideRegionSonoma, locale) },
  ];

  const regionChips = regionSpecs.map((spec) => {
    const chip = el('button', {
      id: `guide-region-${spec.id}`,
      className: 'chip',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.regionFilter === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.regionFilter = spec.id;
      if (state.sectionId !== 'all') {
        const selectedSection = dataset.guideSections.find((s) => s.id === state.sectionId);
        if (spec.id !== 'all' && selectedSection && selectedSection.regionFilter !== spec.id) {
          state.sectionId = 'all';
          state.koreanSub = 'all';
        }
      }
      onStateChange();
    });
    return chip;
  });

  // Category Filter Chips
  const categorySpecs: readonly { id: GuideCategoryFilter; text: string }[] = [
    { id: 'all', text: t(UI_LABELS.guideCatAll, locale) },
    { id: 'dining', text: t(UI_LABELS.guideCatDining, locale) },
    { id: 'activity', text: t(UI_LABELS.guideCatActivity, locale) },
    { id: 'winery', text: t(UI_LABELS.guideCatWinery, locale) },
    { id: 'show', text: t(UI_LABELS.guideCatShow, locale) },
    { id: 'spa', text: t(UI_LABELS.guideCatSpa, locale) },
  ];

  const categoryChips = categorySpecs.map((spec) => {
    const chip = el('button', {
      id: `guide-cat-${spec.id}`,
      className: 'chip',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.categoryFilter === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.categoryFilter = spec.id;
      onStateChange();
    });
    return chip;
  });

  // Section Selector Chips
  const visibleSectionsForRail =
    state.regionFilter === 'all'
      ? dataset.guideSections
      : dataset.guideSections.filter((sec) => sec.regionFilter === state.regionFilter);

  const allSecChip = el('button', {
    id: 'guide-sec-all',
    className: 'chip',
    text: `${t(UI_LABELS.allGuideSections, locale)} (${dataset.guideEntries.length})`,
    attrs: {
      type: 'button',
      'aria-pressed': String(state.sectionId === 'all'),
    },
  });
  allSecChip.addEventListener('click', () => {
    state.sectionId = 'all';
    onStateChange();
  });

  const sectionChips = visibleSectionsForRail.map((sec) => {
    const count = dataset.guideEntries.filter((e) => e.sectionId === sec.id).length;
    const chip = el('button', {
      id: `guide-sec-${sec.id}`,
      className: 'chip tabular-nums',
      text: `${t(sec.title, locale)} (${count})`,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.sectionId === sec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.sectionId = sec.id;
      if (state.regionFilter !== 'all' && state.regionFilter !== sec.regionFilter) {
        state.regionFilter = 'all';
      }
      if (sec.id !== 'vegasKoreanDining') {
        state.koreanSub = 'all';
      }
      onStateChange();
    });
    return chip;
  });

  // Korean Deep-Dive Sub-Filter (Smoke-Free Soup vs Smokeless KBBQ)
  const koreanSubRail =
    state.sectionId === 'vegasKoreanDining'
      ? el('div', { className: 'wrap-rail' }, [
          (() => {
            const b = el('button', {
              id: 'korean-sub-all',
              className: 'chip',
              text: t(UI_LABELS.koreanAll, locale),
              attrs: { type: 'button', 'aria-pressed': String(state.koreanSub === 'all') },
            });
            b.addEventListener('click', () => {
              state.koreanSub = 'all';
              onStateChange();
            });
            return b;
          })(),
          (() => {
            const b = el('button', {
              id: 'korean-sub-smoke-free-soup',
              className: 'chip',
              text: t(UI_LABELS.koreanSoupHouse, locale),
              attrs: {
                type: 'button',
                'aria-pressed': String(state.koreanSub === 'smoke-free-soup'),
              },
            });
            b.addEventListener('click', () => {
              state.koreanSub = 'smoke-free-soup';
              onStateChange();
            });
            return b;
          })(),
          (() => {
            const b = el('button', {
              id: 'korean-sub-smokeless-kbbq',
              className: 'chip',
              text: t(UI_LABELS.koreanSmokelessBbq, locale),
              attrs: {
                type: 'button',
                'aria-pressed': String(state.koreanSub === 'smokeless-kbbq'),
              },
            });
            b.addEventListener('click', () => {
              state.koreanSub = 'smokeless-kbbq';
              onStateChange();
            });
            return b;
          })(),
        ])
      : null;

  // Quick Smoke-Free / Holiday Tag Filters
  const tagSpecs: readonly { id: GuideTagFilter; text: string }[] = [
    { id: 'all', text: t(UI_LABELS.tagFilterAll, locale) },
    { id: 'open-on-holiday', text: `✓ ${t(UI_LABELS.tagFilterOpenOnHoliday, locale)}` },
    { id: 'smoke-free', text: `🌿 ${t(UI_LABELS.smokeFreeRoute, locale)}` },
    { id: 'closures-only', text: `⚠ ${t(UI_LABELS.tagFilterClosures, locale)}` },
  ];

  const tagChips = tagSpecs.map((spec) => {
    const chip = el('button', {
      id: `guide-tag-${spec.id}`,
      className: 'chip',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.tagFilter === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.tagFilter = spec.id;
      onStateChange();
    });
    return chip;
  });

  const showZionBanner = state.regionFilter === 'all' || state.regionFilter === 'zion-utah';
  const zionFeaturedBanner = showZionBanner
    ? el('section', { className: 'callout-banner sage' }, [
        el('p', {
          className: 'callout-kicker',
          text: `🗺️ ${t(UI_LABELS.zionMapBannerKicker, locale)}`,
        }),
        el('h3', {
          className: 'card-title',
          text: t(UI_LABELS.zionMapBannerTitle, locale),
        }),
        el('p', {
          className: 'body-copy',
          text: t(UI_LABELS.zionMapBannerBody, locale),
        }),
        el('div', { className: 'card-actions' }, [
          (() => {
            const btn = el('button', {
              id: 'btn-guides-banner-zion-map',
              className: 'btn btn-primary',
              text: t(UI_LABELS.zionMapOpenFull, locale),
              attrs: { type: 'button' },
            });
            btn.addEventListener('click', () => onSelectSubView('zion-map'));
            return btn;
          })(),
        ]),
      ])
    : null;

  const resultsContainer = el('div', { className: 'view-stack', id: 'guides-results' });

  const renderResults = (): void => {
    const activeSections = dataset.guideSections.filter((sec) => {
      if (state.regionFilter !== 'all' && sec.regionFilter !== state.regionFilter) {
        return false;
      }
      if (state.sectionId !== 'all' && sec.id !== state.sectionId) {
        return false;
      }
      return true;
    });

    const sectionBlocks: HTMLElement[] = [];

    for (const sec of activeSections) {
      const matchingEntries = dataset.guideEntries.filter((entry) => {
        if (entry.sectionId !== sec.id) {
          return false;
        }
        if (
          sec.id === 'vegasKoreanDining' &&
          state.koreanSub !== 'all' &&
          entry.koreanSubcategory !== state.koreanSub
        ) {
          return false;
        }
        const place = placesById.get(entry.placeId);
        if (!matchesGuideCategoryFilter(place, state.categoryFilter)) {
          return false;
        }
        if (!matchesGuideTagFilter(entry, place, state.tagFilter)) {
          return false;
        }
        return matchesGuideSearch(entry, place, state.search);
      });

      if (matchingEntries.length === 0) {
        continue;
      }

      sectionBlocks.push(
        el('section', { className: 'card-stack' }, [
          el('div', { className: 'editorial-card sandstone' }, [
            el('p', {
              className: 'section-kicker',
              text: formatGuideTabSectionCode(sec.tabSectionCode, locale),
            }),
            el('h3', { className: 'section-heading', text: t(sec.title, locale) }),
            el('p', { className: 'secondary-copy', text: t(sec.intro, locale) }),
          ]),
          el(
            'div',
            { className: 'cards-grid two-col' },
            matchingEntries.map((entry) =>
              renderGuideEntryCard(entry, dataset, placesById, locale, vaultCtx),
            ),
          ),
        ]),
      );
    }

    if (sectionBlocks.length === 0) {
      resultsContainer.replaceChildren(
        el('div', { className: 'editorial-card sandstone' }, [
          el('p', { className: 'body-copy', text: t(UI_LABELS.noMatchingGuides, locale) }),
        ]),
      );
      return;
    }

    resultsContainer.replaceChildren(...sectionBlocks);
  };

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value;
    renderResults();
  });

  renderResults();

  return el(
    'div',
    {
      className: 'view-stack',
      id: 'panel-guides',
      attrs: { 'data-guides-subview': 'directory' },
    },
    [
      subViewSwitcher,
      zionFeaturedBanner,
      el('section', { className: 'editorial-card sandstone' }, [
        el('h2', { className: 'section-heading', text: t(UI_LABELS.guidesHeroTitle, locale) }),
        el('div', { className: 'search-bar' }, [searchInput, clearBtn]),
        el(
          'div',
          {
            className: 'wrap-rail',
            attrs: { role: 'group', 'aria-label': t(UI_LABELS.guideRegionFilterAria, locale) },
          },
          regionChips,
        ),
        el(
          'div',
          {
            className: 'wrap-rail',
            attrs: { role: 'group', 'aria-label': t(UI_LABELS.guideCategoryFilterAria, locale) },
          },
          categoryChips,
        ),
        el('div', { className: 'scroll-rail' }, [allSecChip, ...sectionChips]),
        koreanSubRail,
        el(
          'div',
          {
            className: 'wrap-rail',
            attrs: { role: 'group', 'aria-label': t(UI_LABELS.guideTagFilterAria, locale) },
          },
          tagChips,
        ),
      ]),
      resultsContainer,
    ],
  );
}
