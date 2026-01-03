import Redis from "ioredis";

const REDIS_HOST = process.env.REDIS_HOST || "redis";
const REDIS_PORT = parseInt(process.env.REDIS_PORT || "6379", 10);
const REDIS_KEY = process.env.REDIS_KEY || "spreads";

let redis: Redis;

export function initRedis() {
  redis = new Redis({
    host: REDIS_HOST,
    port: REDIS_PORT,
    retryStrategy(times) {
      return Math.min(times * 50, 2000);
    },
  });

  redis.on("error", (err) => {
    console.error("Redis connection error:", err);
  });
}

export async function storeSpread(spread: number) {
  await redis.lpush(REDIS_KEY, spread.toString());
}

export async function getSpreads(): Promise<number[]> {
  const list = await redis.lrange(REDIS_KEY, 0, -1);

  // Clearing the list
  await redis.del(REDIS_KEY);

  return list.map((s) => parseFloat(s));
}
