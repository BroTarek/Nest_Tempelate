import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { AuthModule } from "./auth/auth.module";
import { JwtAuthGuard } from "./auth/guards/jwt-auth.guard";
import { RolesGuard } from "./auth/guards/roles.guard";
import { DatabaseModule } from "./config/database/database.module";
import { resolveOrm } from "./config/database/orm";
import { envValidationSchema } from "./config/env.validation";
import { AllExceptionsFilter } from "./core/filters/all-exceptions.filter";
import { FilesModule } from "./files/files.module";
import { HealthModule } from "./health/health.module";
import { InfrastructureModule } from "./infrastructure/infrastructure.module";
import { PaymentModule } from "./payment/payment.module";
import { QueuesModule } from "./queues/queues.module";
import { UserModule } from "./user/user.module";
import { WatchersModule } from "./watchers/watchers.module";

@Module({
  imports: [
    // --- Cross-cutting
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: false },
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        pinoHttp: {
          level: config.get<string>("LOG_LEVEL"),
          transport:
            config.get("NODE_ENV") === "development"
              ? { target: "pino-pretty", options: { singleLine: true } }
              : undefined,
          redact: ["req.headers.authorization", "req.headers.cookie"],
          autoLogging: {
            ignore: (req) => ["/health", "/metrics"].some((p) => req.url?.startsWith(p)),
          },
        },
      }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        { ttl: config.get<number>("THROTTLE_TTL_MS"), limit: config.get<number>("THROTTLE_LIMIT") },
      ],
    }),

    // --- Infrastructure (DB_ORM picks the ORM; each adapter binds a core/tokens port)
    DatabaseModule.forRoot(resolveOrm()),
    InfrastructureModule,
    QueuesModule,

    // --- Features
    AuthModule,
    UserModule,
    PaymentModule,
    FilesModule,
    HealthModule,
    WatchersModule,
  ],
  providers: [
    // Guard order matters: rate limit -> authenticate -> authorise.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useExisting: JwtAuthGuard },
    { provide: APP_GUARD, useExisting: RolesGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
