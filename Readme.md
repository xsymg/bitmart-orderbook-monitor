# BitMart Order Book Monitor

## Overview

This project is a small Node.js service that connects to the **BitMart exchange API** to monitor the **BTC/USDT** order book.

The service:

- Fetches an **order book snapshot via REST** once per minute
- Subscribes to **WebSocket order book updates** (best bid / best ask)
- Calculates **mid price** and **spread**
- Stores spread values in **Redis**
- Prints the **average spread for the last minute**

The application is written in **TypeScript** and runs locally using **Docker Compose**.

## Selected Exchange

- **Exchange:** BitMart
- **Market:** BTC_USDT
- **API documentation:**
  [https://developer-pro.bitmart.com/en/spot/](https://developer-pro.bitmart.com/en/spot/)

## Calculations

**Mid price**

```
mid = (bestBid + bestAsk) / 2
```

**Spread (percent)**

```
spread = ((bestAsk - bestBid) / mid) * 100
```

**Average spread**

```
average = sum(spreads) / number_of_spreads
```

Only **best bid / best ask** values are used.
`lastPrice` is logged but **not used in calculations**.

---

## Architecture

```
src/
 ├─ api/
 │   ├─ restClient.ts     # REST order book snapshot
 │   ├─ wsClient.ts       # WebSocket best bid / ask updates
 │
 ├─ core/
 │   └─ calculator.ts    # mid price, spread, moving average
 │
 ├─ redis.ts              # Redis initialization and storage
 ├─ utils.ts              # Logger
 └─ index.ts              # App entry point
```

## Application Logic

1. **REST (every 60s)**

   - Fetch order book snapshot
   - Extract best bid / ask
   - Calculate mid & spread
   - Store spread in Redis

2. **WebSocket (real-time)**

   - Receive best bid / ask updates
   - Recalculate mid & spread
   - Store spread in Redis

3. **Aggregation**

   - Once per minute:

     - Read all spreads from Redis
     - Clear stored values
     - Print average spread

## How to Run

### Requirements

- Docker
- Docker Compose (v2)

### Start the application

```bash
docker compose up --build
```

## Example Console Output

```
bitmart-app  | [2026-01-03T15:36:25.405Z] REST mid=90046.46 spread=0.000011%
bitmart-app  | [2026-01-03T15:36:26.124Z] Connected to BitMart WS
bitmart-app  | [2026-01-03T15:36:26.409Z] Subscribed to ticker BTC_USDT
bitmart-app  | [2026-01-03T15:36:26.410Z] WS lastPrice=90049.97 mid=90046.46 spread=0.000011%
bitmart-app  | [2026-01-03T15:37:00.439Z] WS lastPrice=90041.96 mid=90041.96 spread=0.000011%
bitmart-app  | [2026-01-03T15:37:07.090Z] WS lastPrice=90040 mid=90039.99 spread=0.000033%
bitmart-app  | [2026-01-03T15:37:24.893Z] Average spread(1m) = 0.000021%
bitmart-app  | [2026-01-03T15:37:25.430Z] WS lastPrice=90039.33 mid=90039.33 spread=0.000022%
bitmart-app  | [2026-01-03T15:37:25.433Z] REST mid=90039.33 spread=0.000022%
bitmart-app  | [2026-01-03T15:37:26.039Z] WS lastPrice=90039.33 mid=90039.33 spread=0.000022%
```

## Tests

Basic unit tests are implemented for:

- Mid & spread calculation
- Moving average calculation

Test framework: **Vitest**

---
