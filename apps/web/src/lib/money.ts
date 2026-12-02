/**
 * Formats integer kobo into standard Nigerian Naira display string.
 * Example: 1850000 kobo -> "₦18,500"
 * Example: 2450050 kobo -> "₦24,500.50"
 * Example: 0 kobo -> "₦0"
 * 
 * Note: Server values are always integer kobo. Authoritative calculations
 * must happen on the server only.
 */
export function formatKoboToNaira(kobo: number | bigint): string {
  const numericKobo = typeof kobo === 'bigint' ? Number(kobo) : kobo;

  if (isNaN(numericKobo) || numericKobo < 0) {
    return '₦0';
  }

  const naira = numericKobo / 100;
  const hasKoboFractions = numericKobo % 100 !== 0;

  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: hasKoboFractions ? 2 : 0,
    maximumFractionDigits: 2,
  })
    .format(naira)
    .replace('NGN', '₦');
}

/**
 * Parses user input in Naira into integer kobo for sending to server.
 * Example: "18500" or "18,500" -> 1850000
 */
export function nairaToKobo(nairaInput: string | number): number {
  if (typeof nairaInput === 'number') {
    return Math.round(nairaInput * 100);
  }

  const cleaned = nairaInput.replace(/[^0-9.]/g, '');
  const parsed = parseFloat(cleaned);
  if (isNaN(parsed) || parsed < 0) {
    return 0;
  }
  return Math.round(parsed * 100);
}
