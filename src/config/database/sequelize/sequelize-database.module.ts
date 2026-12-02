import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";
import { Sequelize } from "sequelize-typescript";
import { DATABASE_HEALTH } from "../../../core/tokens";
import { DatabaseHealthCheck } from "../../../core/interfaces/database-health.interface";

@Global()
@Module({
  imports: [
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: "postgres",
        uri: config.getOrThrow<string>("DATABASE_URL"),
        autoLoadModels: true,
        synchronize: config.get<boolean>("DB_SYNCHRONIZE"),
        logging: false,
      }),
    }),
  ],
  providers: [
    {
      provide: DATABASE_HEALTH,
      inject: [Sequelize],
      useFactory:
        (sequelize: Sequelize): DatabaseHealthCheck =>
        async () => {
          await sequelize.authenticate();
        },
    },
  ],
  exports: [DATABASE_HEALTH],
})
export class SequelizeDatabaseModule {}
