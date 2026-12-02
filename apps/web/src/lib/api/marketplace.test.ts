import { describe, expect, it } from 'vitest';
import { formatConditionLabel, isValidUuid } from './marketplace';

describe('marketplace helpers', () => {
  it('formats product conditions cleanly', () => {
    expect(formatConditionLabel('new')).toBe('New');
    expect(formatConditionLabel('like_new')).toBe('Like new');
    expect(formatConditionLabel('good')).toBe('Good');
    expect(formatConditionLabel('fair')).toBe('Fair');
    expect(formatConditionLabel(null)).toBe('Used');
  });

  it('validates UUIDs before querying public_products', () => {
    expect(isValidUuid('30000000-0000-4000-8000-000000000001')).toBe(true);
    expect(isValidUuid('not-a-uuid')).toBe(false);
    expect(isValidUuid('')).toBe(false);
  });
});
