import type { Animal, Field, Staff } from '@src/api/types';

/**
 * Static, predictable data for mocked UI tests.
 * Values are chosen so expected totals are easy to verify by hand:
 * 2 fields, 12.5 + 7.5 = 20.0 ha, 1 staff member, 3 + 2 = 5 animals.
 */
export const farmMock = {
  fields: [
    { id: 101, userId: 1, name: 'North Meadow', area: 12.5 },
    { id: 102, userId: 1, name: 'Old Orchard', area: 7.5 },
  ] satisfies Field[],
  staff: [{ id: 201, userId: 1, name: 'Jan', surname: 'Kowalski', age: 41 }] satisfies Staff[],
  animals: [
    { id: 301, userId: 1, type: 'cow', amount: 3, fieldId: 101 },
    { id: 302, userId: 1, type: 'sheep', amount: 2, fieldId: null },
  ] satisfies Animal[],
};
