import { describe, expect, it } from 'vitest';
import { SEED_SEEDLINGS as items } from './catalog';
import { filterSeedlings, matchRange, readFilters, recommend, searchSeedlings, toQuery, validateRequest, validateSeedling } from './logic';

const none = { q: '', city: '', place: '', water: '' } as const;

describe('seed data', () => {
  it('matches the design totals', () => {
    expect(items).toHaveLength(8);
    expect(items.reduce((a, s) => a + s.quantity, 0)).toBe(220);
    expect(new Set(items.map((s) => s.city)).size).toBe(6);
  });
});

describe('filters', () => {
  it('combines city and place', () => {
    expect(filterSeedlings(items, { ...none, city: 'jeddah', place: 'pot' }).map((s) => s.name.en)).toEqual(['Basil']);
  });
  it('ignores hamza spelling in Arabic search', () => {
    expect(filterSeedlings(items, { ...none, q: 'اراك' })).toHaveLength(1);
  });
  it('round-trips through the URL and drops unknown values', () => {
    expect(toQuery({ q: '', city: 'abha', water: 1 })).toBe('?city=abha&water=1');
    expect(readFilters(new URLSearchParams('city=mars&water=9&place=pot'))).toEqual({ ...none, place: 'pot' });
  });
});

describe('header search', () => {
  it('matches either language and can narrow by type', () => {
    expect(searchSeedlings(items, 'basil', '').map((s) => s.name.ar)).toEqual(['ريحان']);
    expect(searchSeedlings(items, 'ريح', 'tree')).toEqual([]);
  });
  it('puts names that start with the query first', () => {
    expect(searchSeedlings(items, 'ل', '')[0].name.ar).toBe('ليمون');
  });
  it('marks the matched letters in the original spelling', () => {
    expect(matchRange('أراك', 'ارا')).toEqual([0, 3]);
    expect(matchRange('سِدْر', 'سدر')).toEqual([0, 5]);
    expect(matchRange('سدر', 'طلح')).toBeNull();
  });
});

describe('recommend', () => {
  it('respects place, water and climate, same city first', () => {
    const r = recommend(items, 'riyadh', 'farm', 1);
    expect(r.map((s) => s.name.en)).toEqual(['Sidr', 'Acacia', 'Arak']);
  });
  it('can return nothing', () => {
    expect(recommend(items, 'abha', 'natural', 1).every((s) => s.climateFit.includes('cool'))).toBe(true);
  });
});

describe('validation', () => {
  it('limits the requested quantity to what is available', () => {
    expect(validateRequest({ name: 'a', quantity: '9', message: 'hi' }, 8)).toEqual({ quantity: true });
    expect(validateRequest({ name: 'a', quantity: '8', message: 'hi' }, 8)).toEqual({});
  });
  it('flags every required field on an empty listing', () => {
    const e = validateSeedling({ name: '', type: '', quantity: '1.5', city: '', place: '', water: '', notes: '', photos: [], location: null });
    expect(Object.keys(e)).toHaveLength(8);
  });
});
