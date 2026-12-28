export type Lang = 'ar' | 'en';
export type PlaceId = 'pot' | 'farm' | 'natural';
export type CityId = 'riyadh' | 'jeddah' | 'abha' | 'dammam' | 'buraydah' | 'taif';
export type PlantType = 'tree' | 'shrub' | 'herb' | 'palm';
export type Climate = 'dry' | 'humid' | 'cool';
export type Water = 1 | 2 | 3;

export type Localized = Record<Lang, string>;
/** Position on the drawn map, 0–100. Whole numbers only, so it stays approximate. */
export interface MapPoint { x: number; y: number }

export interface Seedling {
  id: string;
  name: Localized;
  type: PlantType;
  city: CityId;
  quantity: number;
  places: PlaceId[];
  water: Water;
  climateFit: Climate[];
  /** Missing on listings added by the user. */
  soil?: Localized;
  climate?: Localized;
  irrigation?: Localized;
  season?: Localized;
  description?: Localized;
  leafColor: string;
  tintColor: string;
  photos: string[];
  location?: MapPoint;
  createdAt: string;
}

export interface SeedlingRequest {
  id: string;
  seedlingId: string;
  name: string;
  quantity: number;
  message: string;
  createdAt: string;
}

export interface Filters { q: string; city: CityId | ''; place: PlaceId | ''; water: Water | '' }
