import { Controller, Get, Inject, Optional, VERSION_NEUTRAL } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorFunction,
  HealthIndicatorService,
  MemoryHealthIndicator,
} from "@nestjs/terminus";
import { SkipThrottle } from "@nestjs/throttler";
import Redis from "ioredis";
import { REDIS_CLIENT } from "../config/redis/redis.module";
import { Public } from "../core/decorators/public.decorator";
import { DatabaseHealthCheck } from "../core/interfaces/database-health.interface";
import { DATABASE_HEALTH } from "../core/tokens";

@ApiTags("health")
@Public()
@SkipThrottle()
@Controller({ path: "health", version: VERSION_NEUTRAL })
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly indicators: HealthIndicatorService,
    private readonly memory: MemoryHealthIndicator,
    @Inject(DATABASE_HEALTH) private readonly databaseCheck: DatabaseHealthCheck,
    @Optional() @Inject(REDIS_CLIENT) private readonly redis?: Redis,
  ) {}

  /** Liveness: the process is up. Use for k8s livenessProbe. */
  @Get("live")
  live(): { status: "ok" } {
    return { status: "ok" };
  }

  /** Readiness: dependencies are reachable. Use for k8s readinessProbe. */
  @Get()
  @HealthCheck()
  check() {
    const checks: HealthIndicatorFunction[] = [
      () => this.probe("database", this.databaseCheck),
      () => this.memory.checkHeap("memory_heap", 512 * 1024 * 1024),
    ];
    if (this.redis) checks.push(() => this.probe("redis", async () => void (await this.redis.ping())));
    return this.health.check(checks);
  }

  private async probe(key: string, fn: () => Promise<void>) {
    const indicator = this.indicators.check(key);
    try {
      await fn();
      return indicator.up();
    } catch (err) {
      return indicator.down({ message: (err as Error).message });
    }
  }
}
