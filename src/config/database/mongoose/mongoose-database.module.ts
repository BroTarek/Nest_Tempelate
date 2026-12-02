import { Global, Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { getConnectionToken, MongooseModule } from "@nestjs/mongoose";
import type { Connection } from "mongoose";
import { DATABASE_HEALTH } from "../../../core/tokens";
import { DatabaseHealthCheck } from "../../../core/interfaces/database-health.interface";

@Global()
@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ uri: config.getOrThrow<string>("MONGO_URI") }),
    }),
  ],
  providers: [
    {
      provide: DATABASE_HEALTH,
      inject: [getConnectionToken()],
      useFactory:
        (connection: Connection): DatabaseHealthCheck =>
        async () => {
          await connection.db.admin().ping();
        },
    },
  ],
  exports: [DATABASE_HEALTH],
})
export class MongooseDatabaseModule {}
