import WebSocket from "ws";

export type BookTickerUpdate = {
  lastPrice: number;
  bestBid: number;
  bestAsk: number;
};

export type OnBookTickerUpdate = (data: BookTickerUpdate) => void;

export function connectBookTicker(symbol: string, onUpdate: OnBookTickerUpdate) {
  const ws = new WebSocket("wss://ws-manager-compress.bitmart.com/api?protocol=1.1");

  ws.on("open", () => {
    console.log(`[${new Date().toISOString()}] Connected to BitMart WS`);

    ws.send(
      JSON.stringify({
        op: "subscribe",
        args: [`spot/ticker:${symbol}`],
      })
    );
  });

  ws.on("message", (data) => {
    let msg: any;

    try {
      msg = JSON.parse(data.toString());
    } catch (err) {
      console.error("Non‑JSON WS message:", err);
      return;
    }

    // Processing initial subscription event
    if (msg.event === "subscribe" && msg.topic === `spot/ticker:${symbol}`) {
      console.log(`[${new Date().toISOString()}] Subscribed to ticker ${symbol}`);
      return;
    }

    // Processing event data
    if (msg.table === "spot/ticker" && msg.data.length > 0 && msg.data[0]?.symbol === symbol) {
      const payload = msg.data[0];

      const bestBid = parseFloat(payload.bid_px);
      const bestAsk = parseFloat(payload.ask_px);
      const lastPrice = parseFloat(payload.last_price);

      if (!isNaN(bestBid) && !isNaN(bestAsk) && !isNaN(lastPrice)) {
        onUpdate({ bestBid, bestAsk, lastPrice });
      }
    }
  });

  ws.on("error", (err) => {
    console.error("WebSocket error:", err);
  });

  ws.on("close", (code, reason) => {
    console.log(`WebSocket closed: ${code} – ${reason.toString()}`);
  });
}
