import type { LocalizedText } from './common.ts';

export type PlaceCategory =
  | 'hotel'
  | 'transit'
  | 'show'
  | 'tour'
  | 'activity'
  | 'spa'
  | 'dining'
  | 'grocery'
  | 'winery';

export type PlaceRegion =
  | 'las-vegas'
  | 'airports'
  | 'page-az'
  | 'zion-utah'
  | 'sonoma-ca';

export type VenueOperationalStatus =
  | 'open'
  | 'permanently-closed'
  | 'seasonal-closed'
  | 'holiday-schedule-warning';

export type PlaceTag =
  | 'smoke-free'
  | 'stroller-friendly'
  | 'not-stroller-friendly'
  | 'senior-friendly'
  | 'kid-friendly'
  | 'pet-friendly'
  | 'no-pets'
  | 'indoor'
  | 'outdoor'
  | 'bilt-credit-eligible'
  | 'bilt-credit-excluded'
  | 'reservation-required'
  | 'walk-in-friendly'
  | 'phone-booking-7-guests'
  | 'free-admission';

export type SourceTabId = 't.0' | 't.il0qhttz33gs';

export interface GeoCoordinates {
  readonly lat: number;
  readonly lng: number;
}

export interface Place {
  readonly id: string;
  readonly name: LocalizedText;
  readonly category: PlaceCategory;
  readonly region: PlaceRegion;
  readonly subArea: LocalizedText;
  readonly address: string;
  readonly plusCode?: string;
  readonly coordinates?: GeoCoordinates;
  readonly googleMapsUrl: string;
  readonly appleMapsHazardWarning?: LocalizedText;
  readonly smokeFreeRouteNote?: LocalizedText;
  readonly accessAndStrollerNote: LocalizedText;
  readonly petPolicyNote?: LocalizedText;
  readonly operationalStatus: VenueOperationalStatus;
  readonly statusBadge?: LocalizedText;
  readonly statusSummary: LocalizedText;
  readonly websiteUrl: string | null;
  readonly phone: string | null;
  readonly sourceTabs: readonly SourceTabId[];
  readonly tags: readonly PlaceTag[];
  readonly vaultRefIds?: readonly string[];
}
