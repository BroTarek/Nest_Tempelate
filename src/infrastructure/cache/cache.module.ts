import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { RedisModule } from "../../config/redis/redis.module";
import { CACHE_SERVICE } from "../../core/tokens";
import { RedisCacheService } from "./redis-cache.service";

@Global()
@Module({
  imports: [
    RedisModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ url: config.getOrThrow<string>("REDIS_URL") }),
    }),
  ],
  providers: [{ provide: CACHE_SERVICE, useClass: RedisCacheService }],
  exports: [CACHE_SERVICE, RedisModule],
})
export class CacheModule {}
