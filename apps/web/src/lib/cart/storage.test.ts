import { describe, expect, it } from 'vitest';
import { parseCartPayload } from './storage';

const ID_A = '11111111-1111-4111-8111-111111111111';
const ID_B = '22222222-2222-4222-8222-222222222222';

describe('parseCartPayload', () => {
  it('parses valid productId + quantity pairs only', () => {
    const raw = JSON.stringify([
      { productId: ID_A, quantity: 2 },
      { productId: ID_B, quantity: 1 },
    ]);
    expect(parseCartPayload(raw)).toEqual([
      { productId: ID_A, quantity: 2 },
      { productId: ID_B, quantity: 1 },
    ]);
  });

  it('rejects malformed JSON or invalid UUIDs', () => {
    expect(parseCartPayload('not-json')).toEqual([]);
    expect(
      parseCartPayload(JSON.stringify([{ productId: 'bad', quantity: 1 }])),
    ).toEqual([]);
    expect(
      parseCartPayload(JSON.stringify([{ productId: ID_A, quantity: 0 }])),
    ).toEqual([]);
  });

  it('merges duplicate product IDs and caps quantity at 99', () => {
    const raw = JSON.stringify([
      { productId: ID_A, quantity: 60 },
      { productId: ID_A, quantity: 50 },
    ]);
    expect(parseCartPayload(raw)).toEqual([{ productId: ID_A, quantity: 99 }]);
  });
});
