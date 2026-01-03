type MidSpread = {
  mid: number;
  spread: number;
};

export function calculateMidAndSpread(bestBid: number, bestAsk: number): MidSpread {
  const mid = (bestBid + bestAsk) / 2;
  const spread = ((bestAsk - bestBid) / mid) * 100;

  return { mid, spread };
}

export function movingAverage(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}
