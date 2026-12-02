// Must stay first: loads .env before any module decorator reads process.env.
import "./config/load-env";

import { ValidationPipe, VersioningType } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import helmet from "helmet";
import { Logger } from "nestjs-pino";
import { AppModule } from "./app.module";
import { setupSwagger } from "./config/swagger";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    rawBody: true, // required for Stripe webhook signature verification
  });
  app.useLogger(app.get(Logger));

  const config = app.get(ConfigService);
  const isProduction = config.get("NODE_ENV") === "production";

  // Swagger UI needs inline assets, so CSP is relaxed outside production.
  app.use(helmet({ contentSecurityPolicy: isProduction ? undefined : false }));

  const corsOrigin = config.get<string>("CORS_ORIGIN");
  app.enableCors(
    corsOrigin === "*"
      ? { origin: "*" }
      : { origin: corsOrigin.split(",").map((o) => o.trim()), credentials: true },
  );

  // Routes: /api/v1/... ; health and metrics stay at the root for probes/scrapers.
  app.setGlobalPrefix("api", { exclude: ["health", "health/live", "metrics"] });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: "1" });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.enableShutdownHooks();

  if (config.get<boolean>("SWAGGER_ENABLED") && !isProduction) setupSwagger(app);

  const port = config.get<number>("PORT");
  await app.listen(port);
  app.get(Logger).log(`Listening on http://localhost:${port} (docs: /docs)`);
}

void bootstrap();
