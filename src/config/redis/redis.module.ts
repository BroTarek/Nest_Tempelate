import { DynamicModule, Inject, Logger, Module, OnApplicationShutdown } from "@nestjs/common";
import Redis from "ioredis";
import { AsyncModuleOptions } from "../async-module-options";

export const REDIS_CLIENT = Symbol("REDIS_CLIENT");

export interface RedisModuleOptions {
  url: string;
}

@Module({})
export class RedisModule implements OnApplicationShutdown {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  static registerAsync(options: AsyncModuleOptions<RedisModuleOptions>): DynamicModule {
    const logger = new Logger(RedisModule.name);
    return {
      module: RedisModule,
      imports: options.imports ?? [],
      providers: [
        {
          provide: REDIS_CLIENT,
          inject: options.inject ?? [],
          useFactory: async (...args: unknown[]) => {
            const { url } = await options.useFactory(...args);
            const client = new Redis(url, { maxRetriesPerRequest: 3 });
            client.on("error", (err) => logger.error(`Redis error: ${err.message}`));
            client.on("ready", () => logger.log("Redis connected"));
            return client;
          },
        },
      ],
      exports: [REDIS_CLIENT],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    await this.redis.quit();
  }
}
