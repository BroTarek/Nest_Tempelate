import { Global, Inject, Module, OnApplicationShutdown } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { DATABASE_HEALTH } from "../../../core/tokens";
import { DatabaseHealthCheck } from "../../../core/interfaces/database-health.interface";
import { schema } from "./schema";

export const PG_POOL = Symbol("PG_POOL");
export const DRIZZLE = Symbol("DRIZZLE");

@Global()
@Module({
  providers: [
    {
      provide: PG_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new Pool({ connectionString: config.getOrThrow<string>("DATABASE_URL") }),
    },
    {
      provide: DRIZZLE,
      inject: [PG_POOL],
      useFactory: (pool: Pool) => drizzle(pool, { schema }),
    },
    {
      provide: DATABASE_HEALTH,
      inject: [PG_POOL],
      useFactory:
        (pool: Pool): DatabaseHealthCheck =>
        async () => {
          await pool.query("SELECT 1");
        },
    },
  ],
  exports: [DRIZZLE, DATABASE_HEALTH],
})
export class DrizzleDatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
