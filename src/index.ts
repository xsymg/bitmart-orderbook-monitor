import { fetchOrderBookSnapshot } from "./api/restClient";
import { connectBookTicker, OnBookTickerUpdate } from "./api/wsClient";
import { calculateMidAndSpread, movingAverage } from "./core/calculator";
import { initRedis, storeSpread, getSpreads } from "./redis";
import { log } from "./utils";

const SYMBOL = "BTC_USDT";

async function refreshOrderBookSnapshot() {
  try {
    const snapshot = await fetchOrderBookSnapshot(SYMBOL);
    const { mid, spread } = calculateMidAndSpread(snapshot.bestBid, snapshot.bestAsk);

    await storeSpread(spread);
    log(`REST mid=${mid.toFixed(2)} spread=${spread.toFixed(6)}%`);
  } catch (err) {
    console.error("REST error", err);
  }
}

// WS updates
const onBookTicketUpdate: OnBookTickerUpdate = async ({ bestBid, bestAsk, lastPrice }) => {
  const { mid, spread } = calculateMidAndSpread(bestBid, bestAsk);
  await storeSpread(spread);

  log(`WS lastPrice=${lastPrice} mid=${mid.toFixed(2)} spread=${spread.toFixed(6)}%`);
};

const displayAverageSpread = async () => {
  const spreads = await getSpreads();
  const avg = movingAverage(spreads);

  log(`Average spread(1m) = ${avg.toFixed(6)}%`);
};

const initApp = async () => {
  // Redis storage initialization
  initRedis();

  // Calculating average spread once in 1min
  setInterval(displayAverageSpread, 60_000);

  // REST - Fetching order book data
  refreshOrderBookSnapshot();
  setInterval(refreshOrderBookSnapshot, 60_000);

  // WS - Setting up realtime order book updates
  connectBookTicker(SYMBOL, onBookTicketUpdate);
};

initApp();
