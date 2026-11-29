import type { Place } from '../types/index.ts';
import { placesVegas } from './places-vegas.ts';
import { placesZionSonoma } from './places-zion-sonoma.ts';

export const places: readonly Place[] = [...placesVegas, ...placesZionSonoma];

export const placesById: ReadonlyMap<string, Place> = new Map(
  places.map((place) => [place.id, place]),
);

export function getPlaceById(placeId: string): Place | undefined {
  return placesById.get(placeId);
}

export { placesVegas, placesZionSonoma };
