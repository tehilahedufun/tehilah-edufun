export const BASE_PRICE_NGN = Number(import.meta.env?.VITE_SUBSCRIPTION_PRICE_NGN || 6000);
export const NGN_PER_USD = Number(import.meta.env?.VITE_NGN_PER_USD || 1500);

export function formatNaira(amount: number = BASE_PRICE_NGN): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function getUsdEquivalent(amountNgn: number = BASE_PRICE_NGN, rate: number = NGN_PER_USD): number {
  const safeRate = rate > 0 ? rate : 1500;
  return Number((amountNgn / safeRate).toFixed(2));
}

export function formatUsd(amountUsd: number): string {
  return `$${amountUsd.toFixed(2)} USD`;
}

export function formatDualPrice(amountNgn: number = BASE_PRICE_NGN, rate: number = NGN_PER_USD): {
  ngn: string;
  usd: string;
  combined: string;
  rateNote: string;
} {
  const ngn = formatNaira(amountNgn);
  const usdNum = getUsdEquivalent(amountNgn, rate);
  const usd = formatUsd(usdNum);
  return {
    ngn,
    usd,
    combined: `${ngn} (≈ ${usd})`,
    rateNote: `Indicative conversion at ₦${rate.toLocaleString('en-NG')} = $1 USD`,
  };
}
