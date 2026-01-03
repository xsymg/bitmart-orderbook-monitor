import axios from "axios";

const BASE_URL = "https://api-cloud.bitmart.com/spot/quotation/v3/ticker";

export async function fetchOrderBookSnapshot(symbol: string) {
  const res = await axios.get(`${BASE_URL}`, {
    params: {
      symbol,
    },
  });

  const bestBid = parseFloat(res.data.data.bid_px);
  const bestAsk = parseFloat(res.data.data.ask_px);

  return { bestBid, bestAsk };
}
