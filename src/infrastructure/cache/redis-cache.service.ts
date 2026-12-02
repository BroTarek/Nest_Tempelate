import { Inject, Injectable } from "@nestjs/common";
import Redis from "ioredis";
import { CacheService } from "../../core/interfaces/cache.interface";
import { REDIS_CLIENT } from "../../config/redis/redis.module";

/** Values are always JSON-encoded so get<T>() round-trips any serialisable type. */
@Injectable()
export class RedisCacheService implements CacheService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const payload = JSON.stringify(value);
    if (ttlSeconds) await this.redis.set(key, payload, "EX", ttlSeconds);
    else await this.redis.set(key, payload);
  }

  async delete(key: string): Promise<boolean> {
    return (await this.redis.del(key)) > 0;
  }

  async wrap<T>(key: string, ttlSeconds: number, factory: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const value = await factory();
    await this.set(key, value, ttlSeconds);
    return value;
  }
}
