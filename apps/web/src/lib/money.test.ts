import { describe, it, expect } from 'vitest';
import { formatKoboToNaira, nairaToKobo } from './money';

describe('formatKoboToNaira', () => {
  it('formats whole naira amounts correctly without unnecessary decimals', () => {
    expect(formatKoboToNaira(1850000)).toBe('₦18,500');
    expect(formatKoboToNaira(3200000)).toBe('₦32,000');
    expect(formatKoboToNaira(7800000)).toBe('₦78,000');
  });

  it('formats amounts with kobo cents with two decimal places', () => {
    expect(formatKoboToNaira(1850050)).toBe('₦18,500.50');
  });

  it('handles 0 and edge cases safely', () => {
    expect(formatKoboToNaira(0)).toBe('₦0');
    expect(formatKoboToNaira(-100)).toBe('₦0');
  });

  it('handles bigint values', () => {
    expect(formatKoboToNaira(BigInt(1850000))).toBe('₦18,500');
  });
});

describe('nairaToKobo', () => {
  it('converts string input to integer kobo', () => {
    expect(nairaToKobo('18500')).toBe(1850000);
    expect(nairaToKobo('₦18,500')).toBe(1850000);
    expect(nairaToKobo('18500.50')).toBe(1850050);
  });
});
