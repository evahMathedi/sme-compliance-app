import { redis } from "@/utils/redis";

export default async function testRedis() {
  await redis.set("test", "hello", { ex: 30 });
  const value = await redis.get("test");
  console.log("Redis test value:", value);
}
