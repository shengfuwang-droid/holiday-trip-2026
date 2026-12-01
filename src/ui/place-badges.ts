import type { Locale, Place, PlaceTag } from '../types/index.ts';
import { UI_LABELS, t } from '../utils/index.ts';
import { el, normalizePhoneHref } from './dom.ts';

export const WYNN_ENCORE_PLACE_IDS: ReadonlySet<string> = new Set([
  'wynn-encore-las-vegas',
  'awakening-wynn-theater',
  'the-spa-at-wynn-and-encore',
  'sw-steakhouse',
  'tableau-wynn',
  'jardin-encore',
  'terrace-pointe-cafe-wynn',
  'caffe-al-teatro-wynn',
  'espresso-encore',
  'tower-suites-bar-wynn',
  'urth-caffe-wynn',
  'mizumi-wynn',
  'pisces-bar-and-seafare-wynn',
  'wing-lei-wynn',
  'sinatra-encore',
]);

export function isWynnOrEncorePlace(place: Place): boolean {
  return WYNN_ENCORE_PLACE_IDS.has(place.id);
}

export function renderRegionBadge(place: Place, locale: Locale): HTMLElement {
  if (place.region === 'las-vegas') {
    const label = isWynnOrEncorePlace(place)
      ? t(UI_LABELS.regionVegasWynn, locale)
      : t(UI_LABELS.regionVegas, locale);
    return el('span', { className: 'badge badge-region-vegas', text: label });
  }
  if (place.region === 'zion-utah') {
    return el('span', {
      className: 'badge badge-region-zion',
      text: t(UI_LABELS.regionZion, locale),
    });
  }
  if (place.region === 'page-az') {
    return el('span', {
      className: 'badge badge-region-page',
      text: t(UI_LABELS.regionPage, locale),
    });
  }
  if (place.region === 'sonoma-ca') {
    return el('span', {
      className: 'badge badge-region-sonoma',
      text: t(UI_LABELS.regionSonoma, locale),
    });
  }
  return el('span', {
    className: 'badge badge-region-bay',
    text: t(UI_LABELS.regionBayAirports, locale),
  });
}

export function renderOperationalStatusBadge(
  place: Place,
  locale: Locale,
): HTMLElement | null {
  if (place.operationalStatus === 'open') {
    return null;
  }
  if (place.operationalStatus === 'permanently-closed') {
    const text = place.statusBadge
      ? t(place.statusBadge, locale)
      : `⛔ ${t(UI_LABELS.venuePermClosed, locale)}`;
    return el('span', { className: 'badge badge-closed', text });
  }
  if (place.operationalStatus === 'seasonal-closed') {
    const text = place.statusBadge
      ? t(place.statusBadge, locale)
      : `❄ ${t(UI_LABELS.venueSeasonalClosed, locale)}`;
    return el('span', { className: 'badge badge-closed', text });
  }
  const text = place.statusBadge
    ? t(place.statusBadge, locale)
    : `⚠ ${t(UI_LABELS.venueHolidayWarning, locale)}`;
  return el('span', { className: 'badge badge-warning', text });
}

export function renderPlaceTagBadges(place: Place, locale: Locale): HTMLElement[] {
  const badges: HTMLElement[] = [];
  const tagMap: Partial<Record<PlaceTag, { text: string; cls: string }>> = {
    'smoke-free': { text: `🌿 ${t(UI_LABELS.smokeFreeRoute, locale)}`, cls: 'badge badge-sage' },
    'stroller-friendly': {
      text: `👶 ${t(UI_LABELS.strollerFriendly, locale)}`,
      cls: 'badge badge-sage',
    },
    'not-stroller-friendly': {
      text: `⚠ ${t(UI_LABELS.notStrollerFriendly, locale)}`,
      cls: 'badge badge-warning',
    },
    'senior-friendly': {
      text: `🦯 ${t(UI_LABELS.seniorFriendly, locale)}`,
      cls: 'badge badge-sage',
    },
    'kid-friendly': { text: t(UI_LABELS.kidFriendly, locale), cls: 'badge' },
    'pet-friendly': { text: `🐾 ${t(UI_LABELS.petFriendly, locale)}`, cls: 'badge badge-sage' },
    'no-pets': { text: t(UI_LABELS.noPets, locale), cls: 'badge' },
    'bilt-credit-eligible': {
      text: `✦ ${t(UI_LABELS.biltEligible, locale)}`,
      cls: 'badge badge-sage',
    },
    'bilt-credit-excluded': {
      text: t(UI_LABELS.biltExcluded, locale),
      cls: 'badge badge-warning',
    },
    'phone-booking-7-guests': {
      text: `📞 ${t(UI_LABELS.phoneBooking7, locale)}`,
      cls: 'badge badge-warning',
    },
    'free-admission': { text: t(UI_LABELS.freeAdmission, locale), cls: 'badge' },
  };

  for (const tag of place.tags) {
    const mapped = tagMap[tag];
    if (mapped) {
      badges.push(el('span', { className: mapped.cls, text: mapped.text }));
    }
  }
  return badges;
}

export interface GoogleMapsButtonOptions {
  readonly compact?: boolean;
  readonly extraClassName?: string;
}

export function renderGoogleMapsButton(
  place: Place,
  locale: Locale,
  customLabel?: string,
  options?: GoogleMapsButtonOptions,
): HTMLAnchorElement {
  const label =
    customLabel ?? `📍 ${t(UI_LABELS.openGoogleMaps, locale)} · ${t(place.name, locale)}`;
  const defaultVisible = options?.compact
    ? `📍 ${t(UI_LABELS.calendarMapsShort, locale)}`
    : `📍 ${t(UI_LABELS.openGoogleMaps, locale)}`;
  const shortVisible = customLabel ?? defaultVisible;
  const className = options?.extraClassName
    ? `btn btn-maps ${options.extraClassName}`
    : 'btn btn-maps';
  return el('a', {
    className,
    text: shortVisible,
    attrs: {
      href: place.googleMapsUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': label,
    },
  });
}

export function renderPhoneButton(phone: string, locale: Locale): HTMLAnchorElement {
  return el('a', {
    className: 'btn tabular-nums',
    text: `📞 ${t(UI_LABELS.callVenue, locale)} ${phone}`,
    attrs: {
      href: normalizePhoneHref(phone),
      target: '_blank',
      rel: 'noopener noreferrer',
    },
  });
}

export function renderCouplesOnlyBadge(locale: Locale): HTMLSpanElement {
  return el('span', {
    className: 'badge badge-amber tabular-nums',
    text: t(UI_LABELS.sfAmberOnlyBadge, locale),
  });
}
