import { Global, Module, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MikroORM } from "@mikro-orm/core";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { PostgreSqlDriver } from "@mikro-orm/postgresql";
import { DATABASE_HEALTH } from "../../../core/tokens";
import { DatabaseHealthCheck } from "../../../core/interfaces/database-health.interface";

@Global()
@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      driver: PostgreSqlDriver,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        driver: PostgreSqlDriver,
        clientUrl: config.getOrThrow<string>("DATABASE_URL"),
        autoLoadEntities: true,
      }),
    }),
  ],
  providers: [
    {
      provide: DATABASE_HEALTH,
      inject: [MikroORM],
      useFactory:
        (orm: MikroORM): DatabaseHealthCheck =>
        async () => {
          if (!(await orm.isConnected())) throw new Error("MikroORM is not connected");
        },
    },
  ],
  exports: [DATABASE_HEALTH],
})
export class MikroOrmDatabaseModule implements OnModuleInit {
  constructor(
    private readonly orm: MikroORM,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    if (this.config.get<boolean>("DB_SYNCHRONIZE")) {
      await this.orm.getSchemaGenerator().updateSchema();
    }
  }
}
