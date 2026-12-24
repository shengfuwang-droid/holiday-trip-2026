import {
  ZION_STOP_FACILITY_LABELS,
  ZION_TRAIL_MAP_DATA,
  type ZionMapRegionId,
  type ZionMapZoneId,
  type ZionMapZoneMeta,
  type ZionShuttleStopRecord,
  type ZionTrailDifficulty,
  type ZionTrailMapDataset,
  type ZionTrailRecord,
} from '../data/index.ts';
import type { Locale } from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { el, normalizePhoneHref } from './dom.ts';

export type ZionQuickFilterId = 'all' | 'brochure' | 'trip' | 'open' | 'pets' | 'alerts';

export interface ZionTrailMapState {
  activeZone: ZionMapZoneId;
  zoomIndex: number;
  panCenterX: number | null;
  panCenterY: number | null;
  showShuttle: boolean;
  showSpringdale: boolean;
  showClosed: boolean;
  showScale: boolean;
  selectedKind: 'trail' | 'stop';
  selectedTrailId: string;
  selectedStopId: string;
  search: string;
  regionFilter: ZionMapRegionId | 'all';
  difficultyFilter: ZionTrailDifficulty | 'all';
  quickFilter: ZionQuickFilterId;
}

export function createInitialZionTrailMapState(initialTrailId = 'parus-trail'): ZionTrailMapState {
  const matched = ZION_TRAIL_MAP_DATA.trails.find((tr) => tr.id === initialTrailId);
  return {
    activeZone: matched ? matched.defaultZone : 'canyon',
    zoomIndex: 0,
    panCenterX: null,
    panCenterY: null,
    showShuttle: true,
    showSpringdale: true,
    showClosed: true,
    showScale: true,
    selectedKind: 'trail',
    selectedTrailId: matched ? matched.id : 'parus-trail',
    selectedStopId: 'canyon-1',
    search: '',
    regionFilter: 'all',
    difficultyFilter: 'all',
    quickFilter: 'all',
  };
}

export interface ZionTrailMapSubPageProps {
  readonly locale: Locale;
  readonly state: ZionTrailMapState;
  readonly data?: ZionTrailMapDataset;
  readonly showBackButton?: boolean;
  readonly onBack?: () => void;
  readonly onStateChange: () => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const ZOOM_STEPS: readonly number[] = [1, 1.4, 1.9, 2.5];

type SvgChildSpec = SVGElement | string | null | undefined | false;

function svgEl(
  tag: string,
  attrs?: Readonly<Record<string, string | number | undefined>>,
  children?: readonly SvgChildSpec[],
): SVGElement {
  const node = document.createElementNS(SVG_NS, tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined) {
        node.setAttribute(k, String(v));
      }
    }
  }
  if (children) {
    for (const child of children) {
      if (!child) {
        continue;
      }
      if (typeof child === 'string') {
        node.appendChild(document.createTextNode(child));
      } else {
        node.appendChild(child);
      }
    }
  }
  return node;
}

function prefersReducedMotion(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

function clamp(value: number, min: number, max: number): number {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}

function computeViewBox(
  zoneMeta: ZionMapZoneMeta,
  zoomIndex: number,
  panCenterX: number | null,
  panCenterY: number | null,
): {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly cx: number;
  readonly cy: number;
} {
  const zoom = ZOOM_STEPS[zoomIndex] ?? 1;
  const w = zoneMeta.viewBoxWidth / zoom;
  const h = zoneMeta.viewBoxHeight / zoom;
  const rawCx = panCenterX ?? zoneMeta.viewBoxWidth / 2;
  const rawCy = panCenterY ?? zoneMeta.viewBoxHeight / 2;
  const cx = clamp(rawCx, w / 2, zoneMeta.viewBoxWidth - w / 2);
  const cy = clamp(rawCy, h / 2, zoneMeta.viewBoxHeight - h / 2);
  return {
    x: cx - w / 2,
    y: cy - h / 2,
    w,
    h,
    cx,
    cy,
  };
}

function parseFirstLastPoint(pointsStr: string): {
  readonly start: { readonly x: number; readonly y: number };
  readonly end: { readonly x: number; readonly y: number };
} {
  const pairs = pointsStr
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [xs, ys] = pair.split(',');
      return { x: Number(xs ?? 0), y: Number(ys ?? 0) };
    });
  const first = pairs[0] ?? { x: 0, y: 0 };
  const last = pairs[pairs.length - 1] ?? first;
  return { start: first, end: last };
}

function renderExternalMapsLink(
  href: string,
  labelText: string,
  ariaLabel?: string,
  extraClass = '',
): HTMLAnchorElement {
  const cls = extraClass ? `btn btn-maps ${extraClass}` : 'btn btn-maps';
  return el('a', {
    className: cls,
    text: labelText,
    attrs: {
      href,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': ariaLabel ?? labelText,
    },
  });
}

function renderDifficultyBadge(trail: ZionTrailRecord, locale: Locale): HTMLElement {
  const baseLabel =
    trail.difficulty === 'easy'
      ? t(UI_LABELS.zionDifficultyEasy, locale)
      : trail.difficulty === 'moderate'
        ? t(UI_LABELS.zionDifficultyModerate, locale)
        : t(UI_LABELS.zionDifficultyStrenuous, locale);
  const label = trail.difficultyNote
    ? `${baseLabel} (${t(trail.difficultyNote, locale)})`
    : baseLabel;
  const cls =
    trail.difficulty === 'easy'
      ? 'badge badge-sage'
      : trail.difficulty === 'moderate'
        ? 'badge badge-amber'
        : 'badge badge-region-zion';
  return el('span', { className: cls, text: label });
}

function renderTrailStatusBadge(trail: ZionTrailRecord, locale: Locale): HTMLElement {
  if (trail.status === 'open') {
    return el('span', {
      className: 'badge badge-sage',
      text: t(UI_LABELS.zionStatusOpen, locale),
    });
  }
  if (trail.status === 'closed') {
    return el('span', {
      className: 'badge badge-closed',
      text: t(UI_LABELS.zionStatusClosed, locale),
    });
  }
  return el('span', {
    className: 'badge badge-warning',
    text: t(UI_LABELS.zionStatusCaution, locale),
  });
}

function renderCompassAndScaleSvg(x: number, y: number, scaleLabel: string): SVGElement {
  return svgEl('g', { class: 'zion-svg-compass', 'aria-hidden': 'true' }, [
    svgEl('rect', {
      x: x - 12,
      y: y - 22,
      width: 178,
      height: 62,
      rx: 10,
      fill: '#faf7f2',
      'fill-opacity': '0.92',
      stroke: '#cbb799',
      'stroke-width': '1.2',
    }),
    svgEl('circle', {
      cx: x + 16,
      cy: y + 9,
      r: 16,
      fill: '#f3ede2',
      stroke: '#484139',
      'stroke-width': '1.5',
    }),
    svgEl('polygon', {
      points: `${x + 16},${y - 4} ${x + 11},${y + 15} ${x + 16},${y + 11} ${x + 21},${y + 15}`,
      fill: '#9d4120',
    }),
    svgEl(
      'text',
      {
        x: x + 16,
        y: y - 8,
        'text-anchor': 'middle',
        class: 'zion-svg-caption-strong',
      },
      ['N'],
    ),
    svgEl('line', {
      x1: x + 46,
      y1: y + 14,
      x2: x + 146,
      y2: y + 14,
      stroke: '#1f1d1a',
      'stroke-width': '2.4',
    }),
    svgEl('line', {
      x1: x + 46,
      y1: y + 8,
      x2: x + 46,
      y2: y + 20,
      stroke: '#1f1d1a',
      'stroke-width': '2.2',
    }),
    svgEl('line', {
      x1: x + 96,
      y1: y + 10,
      x2: x + 96,
      y2: y + 18,
      stroke: '#1f1d1a',
      'stroke-width': '1.8',
    }),
    svgEl('line', {
      x1: x + 146,
      y1: y + 8,
      x2: x + 146,
      y2: y + 20,
      stroke: '#1f1d1a',
      'stroke-width': '2.2',
    }),
    svgEl(
      'text',
      {
        x: x + 96,
        y: y + 2,
        'text-anchor': 'middle',
        class: 'zion-svg-caption',
      },
      [scaleLabel],
    ),
    svgEl(
      'text',
      {
        x: x + 96,
        y: y + 31,
        'text-anchor': 'middle',
        class: 'zion-svg-micro',
      },
      ['NPS Field Reference'],
    ),
  ]);
}

function renderSvgLabelPill(options: {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly align: 'start' | 'middle' | 'end';
  readonly active?: boolean;
  readonly closed?: boolean;
  readonly tone?: 'trail' | 'canyon-stop' | 'springdale-stop' | 'hotel';
}): SVGElement {
  const { x, y, text, align, active = false, closed = false, tone = 'trail' } = options;
  const approxCharWidth = 7.7;
  const padX = 10;
  const boxW = Math.max(48, Math.round(text.length * approxCharWidth + padX * 2));
  const boxH = 22;
  let rectX = x - padX;
  if (align === 'middle') {
    rectX = x - boxW / 2;
  } else if (align === 'end') {
    rectX = x - boxW + padX;
  }

  let fill = '#faf7f2';
  let stroke = '#bcae99';
  let textFill = '#1f1d1a';
  if (active) {
    fill = '#1f1d1a';
    stroke = '#1f1d1a';
    textFill = '#faf7f2';
  } else if (tone === 'canyon-stop') {
    fill = '#e4efe9';
    stroke = '#2f5b48';
    textFill = '#1b3f30';
  } else if (tone === 'springdale-stop') {
    fill = '#f8ebe0';
    stroke = '#b85423';
    textFill = '#6b2c0e';
  } else if (tone === 'hotel') {
    fill = '#f7ead5';
    stroke = '#9d4120';
    textFill = '#6e2810';
  } else if (closed) {
    fill = '#f4ece8';
    stroke = '#942224';
    textFill = '#7f1b1d';
  }

  return svgEl('g', { class: 'zion-svg-pill' }, [
    svgEl('rect', {
      x: rectX,
      y: y - 15,
      width: boxW,
      height: boxH,
      rx: 6,
      fill,
      'fill-opacity': active ? '1' : '0.93',
      stroke,
      'stroke-width': active ? '2' : '1.2',
    }),
    svgEl(
      'text',
      {
        x,
        y,
        'text-anchor': align,
        fill: textFill,
        class: 'zion-svg-pill-text',
      },
      [text],
    ),
  ]);
}

function buildInteractiveTrailNodes(options: {
  readonly zoneId: ZionMapZoneId;
  readonly trails: readonly ZionTrailRecord[];
  readonly state: ZionTrailMapState;
  readonly locale: Locale;
  readonly onSelectTrail: (trailId: string) => void;
}): readonly SVGElement[] {
  const { zoneId, trails, state, locale, onSelectTrail } = options;
  const visibleTrails = trails.filter((tr) => {
    if (!tr.svgPaths[zoneId]) {
      return false;
    }
    if (
      tr.status === 'closed' &&
      !state.showClosed &&
      !(state.selectedKind === 'trail' && state.selectedTrailId === tr.id)
    ) {
      return false;
    }
    return true;
  });

  // Render selected trail LAST so its halo and pill sit cleanly on top
  const ordered = [...visibleTrails].sort((a, b) => {
    const aSel = state.selectedKind === 'trail' && state.selectedTrailId === a.id ? 1 : 0;
    const bSel = state.selectedKind === 'trail' && state.selectedTrailId === b.id ? 1 : 0;
    return aSel - bSel;
  });

  return ordered.map((tr) => {
    const geom = tr.svgPaths[zoneId]!;
    const isSelected = state.selectedKind === 'trail' && state.selectedTrailId === tr.id;
    const { start, end } = parseFirstLastPoint(geom.points);

    let strokeColor = '#2f5b48'; // Easy: deep canyon sage
    if (tr.status === 'closed') {
      strokeColor = '#8d6262'; // Closed: muted stone crimson
    } else if (tr.difficulty === 'moderate') {
      strokeColor = '#a86214'; // Moderate: warm canyon ochre
    } else if (tr.difficulty === 'strenuous') {
      strokeColor = '#9d351e'; // Strenuous: deep terracotta rust
    }

    const ariaLabel = `${t(tr.name, locale)} · ${t(tr.roundTripDistance, locale)} · ${t(tr.statusBadge, locale)}`;
    const group = svgEl(
      'g',
      {
        class: 'zion-svg-trail',
        'data-trail-id': tr.id,
        'data-difficulty': tr.difficulty,
        'data-status': tr.status,
        'data-selected': String(isSelected),
        tabindex: '0',
        role: 'button',
        'aria-pressed': String(isSelected),
        'aria-label': ariaLabel,
      },
      [
        // Generous invisible touch hit-target stroke (26 SVG units wide)
        svgEl('polyline', {
          points: geom.points,
          fill: 'none',
          stroke: 'transparent',
          'stroke-width': '26',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
        isSelected
          ? svgEl('polyline', {
              points: geom.points,
              fill: 'none',
              stroke: '#faf7f2',
              'stroke-width': '11',
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
            })
          : null,
        isSelected
          ? svgEl('polyline', {
              points: geom.points,
              fill: 'none',
              stroke: '#1f1d1a',
              'stroke-width': '8',
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
              'stroke-opacity': '0.3',
            })
          : null,
        svgEl('polyline', {
          points: geom.points,
          fill: 'none',
          stroke: strokeColor,
          'stroke-width': isSelected ? '5.2' : '3.6',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-dasharray': tr.status === 'closed' ? '6 5' : undefined,
        }),
        svgEl('circle', {
          cx: start.x,
          cy: start.y,
          r: isSelected ? 5.5 : 4,
          fill: '#faf7f2',
          stroke: strokeColor,
          'stroke-width': '2.2',
        }),
        svgEl('circle', {
          cx: end.x,
          cy: end.y,
          r: isSelected ? 6.5 : 4.8,
          fill: strokeColor,
          stroke: '#faf7f2',
          'stroke-width': '1.8',
        }),
        renderSvgLabelPill({
          x: geom.labelX,
          y: geom.labelY,
          text: geom.shortMapLabel,
          align: geom.labelAlign ?? 'start',
          active: isSelected,
          closed: tr.status === 'closed',
          tone: 'trail',
        }),
      ],
    );

    group.addEventListener('click', () => onSelectTrail(tr.id));
    group.addEventListener('keydown', (ev: Event) => {
      if (ev instanceof KeyboardEvent && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        onSelectTrail(tr.id);
      }
    });

    return group;
  });
}

function buildInteractiveStopNodes(options: {
  readonly zoneId: ZionMapZoneId;
  readonly stops: readonly ZionShuttleStopRecord[];
  readonly state: ZionTrailMapState;
  readonly locale: Locale;
  readonly onSelectStop: (stopId: string) => void;
}): readonly SVGElement[] {
  const { zoneId, stops, state, locale, onSelectStop } = options;

  return stops
    .filter((st) => st.mapCoords[zoneId] !== undefined)
    .map((st) => {
      const pt = st.mapCoords[zoneId]!;
      const isSelected = state.selectedKind === 'stop' && state.selectedStopId === st.id;
      const side = pt.labelSide ?? 'right';

      let badgeFill = '#2f5b48';
      let pillTone: 'canyon-stop' | 'springdale-stop' | 'hotel' = 'canyon-stop';
      if (st.line === 'springdale') {
        badgeFill = '#b85423';
        pillTone = 'springdale-stop';
      } else if (st.line === 'lodging') {
        badgeFill = '#9d4120';
        pillTone = 'hotel';
      }

      const shortStopName =
        st.id === 'family-hotels'
          ? '★ Red Cliffs Lodge (Stay 3)'
          : st.id === 'canyon-2'
            ? 'Museum ↓'
            : st.line === 'canyon'
              ? `${st.name.en.replace(/\s*\(Stop \d+\)/, '')}${st.downCanyonOnly ? ' ↓' : ''}`
              : st.name.en
                  .replace(/^Springdale Stop \d+ · /, `${st.stopCode} `)
                  .split(' / ')[0]!;

      const labelOffset = side === 'left' ? -18 : 18;
      const align = side === 'left' ? 'end' : 'start';

      const group = svgEl(
        'g',
        {
          class: 'zion-svg-stop',
          'data-stop-id': st.id,
          'data-line': st.line,
          'data-selected': String(isSelected),
          tabindex: '0',
          role: 'button',
          'aria-pressed': String(isSelected),
          'aria-label': `${t(st.name, locale)} · ${t(st.distanceFromVisitorCenter, locale)}`,
        },
        [
          svgEl('circle', {
            cx: pt.x,
            cy: pt.y,
            r: 22,
            fill: 'transparent',
          }),
          isSelected
            ? svgEl('circle', {
                cx: pt.x,
                cy: pt.y,
                r: 16.5,
                fill: 'none',
                stroke: '#1f1d1a',
                'stroke-width': '3',
              })
            : null,
          svgEl('circle', {
            cx: pt.x,
            cy: pt.y,
            r: st.line === 'canyon' ? 12.5 : 11.5,
            fill: isSelected ? '#1f1d1a' : badgeFill,
            stroke: '#faf7f2',
            'stroke-width': '2.2',
          }),
          svgEl(
            'text',
            {
              x: pt.x,
              y: pt.y + 4,
              'text-anchor': 'middle',
              fill: '#faf7f2',
              class: 'zion-svg-stop-num',
            },
            [st.stopCode],
          ),
          zoneId === 'canyon'
            ? renderSvgLabelPill({
                x: pt.x + labelOffset,
                y: pt.y + 4,
                text: shortStopName,
                align,
                active: isSelected,
                tone: pillTone,
              })
            : null,
        ],
      );

      group.addEventListener('click', () => onSelectStop(st.id));
      group.addEventListener('keydown', (ev: Event) => {
        if (ev instanceof KeyboardEvent && (ev.key === 'Enter' || ev.key === ' ')) {
          ev.preventDefault();
          onSelectStop(st.id);
        }
      });

      return group;
    });
}

function renderCanyonZoneBaseSvg(state: ZionTrailMapState): readonly SVGElement[] {
  const nodes: SVGElement[] = [
    // Warm sunlit parchment background
    svgEl('rect', {
      x: 0,
      y: 0,
      width: 820,
      height: 1080,
      fill: '#f6efe2',
    }),
    // West & East Sandstone Rim Escarpments + Topographic Contours
    svgEl('path', {
      d: 'M 88,0 L 340,0 C 330,110 250,180 230,275 C 210,360 185,430 220,525 C 245,595 290,650 285,730 L 88,730 Z',
      fill: '#eadcc6',
      opacity: '0.75',
    }),
    svgEl('path', {
      d: 'M 445,0 L 820,0 L 820,740 L 455,730 C 465,650 440,565 445,480 C 450,395 495,310 490,220 C 485,140 445,80 445,0 Z',
      fill: '#e7d7be',
      opacity: '0.72',
    }),
    svgEl('path', {
      d: 'M 145,45 Q 245,140 190,260 T 175,490 Q 210,595 245,695',
      fill: 'none',
      stroke: '#d2bfa1',
      'stroke-width': '1.6',
      'stroke-dasharray': '8 6',
    }),
    svgEl('path', {
      d: 'M 535,40 Q 500,155 560,265 T 540,485 Q 605,535 725,505',
      fill: 'none',
      stroke: '#cbb696',
      'stroke-width': '1.6',
      'stroke-dasharray': '8 6',
    }),
    // Subtle Peak & Landmark Captions (Matching Printed NPS Information Guide)
    svgEl('text', { x: 540, y: 152, class: 'zion-svg-peak' }, ['Observation Point 6,521 ft']),
    svgEl('text', { x: 516, y: 175, class: 'zion-svg-peak' }, ['Great White Throne 6,744 ft']),
    svgEl('text', { x: 562, y: 318, class: 'zion-svg-peak' }, ['Cable Mountain']),
    svgEl('text', { x: 162, y: 294, class: 'zion-svg-peak' }, ['Lady Mountain']),
    svgEl('text', { x: 150, y: 492, class: 'zion-svg-peak' }, ['Court of the Patriarchs']),
    svgEl('text', { x: 164, y: 586, class: 'zion-svg-peak' }, ['The Sentinel 7,157 ft']),
    svgEl('text', { x: 518, y: 566, class: 'zion-svg-peak' }, ['Bridge Mountain']),
    svgEl('text', { x: 526, y: 696, class: 'zion-svg-peak' }, ['The Watchman 6,545 ft']),
    svgEl('text', { x: 152, y: 678, class: 'zion-svg-peak' }, ['Towers of the Virgin']),

    // North Fork Virgin River & Pine Creek
    svgEl('path', {
      d: 'M 388,8 C 392,42 382,68 390,96 C 394,132 365,158 370,188 C 378,214 428,210 434,238 C 438,268 394,296 388,332 C 382,366 384,392 384,418 C 384,454 378,480 378,508 C 378,546 376,574 374,600 C 366,628 354,648 356,678 C 358,700 356,722 338,748 C 308,790 278,844 252,906 C 232,956 212,1004 196,1062',
      fill: 'none',
      stroke: '#4f839d',
      'stroke-width': '5.5',
      'stroke-linecap': 'round',
    }),
    // Pine Creek flowing west from Tunnel to Canyon Junction
    svgEl('path', {
      d: 'M 658,582 C 602,608 530,624 466,616 C 424,610 398,604 374,600',
      fill: 'none',
      stroke: '#6393ab',
      'stroke-width': '2.8',
      'stroke-dasharray': '6 4',
    }),
    // Reopened Stop 5 Zion Lodge Emerald Pools Footbridge symbol
    svgEl('line', {
      x1: 374,
      y1: 416,
      x2: 394,
      y2: 416,
      stroke: '#7d4e12',
      'stroke-width': '4.5',
    }),

    // Zion–Mt. Carmel Highway Switchbacks & 1.1-mi Tunnel (Open to Private Vehicles)
    svgEl('path', {
      d: 'M 382,598 C 425,594 452,576 474,586 C 494,596 468,610 498,614 C 520,616 534,608 548,604',
      fill: 'none',
      stroke: '#5e564c',
      'stroke-width': '4.4',
      'stroke-linecap': 'round',
    }),
    // 1.1-Mile Zion–Mt. Carmel Tunnel (Dashed Bore)
    svgEl('line', {
      x1: 548,
      y1: 604,
      x2: 658,
      y2: 576,
      stroke: '#1f1d1a',
      'stroke-width': '5.2',
      'stroke-dasharray': '7 5',
    }),
    svgEl('path', {
      d: 'M 658,576 C 696,568 738,558 796,548',
      fill: 'none',
      stroke: '#5e564c',
      'stroke-width': '4.4',
      'stroke-linecap': 'round',
    }),
    svgEl(
      'text',
      { x: 604, y: 622, 'text-anchor': 'middle', class: 'zion-svg-caption-strong' },
      ['Zion–Mt. Carmel Tunnel (1.1 mi)'],
    ),
    svgEl(
      'text',
      { x: 604, y: 638, 'text-anchor': 'middle', class: 'zion-svg-micro' },
      ['No bikes / pedestrians in tunnel'],
    ),
    svgEl(
      'text',
      { x: 798, y: 536, 'text-anchor': 'end', class: 'zion-svg-caption-strong' },
      ['East Entrance → US-89'],
    ),

    // South Entrance, Campgrounds & Lion Blvd Medical Clinic Labels
    svgEl(
      'text',
      { x: 336, y: 734, 'text-anchor': 'end', class: 'zion-svg-micro-strong' },
      ['South Entrance ⛺ Campgrounds'],
    ),
    svgEl('g', { 'aria-hidden': 'true' }, [
      svgEl('rect', {
        x: 158,
        y: 776,
        width: 122,
        height: 22,
        rx: 5,
        fill: '#f9e3e2',
        stroke: '#942224',
        'stroke-width': '1.1',
      }),
      svgEl(
        'text',
        { x: 219, y: 791, 'text-anchor': 'middle', fill: '#7f1b1d', class: 'zion-svg-micro-strong' },
        ['✚ Lion Blvd Clinic'],
      ),
    ]),
    svgEl(
      'text',
      { x: 196, y: 1064, 'text-anchor': 'start', class: 'zion-svg-caption-strong' },
      ['↓ SR-9 to Rockville, Kolob Canyons, I-15 & St. George'],
    ),
  ];

  // Zion Canyon Shuttle Route Spine (Green, Stops 1–9)
  if (state.showShuttle) {
    nodes.push(
      svgEl('path', {
        d: 'M 372,710 L 344,654 L 382,598 L 386,506 L 392,416 L 396,330 L 448,236 L 392,172 L 398,96',
        fill: 'none',
        stroke: '#2f5b48',
        'stroke-width': '6',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: '0.88',
      }),
    );
  }

  // Springdale Shuttle Route Spine (Terracotta/Orange, Stops S1–S9)
  if (state.showSpringdale) {
    nodes.push(
      svgEl('path', {
        d: 'M 372,710 L 332,754 L 310,788 L 290,822 L 274,856 L 265,879 L 266,902 L 242,936 L 230,968 L 218,1000 L 206,1032',
        fill: 'none',
        stroke: '#b85423',
        'stroke-width': '5.5',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-dasharray': '10 4',
        opacity: '0.9',
      }),
    );
  }

  // Left-Edge Distance Ruler from Visitor Center (Exact Printed Brochure Feature!)
  if (state.showScale) {
    const ticks: readonly { readonly y: number; readonly label: string; readonly hub?: boolean }[] = [
      { y: 96, label: '7.7 mi / 12.4 km' },
      { y: 236, label: '6.5 mi / 10.5 km' },
      { y: 330, label: '4.9 mi / 7.9 km' },
      { y: 416, label: '4.3 mi / 6.9 km' },
      { y: 506, label: '3.2 mi / 5.1 km' },
      { y: 598, label: '1.7 mi / 2.7 km' },
      { y: 710, label: '0 mi · Visitor Ctr', hub: true },
      { y: 754, label: '0.2 mi (S1)' },
      { y: 788, label: '0.4 mi (S2)' },
      { y: 856, label: '1.0 mi (S4)' },
      { y: 902, label: '1.4 mi (S5)' },
      { y: 936, label: '1.8 mi (S6)' },
      { y: 1000, label: '2.3 mi (S8)' },
      { y: 1032, label: '2.8 mi / 4.5 km' },
    ];
    nodes.push(
      svgEl('g', { class: 'zion-svg-distance-ruler', 'aria-hidden': 'true' }, [
        svgEl('rect', {
          x: 8,
          y: 26,
          width: 118,
          height: 1024,
          rx: 8,
          fill: '#faf7f2',
          'fill-opacity': '0.86',
          stroke: '#d8c8b0',
          'stroke-width': '1',
        }),
        svgEl(
          'text',
          { x: 67, y: 48, 'text-anchor': 'middle', class: 'zion-svg-micro-strong' },
          ['Distance from'],
        ),
        svgEl(
          'text',
          { x: 67, y: 63, 'text-anchor': 'middle', class: 'zion-svg-micro-strong' },
          ['Visitor Center'],
        ),
        svgEl('line', {
          x1: 116,
          y1: 96,
          x2: 116,
          y2: 1032,
          stroke: '#655d52',
          'stroke-width': '2',
        }),
        ...ticks.flatMap((tk) => [
          svgEl('line', {
            x1: 108,
            y1: tk.y,
            x2: 122,
            y2: tk.y,
            stroke: tk.hub ? '#2f5b48' : '#655d52',
            'stroke-width': tk.hub ? '3' : '1.8',
          }),
          svgEl(
            'text',
            {
              x: 104,
              y: tk.y + 4,
              'text-anchor': 'end',
              fill: tk.hub ? '#204938' : '#484139',
              class: tk.hub ? 'zion-svg-micro-strong' : 'zion-svg-micro',
            },
            [tk.label],
          ),
        ]),
      ]),
    );
  }

  nodes.push(renderCompassAndScaleSvg(630, 992, '0.5 mi / 0.8 km'));
  return nodes;
}

function renderParkwideZoneBaseSvg(state: ZionTrailMapState): readonly SVGElement[] {
  const nodes: SVGElement[] = [
    svgEl('rect', { x: 0, y: 0, width: 860, height: 640, fill: '#f6efe2' }),
    // 5 Official NPS Regional Tinted Cartographic Polygons
    // 1. Kolob Canyons (NW)
    svgEl('rect', {
      x: 54,
      y: 44,
      width: 214,
      height: 194,
      rx: 18,
      fill: '#f1dfd4',
      stroke: '#c9a996',
      'stroke-width': '1.5',
      'stroke-dasharray': '6 4',
    }),
    svgEl('text', { x: 70, y: 68, class: 'zion-svg-region-title' }, ['1. KOLOB CANYONS']),
    svgEl('text', { x: 70, y: 84, class: 'zion-svg-micro' }, ['I-15 Exit 40 · 5-mi Scenic Rd']),

    // 2. Kolob Terrace & High Plateau (North-Central)
    svgEl('rect', {
      x: 282,
      y: 44,
      width: 204,
      height: 316,
      rx: 18,
      fill: '#ebe2d0',
      stroke: '#c2b295',
      'stroke-width': '1.5',
      'stroke-dasharray': '6 4',
    }),
    svgEl('text', { x: 298, y: 68, class: 'zion-svg-region-title' }, ['2. KOLOB TERRACE']),
    svgEl('text', { x: 298, y: 84, class: 'zion-svg-micro' }, ['Winter Snow Gate @ Maloney Hill']),

    // 3. Zion Canyon (Central Gorge)
    svgEl('rect', {
      x: 494,
      y: 152,
      width: 102,
      height: 368,
      rx: 18,
      fill: '#e4efe9',
      stroke: '#8fb3a1',
      'stroke-width': '1.6',
    }),
    svgEl(
      'text',
      { x: 545, y: 142, 'text-anchor': 'middle', class: 'zion-svg-region-title' },
      ['3. ZION CANYON'],
    ),

    // 4. East Rim & Mt. Carmel (East)
    svgEl('rect', {
      x: 606,
      y: 182,
      width: 236,
      height: 286,
      rx: 18,
      fill: '#f5e7d3',
      stroke: '#cbb18c',
      'stroke-width': '1.5',
      'stroke-dasharray': '6 4',
    }),
    svgEl('text', { x: 622, y: 206, class: 'zion-svg-region-title' }, ['4. EAST RIM & TUNNEL']),
    svgEl('text', { x: 622, y: 222, class: 'zion-svg-micro' }, ['UT-9 · Checkerboard Mesa']),

    // 5. Southwest Desert (SW Low Elevation)
    svgEl('rect', {
      x: 214,
      y: 468,
      width: 266,
      height: 136,
      rx: 18,
      fill: '#f7ead5',
      stroke: '#cfb58c',
      'stroke-width': '1.5',
      'stroke-dasharray': '6 4',
    }),
    svgEl('text', { x: 230, y: 490, class: 'zion-svg-region-title' }, ['5. SOUTHWEST DESERT']),
    svgEl('text', { x: 230, y: 592, class: 'zion-svg-micro' }, ['Warm Winter Low-Desert Benches']),

    // Highways: I-15 (West), SR-9 (South & East), Kolob Terrace Rd, US-89 (Far East)
    svgEl('path', {
      d: 'M 72,22 L 48,260 L 28,595',
      fill: 'none',
      stroke: '#484139',
      'stroke-width': '5',
    }),
    svgEl('text', { x: 82, y: 32, class: 'zion-svg-caption-strong' }, ['↑ I-15 Cedar City']),
    svgEl('text', { x: 42, y: 618, class: 'zion-svg-caption-strong' }, [
      '↓ I-15 St. George & Las Vegas',
    ]),

    // Kolob Canyons Rd off Exit 40
    svgEl('path', {
      d: 'M 62,118 C 108,112 144,124 166,158',
      fill: 'none',
      stroke: '#7d2b16',
      'stroke-width': '3.5',
    }),
    svgEl('text', { x: 74, y: 136, class: 'zion-svg-micro-strong' }, ['Exit 40']),

    // SR-9 from I-15 / Hurricane -> Virgin -> Rockville -> Springdale -> Tunnel -> East Entrance -> US-89
    svgEl('path', {
      d: 'M 38,536 L 166,522 L 266,516 L 392,506 L 508,502 L 525,455 L 556,418 L 620,404 L 776,432 L 842,436',
      fill: 'none',
      stroke: '#5e564c',
      'stroke-width': '4.2',
    }),
    svgEl('text', { x: 122, y: 512, class: 'zion-svg-micro-strong' }, ['Hurricane / La Verkin']),
    svgEl('text', { x: 256, y: 504, class: 'zion-svg-micro-strong' }, ['Virgin']),
    svgEl('text', { x: 504, y: 530, class: 'zion-svg-micro-strong' }, ['Springdale']),
    svgEl('text', { x: 844, y: 454, 'text-anchor': 'end', class: 'zion-svg-caption-strong' }, [
      'East Entrance → US-89 (Page / Bryce)',
    ]),

    // Kolob Terrace Rd north from Virgin + Maloney Hill Winter Snow Gate
    svgEl('path', {
      d: 'M 266,516 C 288,434 312,368 332,306 C 350,248 364,196 420,130',
      fill: 'none',
      stroke: '#7a6f61',
      'stroke-width': '3',
      'stroke-dasharray': '7 4',
    }),
    svgEl('text', { x: 346, y: 248, class: 'zion-svg-micro-strong', fill: '#7f1b1d' }, [
      '⛔ Winter Snow Gate',
    ]),

    // Virgin River through Zion Canyon
    svgEl('path', {
      d: 'M 538,166 L 540,245 L 534,356 L 525,455 L 494,506',
      fill: 'none',
      stroke: '#4f839d',
      'stroke-width': '4',
    }),
  ];

  if (state.showShuttle) {
    nodes.push(
      svgEl('line', {
        x1: 525,
        y1: 455,
        x2: 540,
        y2: 245,
        stroke: '#2f5b48',
        'stroke-width': '4.5',
      }),
    );
  }

  if (state.showScale) {
    nodes.push(renderCompassAndScaleSvg(658, 566, '5 mi / 8 km'));
  }

  return nodes;
}

function renderKolobZoneBaseSvg(state: ZionTrailMapState): readonly SVGElement[] {
  // Faithfully matches the green-framed Kolob Canyons inset at the bottom-left of the printed NPS guide!
  const nodes: SVGElement[] = [
    svgEl('rect', { x: 0, y: 0, width: 820, height: 540, fill: '#f5efe2' }),
    // Red-rock Kolob Finger Canyons shading on East half
    svgEl('path', {
      d: 'M 285,35 L 820,35 L 820,520 L 260,520 C 275,425 295,355 315,280 C 330,210 270,130 285,35 Z',
      fill: '#ead6c2',
      opacity: '0.78',
    }),
    // Finger canyon creeks (Taylor Creek North/Middle/South Forks, Timber Creek, La Verkin Creek)
    svgEl('path', {
      d: 'M 330,158 C 415,166 510,184 622,196',
      fill: 'none',
      stroke: '#5b8ca4',
      'stroke-width': '2.6',
    }),
    svgEl('path', {
      d: 'M 364,262 C 350,338 370,404 468,438 C 534,444 612,436 694,412',
      fill: 'none',
      stroke: '#4f839d',
      'stroke-width': '3.4',
    }),
    svgEl('text', { x: 634, y: 198, class: 'zion-svg-peak' }, ['Double Arch Alcove']),
    svgEl('text', { x: 454, y: 204, class: 'zion-svg-micro' }, ['⌂ Larson & Fife Cabins']),
    svgEl('text', { x: 522, y: 348, 'text-anchor': 'middle', class: 'zion-svg-peak' }, [
      '★ Kolob Arch (287 ft)',
    ]),
    svgEl('text', { x: 632, y: 404, class: 'zion-svg-micro' }, ['La Verkin Creek']),

    // Interstate 15 on Left Side (Exact printed inset layout)
    svgEl('path', {
      d: 'M 196,24 L 154,265 L 116,516',
      fill: 'none',
      stroke: '#332f2a',
      'stroke-width': '6.5',
    }),
    svgEl('circle', {
      cx: 154,
      cy: 265,
      r: 15,
      fill: '#faf7f2',
      stroke: '#1f1d1a',
      'stroke-width': '2',
    }),
    svgEl(
      'text',
      { x: 154, y: 270, 'text-anchor': 'middle', class: 'zion-svg-micro-strong' },
      ['15'],
    ),
    svgEl('text', { x: 210, y: 48, class: 'zion-svg-caption-strong' }, [
      '↑ I-15 To Cedar City & Cedar Breaks NM',
    ]),
    svgEl('text', { x: 132, y: 506, class: 'zion-svg-caption-strong' }, [
      '↓ I-15 To La Verkin, Springdale & Zion Canyon VC (~40 mi)',
    ]),

    // Kolob Canyons Visitor Center at Exit 40 + 5-Mile Scenic Kolob Canyons Road
    svgEl('path', {
      d: 'M 164,218 C 214,206 254,182 308,164 C 350,152 374,196 364,254 C 356,294 340,316 326,340',
      fill: 'none',
      stroke: '#823316',
      'stroke-width': '5',
      'stroke-linecap': 'round',
    }),
    svgEl(
      'text',
      { x: 280, y: 220, 'text-anchor': 'middle', class: 'zion-svg-caption-strong' },
      ['Kolob Canyons Rd (5 mi)'],
    ),
    // Kolob Canyons Visitor Center Badge
    svgEl('g', { 'aria-hidden': 'true' }, [
      svgEl('rect', {
        x: 22,
        y: 196,
        width: 146,
        height: 44,
        rx: 7,
        fill: '#2f5b48',
      }),
      svgEl(
        'text',
        { x: 95, y: 215, 'text-anchor': 'middle', fill: '#faf7f2', class: 'zion-svg-micro-strong' },
        ['Kolob Canyons'],
      ),
      svgEl(
        'text',
        { x: 95, y: 231, 'text-anchor': 'middle', fill: '#faf7f2', class: 'zion-svg-micro' },
        ['Visitor Center · Exit 40'],
      ),
    ]),
    // Trailhead Callouts along Kolob Canyons Rd
    svgEl('circle', { cx: 342, cy: 164, r: 5.5, fill: '#1f1d1a' }),
    svgEl('text', { x: 344, y: 144, 'text-anchor': 'end', class: 'zion-svg-micro-strong' }, [
      'Taylor Creek TH',
    ]),
    svgEl('circle', { cx: 364, cy: 254, r: 5.5, fill: '#1f1d1a' }),
    svgEl('text', { x: 378, y: 258, 'text-anchor': 'start', class: 'zion-svg-micro-strong' }, [
      'Lee Pass TH',
    ]),
    svgEl('circle', { cx: 326, cy: 340, r: 5.5, fill: '#1f1d1a' }),
    svgEl('text', { x: 314, y: 340, 'text-anchor': 'end', class: 'zion-svg-micro-strong' }, [
      'Kolob Viewpoint',
    ]),
    // Printed Brochure Inset Info Note Box (Top-Right)
    svgEl('g', { 'aria-hidden': 'true' }, [
      svgEl('rect', {
        x: 536,
        y: 52,
        width: 264,
        height: 76,
        rx: 10,
        fill: '#faf7f2',
        'fill-opacity': '0.94',
        stroke: '#8fb3a1',
        'stroke-width': '1.5',
      }),
      svgEl('text', { x: 552, y: 74, class: 'zion-svg-caption-strong', fill: '#204938' }, [
        'Kolob Canyons Rules',
      ]),
      svgEl('text', { x: 552, y: 94, class: 'zion-svg-micro' }, [
        '• Pets prohibited on ALL trails',
      ]),
      svgEl('text', { x: 552, y: 112, class: 'zion-svg-micro' }, [
        '• Max 12 people per Wilderness group',
      ]),
    ]),
  ];

  if (state.showScale) {
    nodes.push(renderCompassAndScaleSvg(624, 462, '1.5 mi / 2.4 km'));
  }

  return nodes;
}

function matchesTrailDirectoryFilters(trail: ZionTrailRecord, state: ZionTrailMapState): boolean {
  if (state.regionFilter !== 'all' && trail.region !== state.regionFilter) {
    return false;
  }
  if (state.difficultyFilter !== 'all' && trail.difficulty !== state.difficultyFilter) {
    return false;
  }
  if (state.quickFilter === 'brochure' && !trail.isOnPrintedGuide) {
    return false;
  }
  if (state.quickFilter === 'trip' && !trail.isTripPick) {
    return false;
  }
  if (state.quickFilter === 'open' && trail.status === 'closed') {
    return false;
  }
  if (state.quickFilter === 'pets' && !trail.petsAllowed) {
    return false;
  }
  if (state.quickFilter === 'alerts' && trail.status !== 'closed' && !trail.permitRequired) {
    return false;
  }

  const query = state.search.trim().toLowerCase();
  if (!query) {
    return true;
  }
  const haystack = [
    trail.name.en,
    trail.name['zh-TW'],
    trail.trailheadLabel.en,
    trail.trailheadLabel['zh-TW'],
    trail.roundTripDistance.en,
    trail.summary.en,
    trail.summary['zh-TW'],
    trail.winterAndSafetyNote.en,
    trail.winterAndSafetyNote['zh-TW'],
    trail.statusBadge.en,
    trail.statusBadge['zh-TW'],
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

export function renderZionTrailMapSubPage(props: ZionTrailMapSubPageProps): HTMLElement {
  const {
    locale,
    state,
    data = ZION_TRAIL_MAP_DATA,
    showBackButton = false,
    onBack,
    onStateChange,
  } = props;

  const zoneMeta = data.zones.find((z) => z.id === state.activeZone) ?? data.zones[0]!;
  const regionMap = new Map(data.regions.map((r) => [r.id, r]));
  const allStops: readonly ZionShuttleStopRecord[] = [
    ...data.canyonStops,
    ...data.springdaleStops,
    data.familyHotelsMarker,
  ];
  const stopMap = new Map(allStops.map((s) => [s.id, s]));
  const trailMap = new Map(data.trails.map((tr) => [tr.id, tr]));

  const selectTrail = (trailId: string, options?: { scrollMapIntoView?: boolean }): void => {
    const target = trailMap.get(trailId);
    if (!target) {
      return;
    }
    state.selectedKind = 'trail';
    state.selectedTrailId = target.id;
    if (target.status === 'closed') {
      state.showClosed = true;
    }
    // Switch to the trail's primary cartographic view if not currently visible or when explicitly focusing
    if (!target.zones.includes(state.activeZone) || options?.scrollMapIntoView) {
      state.activeZone = target.defaultZone;
    }
    const geom = target.svgPaths[state.activeZone];
    if (geom && state.zoomIndex > 0) {
      state.panCenterX = geom.focusX;
      state.panCenterY = geom.focusY;
    } else if (!target.zones.includes(zoneMeta.id)) {
      state.panCenterX = null;
      state.panCenterY = null;
    }
    onStateChange();

    if (options?.scrollMapIntoView) {
      const stageEl = document.getElementById('zion-map-stage');
      if (stageEl && typeof stageEl.scrollIntoView === 'function') {
        try {
          stageEl.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          });
        } catch {
          // Ignore in non-scrolling test environments
        }
      }
    }
  };

  const selectStop = (stopId: string): void => {
    const target = stopMap.get(stopId);
    if (!target) {
      return;
    }
    state.selectedKind = 'stop';
    state.selectedStopId = target.id;
    if (target.line === 'canyon') {
      state.showShuttle = true;
    } else if (target.line === 'springdale' || target.line === 'lodging') {
      state.showSpringdale = true;
    }
    if (!target.mapCoords[state.activeZone]) {
      state.activeZone = 'canyon';
    }
    const pt = target.mapCoords[state.activeZone];
    if (pt && state.zoomIndex > 0) {
      state.panCenterX = pt.x;
      state.panCenterY = pt.y;
    }
    onStateChange();
  };

  // Optional Back Button Row when opened from Itinerary, Bookings & Transit, or Header Menu
  const backRow =
    showBackButton && onBack
      ? el('div', { className: 'card-actions zion-back-row' }, [
          (() => {
            const btn = el('button', {
              id: 'btn-zion-map-back',
              className: 'btn',
              text: t(UI_LABELS.zionMapBackBtn, locale),
              attrs: { type: 'button' },
            });
            btn.addEventListener('click', onBack);
            return btn;
          })(),
        ])
      : null;

  // Immediate In-Tool Trail Selector (<select id="zion-map-trail-select"> grouped by brochure sections!)
  const trailSelectEl = el('select', {
    id: 'zion-map-trail-select',
    className: 'text-input zion-trail-select',
    attrs: {
      'aria-label': t(UI_LABELS.zionMapTrailSelectLabel, locale),
    },
  });

  if (state.selectedKind === 'stop') {
    const activeStop = stopMap.get(state.selectedStopId) ?? data.canyonStops[0]!;
    const stopPromptOpt = el('option', {
      text: `🚌 ${t(activeStop.name, locale)} — ${t(UI_LABELS.zionSelectTrailFromStopPrompt, locale)}`,
      attrs: {
        value: '',
        selected: '',
      },
    });
    trailSelectEl.appendChild(stopPromptOpt);
  }

  for (const groupMeta of data.brochureGroups) {
    const groupTrails = data.trails.filter((tr) => tr.brochureGroup === groupMeta.id);
    const optGroup = el('optgroup', {
      attrs: { label: t(groupMeta.label, locale) },
    });
    for (const tr of groupTrails) {
      const stopPrefix =
        tr.shuttleStopIds.length > 0
          ? `[${stopMap.get(tr.shuttleStopIds[0]!)?.stopCode ?? ''}] `
          : '';
      const statusFlag = tr.status === 'closed' ? ' ⛔' : tr.isTripPick ? ' ★' : '';
      const isSelectedTrailOption =
        state.selectedKind === 'trail' && state.selectedTrailId === tr.id;
      const opt = el('option', {
        text: `${stopPrefix}${t(tr.name, locale)} — ${t(tr.roundTripDistance, locale)}${statusFlag}`,
        attrs: {
          value: tr.id,
          selected: isSelectedTrailOption ? '' : undefined,
        },
      });
      optGroup.appendChild(opt);
    }
    trailSelectEl.appendChild(optGroup);
  }
  trailSelectEl.value = state.selectedKind === 'stop' ? '' : state.selectedTrailId;
  trailSelectEl.addEventListener('change', () => {
    if (trailSelectEl.value) {
      selectTrail(trailSelectEl.value);
    }
  });

  // 1-Tap Quick-Pick Chips for all Printed NPS Brochure Trails
  const printedTrails = data.trails.filter((tr) => tr.isOnPrintedGuide);
  const quickPickChips = printedTrails.map((tr) => {
    const active = state.selectedKind === 'trail' && state.selectedTrailId === tr.id;
    const chip = el('button', {
      id: `zion-quick-trail-${tr.id}`,
      className: 'chip tabular-nums',
      text: `${tr.isTripPick ? '★ ' : ''}${tr.name.en}${tr.status === 'closed' ? ' ⛔' : ''}`,
      attrs: {
        type: 'button',
        'data-quick-trail-id': tr.id,
        'aria-pressed': String(active),
      },
    });
    chip.addEventListener('click', () => selectTrail(tr.id));
    return chip;
  });

  // Hero Masthead Card
  const heroCard = el('section', { className: 'editorial-card sandstone' }, [
    el('p', { className: 'section-kicker', text: t(UI_LABELS.zionMapHeroKicker, locale) }),
    el('h2', { className: 'section-heading', text: t(UI_LABELS.zionMapHeroTitle, locale) }),
    el('p', { className: 'secondary-copy', text: t(UI_LABELS.zionMapHeroSubtitle, locale) }),
    el('div', { className: 'badge-row tabular-nums' }, [
      el('span', {
        className: 'badge badge-amber',
        text: t(UI_LABELS.zionMapStatusPillCars, locale),
      }),
      el('span', {
        className: 'badge badge-sage',
        text: t(UI_LABELS.zionMapStatusPillShuttle, locale),
      }),
      el('span', {
        className: 'badge badge-sage',
        text: t(UI_LABELS.zionMapStatusPillBridge, locale),
      }),
      el('span', {
        className: 'badge badge-closed',
        text: t(UI_LABELS.zionMapStatusPillWatchman, locale),
      }),
    ]),
    el('div', { className: 'zion-trail-picker-box' }, [
      el('label', {
        className: 'zion-picker-label',
        text: `🧭 ${t(UI_LABELS.zionMapTrailSelectLabel, locale)}`,
        attrs: { for: 'zion-map-trail-select' },
      }),
      trailSelectEl,
    ]),
    el('div', { className: 'zion-brochure-quick-block' }, [
      el('p', {
        className: 'meta-line',
        text: `📖 ${t(UI_LABELS.zionMapBrochureQuickLabel, locale)}:`,
      }),
      el(
        'div',
        {
          className: 'scroll-rail',
          attrs: {
            role: 'group',
            'aria-label': t(UI_LABELS.zionMapBrochureQuickLabel, locale),
          },
        },
        quickPickChips,
      ),
    ]),
  ]);

  // Zone Switcher (3 Cartographic Views)
  const zoneButtons = data.zones.map((zm) => {
    const btn = el('button', {
      id: `zion-zone-${zm.id}`,
      className: 'btn view-switch-btn',
      text: t(zm.shortLabel, locale),
      attrs: {
        type: 'button',
        'data-zone-id': zm.id,
        'aria-pressed': String(state.activeZone === zm.id),
      },
    });
    btn.addEventListener('click', () => {
      state.activeZone = zm.id;
      state.zoomIndex = 0;
      state.panCenterX = null;
      state.panCenterY = null;
      onStateChange();
    });
    return btn;
  });

  // Zoom Controls (>= 48px x 48px)
  const currentZoomPct = Math.round((ZOOM_STEPS[state.zoomIndex] ?? 1) * 100);
  const zoomOutBtn = el('button', {
    id: 'zion-map-zoom-out',
    className: 'btn tabular-nums',
    text: '−',
    attrs: {
      type: 'button',
      'aria-label': t(UI_LABELS.zionMapZoomOutAria, locale),
      disabled: state.zoomIndex === 0 ? '' : undefined,
    },
  });
  zoomOutBtn.addEventListener('click', () => {
    if (state.zoomIndex > 0) {
      state.zoomIndex -= 1;
      if (state.zoomIndex === 0) {
        state.panCenterX = null;
        state.panCenterY = null;
      }
      onStateChange();
    }
  });

  const zoomResetBtn = el('button', {
    id: 'zion-map-zoom-reset',
    className: 'btn tabular-nums',
    text: `${currentZoomPct}%`,
    attrs: {
      type: 'button',
      'aria-label': t(UI_LABELS.zionMapZoomResetAria, locale),
    },
  });
  zoomResetBtn.addEventListener('click', () => {
    state.zoomIndex = 0;
    state.panCenterX = null;
    state.panCenterY = null;
    onStateChange();
  });

  const zoomInBtn = el('button', {
    id: 'zion-map-zoom-in',
    className: 'btn tabular-nums',
    text: '+',
    attrs: {
      type: 'button',
      'aria-label': t(UI_LABELS.zionMapZoomInAria, locale),
      disabled: state.zoomIndex >= ZOOM_STEPS.length - 1 ? '' : undefined,
    },
  });
  zoomInBtn.addEventListener('click', () => {
    if (state.zoomIndex < ZOOM_STEPS.length - 1) {
      state.zoomIndex += 1;
      onStateChange();
    }
  });

  // Layer Toggle Chips
  const makeLayerChip = (
    id: string,
    text: string,
    pressed: boolean,
    onToggle: () => void,
  ): HTMLButtonElement => {
    const chip = el('button', {
      id,
      className: 'chip',
      text,
      attrs: {
        type: 'button',
        'aria-pressed': String(pressed),
      },
    });
    chip.addEventListener('click', () => {
      onToggle();
      onStateChange();
    });
    return chip;
  };

  const layerGroup = el(
    'div',
    {
      className: 'wrap-rail',
      attrs: {
        role: 'group',
        'aria-label': t(UI_LABELS.zionMapLayersAria, locale),
      },
    },
    [
      makeLayerChip('zion-layer-shuttle', t(UI_LABELS.zionLayerShuttle, locale), state.showShuttle, () => {
        state.showShuttle = !state.showShuttle;
      }),
      makeLayerChip(
        'zion-layer-springdale',
        t(UI_LABELS.zionLayerSpringdale, locale),
        state.showSpringdale,
        () => {
          state.showSpringdale = !state.showSpringdale;
        },
      ),
      makeLayerChip('zion-layer-closed', t(UI_LABELS.zionLayerClosed, locale), state.showClosed, () => {
        state.showClosed = !state.showClosed;
      }),
      makeLayerChip('zion-layer-scale', t(UI_LABELS.zionLayerScale, locale), state.showScale, () => {
        state.showScale = !state.showScale;
      }),
    ],
  );

  // Build Active SVG Canvas
  const vb = computeViewBox(zoneMeta, state.zoomIndex, state.panCenterX, state.panCenterY);
  const baseLayers =
    state.activeZone === 'canyon'
      ? renderCanyonZoneBaseSvg(state)
      : state.activeZone === 'parkwide'
        ? renderParkwideZoneBaseSvg(state)
        : renderKolobZoneBaseSvg(state);

  const visibleStopsForSvg: ZionShuttleStopRecord[] = [];
  if (state.showShuttle) {
    visibleStopsForSvg.push(...data.canyonStops);
  }
  if (state.showSpringdale) {
    visibleStopsForSvg.push(...data.springdaleStops, data.familyHotelsMarker);
  }

  const trailSvgNodes = buildInteractiveTrailNodes({
    zoneId: state.activeZone,
    trails: data.trails,
    state,
    locale,
    onSelectTrail: (id) => selectTrail(id),
  });

  const stopSvgNodes = buildInteractiveStopNodes({
    zoneId: state.activeZone,
    stops: visibleStopsForSvg,
    state,
    locale,
    onSelectStop: (id) => selectStop(id),
  });

  const svgRoot = svgEl(
    'svg',
    {
      id: 'zion-interactive-svg',
      class: 'zion-svg-canvas',
      viewBox: `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`,
      role: 'group',
      'aria-label': `${t(zoneMeta.label, locale)} — ${t(zoneMeta.subtitle, locale)}`,
      'data-active-zone': state.activeZone,
      'data-zoom': String(ZOOM_STEPS[state.zoomIndex] ?? 1),
    },
    [...baseLayers, ...trailSvgNodes, ...stopSvgNodes],
  );

  // Smooth Pointer Drag-to-Pan when Zoomed In (zoomIndex > 0) with post-drag click suppression
  const svgViewport = el(
    'div',
    {
      className: 'zion-svg-viewport',
      attrs: { 'data-zoomed': String(state.zoomIndex > 0) },
    },
    [svgRoot],
  );

  let dragActive = false;
  let dragMoved = false;
  let suppressNextClick = false;
  let dragStartClientX = 0;
  let dragStartClientY = 0;
  let dragStartCx = vb.cx;
  let dragStartCy = vb.cy;

  svgViewport.addEventListener('pointerdown', (ev: PointerEvent) => {
    suppressNextClick = false;
    if (state.zoomIndex === 0) {
      return;
    }
    dragActive = true;
    dragMoved = false;
    dragStartClientX = ev.clientX;
    dragStartClientY = ev.clientY;
    const current = computeViewBox(zoneMeta, state.zoomIndex, state.panCenterX, state.panCenterY);
    dragStartCx = current.cx;
    dragStartCy = current.cy;
  });

  svgViewport.addEventListener('pointermove', (ev: PointerEvent) => {
    if (!dragActive || state.zoomIndex === 0) {
      return;
    }
    const dxPx = ev.clientX - dragStartClientX;
    const dyPx = ev.clientY - dragStartClientY;
    if (Math.hypot(dxPx, dyPx) < 6) {
      return;
    }
    if (!dragMoved) {
      dragMoved = true;
      try {
        svgViewport.setPointerCapture?.(ev.pointerId);
      } catch {
        // Ignore synthetic pointer events without an active browser pointerId
      }
    }
    const rect = svgViewport.getBoundingClientRect();
    const scaleX = rect.width > 0 ? vb.w / rect.width : 1;
    const scaleY = rect.height > 0 ? vb.h / rect.height : 1;
    const next = computeViewBox(
      zoneMeta,
      state.zoomIndex,
      dragStartCx - dxPx * scaleX,
      dragStartCy - dyPx * scaleY,
    );
    state.panCenterX = next.cx;
    state.panCenterY = next.cy;
    svgRoot.setAttribute(
      'viewBox',
      `${next.x.toFixed(1)} ${next.y.toFixed(1)} ${next.w.toFixed(1)} ${next.h.toFixed(1)}`,
    );
  });

  svgViewport.addEventListener('pointerup', (ev: PointerEvent) => {
    if (dragActive && dragMoved) {
      suppressNextClick = true;
    }
    dragActive = false;
    dragMoved = false;
    try {
      if (svgViewport.hasPointerCapture?.(ev.pointerId)) {
        svgViewport.releasePointerCapture?.(ev.pointerId);
      }
    } catch {
      // Ignore synthetic pointer events
    }
  });

  const cancelDrag = (): void => {
    dragActive = false;
    dragMoved = false;
  };
  svgViewport.addEventListener('pointercancel', cancelDrag);
  svgViewport.addEventListener('pointerleave', (ev: PointerEvent) => {
    try {
      if (svgViewport.hasPointerCapture?.(ev.pointerId)) {
        return;
      }
    } catch {
      // Ignore synthetic pointer events
    }
    cancelDrag();
  });

  svgViewport.addEventListener(
    'click',
    (ev: MouseEvent) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        ev.preventDefault();
        ev.stopPropagation();
      }
    },
    true,
  );

  // Map Legend (Level-2 .sub-panel inside Level-1 .editorial-card)
  const legendPanel = el('div', { className: 'sub-panel zion-map-legend' }, [
    el('p', { className: 'section-kicker', text: t(UI_LABELS.zionLegendTitle, locale) }),
    el('div', { className: 'zion-legend-grid' }, [
      el('span', { className: 'zion-legend-item' }, [
        el('span', { className: 'zion-swatch swatch-canyon-shuttle', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: t(UI_LABELS.zionLegendCanyonShuttle, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', {
          className: 'zion-swatch swatch-springdale-shuttle',
          attrs: { 'aria-hidden': 'true' },
        }),
        el('span', { text: t(UI_LABELS.zionLegendSpringdaleShuttle, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', { className: 'zion-swatch swatch-easy', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: t(UI_LABELS.zionLegendEasy, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', { className: 'zion-swatch swatch-moderate', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: t(UI_LABELS.zionLegendModerate, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', { className: 'zion-swatch swatch-strenuous', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: t(UI_LABELS.zionLegendStrenuous, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', { className: 'zion-swatch swatch-closed', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: t(UI_LABELS.zionLegendClosed, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', { text: t(UI_LABELS.zionLegendTripPick, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', { text: t(UI_LABELS.zionLegendPets, locale) }),
      ]),
      el('span', { className: 'zion-legend-item' }, [
        el('span', { className: 'zion-swatch swatch-tunnel', attrs: { 'aria-hidden': 'true' } }),
        el('span', { text: t(UI_LABELS.zionLegendTunnel, locale) }),
      ]),
    ]),
  ]);

  const mapStageCard = el(
    'section',
    {
      id: 'zion-map-stage',
      className: 'editorial-card zion-map-stage',
    },
    [
      el(
        'div',
        {
          className: 'zion-zone-switcher',
          attrs: {
            role: 'group',
            'aria-label': t(UI_LABELS.zionMapZoneSwitcherAria, locale),
          },
        },
        zoneButtons,
      ),
      el('p', { className: 'meta-line', text: t(zoneMeta.subtitle, locale) }),
      el('div', { className: 'zion-map-controls' }, [
        el(
          'div',
          {
            className: 'zion-zoom-group',
            attrs: {
              role: 'group',
              'aria-label': t(UI_LABELS.zionMapZoomControlsAria, locale),
            },
          },
          [zoomOutBtn, zoomResetBtn, zoomInBtn],
        ),
        layerGroup,
      ]),
      svgViewport,
      el('p', { className: 'meta-line', text: t(UI_LABELS.zionMapPanHint, locale) }),
      legendPanel,
    ],
  );

  // Selected Trail / Shuttle Stop Inspector Card (Sibling Level-1 .editorial-card!)
  const renderInspectorCard = (): HTMLElement => {
    if (state.selectedKind === 'stop') {
      const stop = stopMap.get(state.selectedStopId) ?? data.canyonStops[0]!;
      const stopBadges: HTMLElement[] = [
        el('span', {
          className: stop.line === 'canyon' ? 'badge badge-sage tabular-nums' : 'badge badge-amber tabular-nums',
          text:
            stop.line === 'canyon'
              ? `Stop ${stop.stopCode}`
              : stop.line === 'springdale'
                ? `Springdale ${stop.stopCode}`
                : t(UI_LABELS.zionStay3HotelBadge, locale),
        }),
      ];
      if (stop.downCanyonOnly) {
        stopBadges.push(
          el('span', {
            className: 'badge badge-warning',
            text: t(UI_LABELS.zionDownCanyonOnlyBadge, locale),
          }),
        );
      }
      if (stop.flagStop) {
        stopBadges.push(
          el('span', {
            className: 'badge',
            text: t(UI_LABELS.zionFlagStopBadge, locale),
          }),
        );
      }
      for (const fac of stop.facilities) {
        stopBadges.push(
          el('span', {
            className: 'badge',
            text: t(ZION_STOP_FACILITY_LABELS[fac], locale),
          }),
        );
      }

      const servedTrails = stop.trailIds
        .map((tid) => trailMap.get(tid))
        .filter((tr): tr is ZionTrailRecord => tr !== undefined);

      const trailJumpChips = servedTrails.map((tr) => {
        const chip = el('button', {
          className: 'chip',
          text: `${tr.isTripPick ? '★ ' : ''}${t(tr.name, locale)}`,
          attrs: {
            type: 'button',
            'data-inspect-trail-id': tr.id,
          },
        });
        chip.addEventListener('click', () => selectTrail(tr.id));
        return chip;
      });

      return el(
        'aside',
        {
          id: 'zion-map-inspector',
          className: 'editorial-card zion-map-inspector',
          attrs: {
            'aria-live': 'polite',
            'data-inspected-kind': 'stop',
            'data-inspected-id': stop.id,
          },
        },
        [
          el('p', {
            className: 'section-kicker',
            text: stop.isFamilyHotelAnchor
              ? t(UI_LABELS.zionInspectorHotelKicker, locale)
              : t(UI_LABELS.zionInspectorStopKicker, locale),
          }),
          el('div', { className: 'badge-row' }, stopBadges),
          el('h3', { className: 'card-title', text: t(stop.name, locale) }),
          el('p', { className: 'meta-line', text: t(stop.subtitle, locale) }),
          el('div', { className: 'sub-panel tabular-nums' }, [
            el('p', {
              className: 'meta-line',
              text: t(UI_LABELS.zionStopDistanceLabel, locale),
            }),
            el('p', {
              className: 'body-copy',
              text: `📏 ${t(stop.distanceFromVisitorCenter, locale)}`,
            }),
          ]),
          el('p', { className: 'body-copy', text: t(stop.boardingNote, locale) }),
          el('p', { className: 'secondary-copy tabular-nums', text: t(stop.winterNote, locale) }),
          el('div', { className: 'zion-inspector-links' }, [
            el('p', {
              className: 'section-kicker',
              text: t(UI_LABELS.zionStopTrailsHeading, locale),
            }),
            trailJumpChips.length > 0
              ? el('div', { className: 'wrap-rail' }, trailJumpChips)
              : el('p', {
                  className: 'secondary-copy',
                  text: t(UI_LABELS.zionStopNoTrails, locale),
                }),
          ]),
          el('div', { className: 'card-actions' }, [
            renderExternalMapsLink(
              stop.googleMapsUrl,
              `📍 ${t(UI_LABELS.openGoogleMaps, locale)}`,
              `📍 ${t(UI_LABELS.openGoogleMaps, locale)} · ${t(stop.name, locale)}`,
            ),
          ]),
        ],
      );
    }

    const trail = trailMap.get(state.selectedTrailId) ?? data.trails[0]!;
    const regionMeta = regionMap.get(trail.region);
    const trailBadges: HTMLElement[] = [
      renderDifficultyBadge(trail, locale),
      renderTrailStatusBadge(trail, locale),
    ];
    if (regionMeta) {
      trailBadges.push(
        el('span', {
          className: 'badge badge-region-zion',
          text: t(regionMeta.shortLabel, locale),
        }),
      );
    }
    if (trail.isOnPrintedGuide) {
      trailBadges.push(
        el('span', {
          className: 'badge',
          text: t(UI_LABELS.zionPrintedGuideBadge, locale),
        }),
      );
    }
    if (trail.tripPlanBadge) {
      trailBadges.push(
        el('span', {
          className: 'badge badge-amber',
          text: t(trail.tripPlanBadge, locale),
        }),
      );
    }
    if (trail.permitRequired) {
      trailBadges.push(
        el('span', {
          className: 'badge badge-warning',
          text: t(UI_LABELS.zionPermitRequiredBadge, locale),
        }),
      );
    }
    trailBadges.push(
      trail.petsAllowed
        ? el('span', {
            className: 'badge badge-sage',
            text: `🐾 ${t(UI_LABELS.petFriendly, locale)}`,
          })
        : el('span', {
            className: 'badge',
            text: t(UI_LABELS.noPets, locale),
          }),
    );
    if (trail.bikesAllowed) {
      trailBadges.push(
        el('span', {
          className: 'badge badge-sage',
          text: t(UI_LABELS.zionBikesOkBadge, locale),
        }),
      );
    }

    const connectedStops = trail.shuttleStopIds
      .map((sid) => stopMap.get(sid))
      .filter((st): st is ZionShuttleStopRecord => st !== undefined);

    const stopChips = connectedStops.map((st) => {
      const chip = el('button', {
        className: 'chip tabular-nums',
        text: `🚌 ${st.line === 'canyon' ? `Stop ${st.stopCode}` : st.stopCode} · ${st.name.en.replace(/\s*\(Stop \d+\)/, '').replace(/^Springdale Stop \d+ · /, '')}`,
        attrs: {
          type: 'button',
          'data-inspect-stop-id': st.id,
        },
      });
      chip.addEventListener('click', () => selectStop(st.id));
      return chip;
    });

    const safetyBannerTone =
      trail.status === 'closed' ? 'callout-banner hazard' : 'callout-banner warning';

    return el(
      'aside',
      {
        id: 'zion-map-inspector',
        className: 'editorial-card zion-map-inspector',
        attrs: {
          'aria-live': 'polite',
          'data-inspected-kind': 'trail',
          'data-inspected-id': trail.id,
        },
      },
      [
        el('p', {
          className: 'section-kicker',
          text: t(UI_LABELS.zionInspectorTrailKicker, locale),
        }),
        el('div', { className: 'badge-row' }, trailBadges),
        el('h3', { className: 'card-title', text: t(trail.name, locale) }),
        el('p', {
          className: 'meta-line tabular-nums',
          text: t(trail.statusBadge, locale),
        }),
        el('dl', { className: 'sub-panel zion-stats-grid tabular-nums' }, [
          el('div', { className: 'zion-stat-cell' }, [
            el('dt', { className: 'zion-stat-label', text: t(UI_LABELS.zionStatTrailhead, locale) }),
            el('dd', { className: 'zion-stat-value', text: t(trail.trailheadLabel, locale) }),
          ]),
          el('div', { className: 'zion-stat-cell' }, [
            el('dt', { className: 'zion-stat-label', text: t(UI_LABELS.zionStatDistance, locale) }),
            el('dd', { className: 'zion-stat-value', text: t(trail.roundTripDistance, locale) }),
          ]),
          el('div', { className: 'zion-stat-cell' }, [
            el('dt', { className: 'zion-stat-label', text: t(UI_LABELS.zionStatTime, locale) }),
            el('dd', { className: 'zion-stat-value', text: t(trail.averageTime, locale) }),
          ]),
          el('div', { className: 'zion-stat-cell' }, [
            el('dt', { className: 'zion-stat-label', text: t(UI_LABELS.zionStatElevation, locale) }),
            el('dd', { className: 'zion-stat-value', text: t(trail.elevationChange, locale) }),
          ]),
        ]),
        el('p', { className: 'body-copy', text: t(trail.summary, locale) }),
        el('div', { className: safetyBannerTone }, [
          el('p', {
            className: 'callout-kicker',
            text: `❄ ${t(UI_LABELS.zionWinterSafetyHeading, locale)}`,
          }),
          el('p', {
            className: 'body-copy tabular-nums',
            text: t(trail.winterAndSafetyNote, locale),
          }),
        ]),
        stopChips.length > 0
          ? el('div', { className: 'zion-inspector-links' }, [
              el('p', {
                className: 'section-kicker',
                text: t(UI_LABELS.zionTrailStopsHeading, locale),
              }),
              el('div', { className: 'wrap-rail' }, stopChips),
            ])
          : null,
        el('div', { className: 'card-actions' }, [
          renderExternalMapsLink(
            trail.googleMapsUrl,
            `📍 ${t(UI_LABELS.openGoogleMaps, locale)}`,
            `📍 ${t(UI_LABELS.openGoogleMaps, locale)} · ${t(trail.name, locale)}`,
          ),
        ]),
      ],
    );
  };

  const mapWorkspace = el('div', { className: 'zion-map-workspace' }, [
    mapStageCard,
    renderInspectorCard(),
  ]);

  // ============================================================================
  // Interactive Trail Explorer Directory (Search + Region + Difficulty + Quick Filters)
  // ============================================================================
  const searchInput = el('input', {
    id: 'zion-trail-search',
    className: 'text-input',
    attrs: {
      type: 'search',
      value: state.search,
      placeholder: t(UI_LABELS.zionSearchPlaceholder, locale),
      'aria-label': t(UI_LABELS.zionSearchPlaceholder, locale),
    },
  });
  searchInput.value = state.search;

  const clearBtn = el('button', {
    id: 'zion-trail-clear',
    className: 'btn',
    text: t(UI_LABELS.clearSearch, locale),
    attrs: { type: 'button' },
  });
  clearBtn.addEventListener('click', () => {
    state.search = '';
    state.regionFilter = 'all';
    state.difficultyFilter = 'all';
    state.quickFilter = 'all';
    onStateChange();
  });

  const regionFilterSpecs: readonly { readonly id: ZionMapRegionId | 'all'; readonly text: string }[] =
    [
      { id: 'all', text: t(UI_LABELS.zionFilterRegionAll, locale) },
      ...data.regions.map((r) => ({ id: r.id, text: t(r.shortLabel, locale) })),
    ];

  const regionChips = regionFilterSpecs.map((spec) => {
    const chip = el('button', {
      id: `zion-filter-region-${spec.id}`,
      className: 'chip',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.regionFilter === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.regionFilter = spec.id;
      if (spec.id !== 'all') {
        const reg = regionMap.get(spec.id);
        if (reg) {
          state.activeZone = reg.primaryZone;
          state.zoomIndex = 0;
          state.panCenterX = null;
          state.panCenterY = null;
        }
      }
      onStateChange();
    });
    return chip;
  });

  const diffSpecs: readonly { readonly id: ZionTrailDifficulty | 'all'; readonly text: string }[] = [
    { id: 'all', text: t(UI_LABELS.zionFilterDiffAll, locale) },
    { id: 'easy', text: t(UI_LABELS.zionDifficultyEasy, locale) },
    { id: 'moderate', text: t(UI_LABELS.zionDifficultyModerate, locale) },
    { id: 'strenuous', text: t(UI_LABELS.zionDifficultyStrenuous, locale) },
  ];

  const diffChips = diffSpecs.map((spec) => {
    const chip = el('button', {
      id: `zion-filter-diff-${spec.id}`,
      className: 'chip',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.difficultyFilter === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.difficultyFilter = spec.id;
      onStateChange();
    });
    return chip;
  });

  const quickSpecs: readonly { readonly id: ZionQuickFilterId; readonly text: string }[] = [
    { id: 'all', text: t(UI_LABELS.zionFilterQuickAll, locale) },
    { id: 'brochure', text: t(UI_LABELS.zionFilterQuickBrochure, locale) },
    { id: 'trip', text: t(UI_LABELS.zionFilterQuickTrip, locale) },
    { id: 'open', text: t(UI_LABELS.zionFilterQuickOpen, locale) },
    { id: 'pets', text: t(UI_LABELS.zionFilterQuickPets, locale) },
    { id: 'alerts', text: t(UI_LABELS.zionFilterQuickAlerts, locale) },
  ];

  const quickChips = quickSpecs.map((spec) => {
    const chip = el('button', {
      id: `zion-filter-quick-${spec.id}`,
      className: 'chip tabular-nums',
      text: spec.text,
      attrs: {
        type: 'button',
        'aria-pressed': String(state.quickFilter === spec.id),
      },
    });
    chip.addEventListener('click', () => {
      state.quickFilter = spec.id;
      onStateChange();
    });
    return chip;
  });

  const resultCountLine = el('p', {
    id: 'zion-trail-result-count',
    className: 'meta-line tabular-nums',
  });
  const cardsContainer = el('div', {
    id: 'zion-trail-cards-grid',
    className: 'cards-grid two-col',
  });

  const renderTrailCards = (): void => {
    const matchedTrails = data.trails.filter((tr) => matchesTrailDirectoryFilters(tr, state));
    resultCountLine.textContent =
      locale === 'zh-TW'
        ? `顯示 ${matchedTrails.length} / ${data.trails.length} 條步道`
        : `Showing ${matchedTrails.length} of ${data.trails.length} trails`;

    if (matchedTrails.length === 0) {
      cardsContainer.replaceChildren(
        el('div', { className: 'editorial-card sandstone' }, [
          el('p', { className: 'body-copy', text: t(UI_LABELS.zionNoMatchingTrails, locale) }),
        ]),
      );
      return;
    }

    const cards = matchedTrails.map((tr) => {
      const reg = regionMap.get(tr.region);
      const isSelected = state.selectedKind === 'trail' && state.selectedTrailId === tr.id;
      const badges: HTMLElement[] = [
        renderDifficultyBadge(tr, locale),
        renderTrailStatusBadge(tr, locale),
      ];
      if (reg) {
        badges.push(
          el('span', { className: 'badge badge-region-zion', text: t(reg.shortLabel, locale) }),
        );
      }
      if (tr.isOnPrintedGuide) {
        badges.push(
          el('span', { className: 'badge', text: t(UI_LABELS.zionPrintedGuideBadge, locale) }),
        );
      }
      if (tr.tripPlanBadge) {
        badges.push(
          el('span', { className: 'badge badge-amber', text: t(tr.tripPlanBadge, locale) }),
        );
      }
      if (tr.petsAllowed) {
        badges.push(
          el('span', {
            className: 'badge badge-sage',
            text: `🐾 ${t(UI_LABELS.petFriendly, locale)}`,
          }),
        );
      }
      if (tr.permitRequired) {
        badges.push(
          el('span', {
            className: 'badge badge-warning',
            text: t(UI_LABELS.zionPermitRequiredBadge, locale),
          }),
        );
      }

      const showOnMapBtn = el('button', {
        id: `zion-focus-trail-${tr.id}`,
        className: isSelected ? 'btn btn-sage' : 'btn',
        text: isSelected
          ? t(UI_LABELS.zionSelectedOnMapBtn, locale)
          : t(UI_LABELS.zionShowOnMapBtn, locale),
        attrs: {
          type: 'button',
          'data-show-on-map': tr.id,
          'aria-pressed': String(isSelected),
        },
      });
      showOnMapBtn.addEventListener('click', () =>
        selectTrail(tr.id, { scrollMapIntoView: true }),
      );

      return el(
        'article',
        {
          className: 'editorial-card',
          attrs: {
            'data-zion-trail-card': tr.id,
            'data-selected': String(isSelected),
          },
        },
        [
          el('div', { className: 'badge-row' }, badges),
          el('h4', { className: 'card-title', text: t(tr.name, locale) }),
          el('p', {
            className: 'meta-line tabular-nums',
            text: `${t(tr.trailheadLabel, locale)} · ${t(tr.roundTripDistance, locale)} · ${t(tr.averageTime, locale)} · ↑ ${t(tr.elevationChange, locale)}`,
          }),
          el('p', { className: 'body-copy', text: t(tr.summary, locale) }),
          el('p', {
            className: 'secondary-copy tabular-nums',
            text: `❄ ${t(tr.winterAndSafetyNote, locale)}`,
          }),
          el('div', { className: 'card-actions' }, [
            showOnMapBtn,
            renderExternalMapsLink(
              tr.googleMapsUrl,
              `📍 ${t(UI_LABELS.openGoogleMaps, locale)}`,
              `📍 ${t(UI_LABELS.openGoogleMaps, locale)} · ${t(tr.name, locale)}`,
            ),
          ]),
        ],
      );
    });

    cardsContainer.replaceChildren(...cards);
  };

  searchInput.addEventListener('input', () => {
    state.search = searchInput.value;
    renderTrailCards();
  });

  renderTrailCards();

  const directoryFilterCard = el('section', { className: 'editorial-card sandstone' }, [
    el('p', { className: 'section-kicker', text: t(UI_LABELS.zionDirectoryKicker, locale) }),
    el('h3', { className: 'section-heading', text: t(UI_LABELS.zionDirectoryTitle, locale) }),
    el('div', { className: 'search-bar' }, [searchInput, clearBtn]),
    el(
      'div',
      {
        className: 'wrap-rail',
        attrs: { role: 'group', 'aria-label': t(UI_LABELS.zionFilterRegionAria, locale) },
      },
      regionChips,
    ),
    el(
      'div',
      {
        className: 'wrap-rail',
        attrs: { role: 'group', 'aria-label': t(UI_LABELS.zionFilterDiffAria, locale) },
      },
      diffChips,
    ),
    el(
      'div',
      {
        className: 'wrap-rail',
        attrs: { role: 'group', 'aria-label': t(UI_LABELS.zionFilterQuickAria, locale) },
      },
      quickChips,
    ),
    resultCountLine,
  ]);

  // ============================================================================
  // Bottom Reference Cards: Shuttle Operations + Permits & 24-Hr Emergency
  // ============================================================================
  const shuttleRefCard = el('section', { className: 'editorial-card' }, [
    el('p', { className: 'section-kicker', text: t(UI_LABELS.zionShuttleRefKicker, locale) }),
    el('h3', { className: 'card-title', text: t(UI_LABELS.zionShuttleRefTitle, locale) }),
    el(
      'div',
      { className: 'divider-list' },
      data.shuttleScheduleWindows.map((win) =>
        el('div', { className: 'divider-item' }, [
          el('div', { className: 'badge-row' }, [
            el('span', { className: 'badge badge-time tabular-nums', text: t(win.dateWindow, locale) }),
            el('span', { className: 'badge badge-sage', text: t(win.modeBadge, locale) }),
          ]),
          el('p', { className: 'body-copy tabular-nums', text: t(win.summary, locale) }),
        ]),
      ),
    ),
    el('div', { className: 'callout-banner warning' }, [
      el('p', {
        className: 'body-copy tabular-nums',
        text: `⏰ ${t(data.shuttleLastBusWarning, locale)}`,
      }),
    ]),
  ]);

  const emergencyRefCard = el('section', { className: 'editorial-card' }, [
    el('p', { className: 'section-kicker', text: t(UI_LABELS.zionEmergencyKicker, locale) }),
    el('h3', { className: 'card-title', text: t(UI_LABELS.zionEmergencyTitle, locale) }),
    el(
      'div',
      { className: 'divider-list' },
      data.safetyAndPermitRules.map((rule) =>
        el('div', { className: 'divider-item' }, [
          el('div', { className: 'badge-row' }, [
            el('span', { className: 'badge badge-warning', text: t(rule.badge, locale) }),
          ]),
          el('h4', { className: 'card-title', text: t(rule.title, locale) }),
          el('p', { className: 'secondary-copy', text: t(rule.detail, locale) }),
        ]),
      ),
    ),
    el('div', { className: 'callout-banner hazard' }, [
      el('p', {
        className: 'callout-kicker',
        text: t(UI_LABELS.zionEmergencyCalloutKicker, locale),
      }),
      el(
        'div',
        { className: 'divider-list' },
        data.emergencyContacts.map((contact) => {
          const actions: HTMLElement[] = [];
          if (contact.phone) {
            actions.push(
              el('a', {
                className: 'btn tabular-nums',
                text: `📞 ${t(UI_LABELS.callVenue, locale)} ${contact.phone}`,
                attrs: {
                  href:
                    contact.phone === '911' ? 'tel:911' : normalizePhoneHref(contact.phone),
                  target: '_blank',
                  rel: 'noopener noreferrer',
                },
              }),
            );
          }
          if (contact.googleMapsUrl) {
            actions.push(
              renderExternalMapsLink(
                contact.googleMapsUrl,
                `📍 ${t(UI_LABELS.openGoogleMaps, locale)}`,
                `📍 ${t(UI_LABELS.openGoogleMaps, locale)} · ${t(contact.title, locale)}`,
              ),
            );
          }
          return el('div', { className: 'divider-item' }, [
            el('strong', { className: 'body-copy tabular-nums', text: t(contact.title, locale) }),
            el('p', { className: 'secondary-copy tabular-nums', text: t(contact.detail, locale) }),
            actions.length > 0 ? el('div', { className: 'card-actions' }, actions) : null,
          ]);
        }),
      ),
    ]),
  ]);

  const referenceGrid = el('div', { className: 'cards-grid two-col' }, [
    shuttleRefCard,
    emergencyRefCard,
  ]);

  return el('div', { className: 'view-stack', id: 'panel-zion-trail-map' }, [
    backRow,
    heroCard,
    mapWorkspace,
    directoryFilterCard,
    cardsContainer,
    referenceGrid,
  ]);
}
