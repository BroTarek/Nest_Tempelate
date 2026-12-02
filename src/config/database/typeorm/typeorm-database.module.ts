import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DATABASE_HEALTH } from "../../../core/tokens";
import { DatabaseHealthCheck } from "../../../core/interfaces/database-health.interface";

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "postgres",
        url: config.getOrThrow<string>("DATABASE_URL"),
        autoLoadEntities: true,
        synchronize: config.get<boolean>("DB_SYNCHRONIZE"),
        migrations: [__dirname + "/migrations/*.{ts,js}"],
      }),
    }),
  ],
  providers: [
    {
      provide: DATABASE_HEALTH,
      inject: [DataSource],
      useFactory:
        (dataSource: DataSource): DatabaseHealthCheck =>
        async () => {
          await dataSource.query("SELECT 1");
        },
    },
  ],
  exports: [DATABASE_HEALTH],
})
export class TypeOrmDatabaseModule {}
