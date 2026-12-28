import ar from './seedlings.ar.json';
import en from './seedlings.en.json';
import type { CityId, Climate, MapPoint, PlaceId, PlantType, Seedling, Water } from './types';

export const CITY_IDS: CityId[] = ['riyadh', 'jeddah', 'abha', 'dammam', 'buraydah', 'taif'];
export const PLACE_IDS: PlaceId[] = ['pot', 'farm', 'natural'];
export const WATER_LEVELS: Water[] = [1, 2, 3];
export const PLANT_TYPES: PlantType[] = ['tree', 'shrub', 'herb', 'palm'];

const cityData = Object.values(en.cities);
export const CITIES = Object.fromEntries(
  CITY_IDS.map((id, i) => [id, cityData[i] as MapPoint & { climate: Climate }]),
) as Record<CityId, MapPoint & { climate: Climate }>;

const cityByEnglishName = Object.fromEntries(Object.keys(en.cities).map((n, i) => [n, CITY_IDS[i]]));
const both = (a: string, e: string) => ({ ar: a, en: e });

export const SEED_SEEDLINGS: Seedling[] = en.seedlings.map((e, i) => {
  const a = ar.seedlings[i];
  return {
    id: String(e.id),
    name: both(a.name, e.name),
    type: e.type as PlantType,
    city: cityByEnglishName[e.city],
    quantity: e.quantity,
    places: e.places as PlaceId[],
    water: e.water as Water,
    climateFit: e.climateFit as Climate[],
    soil: both(a.soil, e.soil),
    climate: both(a.climate, e.climate),
    irrigation: both(a.irrigation, e.irrigation),
    season: both(a.season, e.season),
    description: both(a.description, e.description),
    leafColor: e.leafColor,
    tintColor: e.tintColor,
    photos: [],
    createdAt: '2026-01-01T00:00:00.000Z',
  };
});
