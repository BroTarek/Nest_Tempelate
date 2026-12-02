# NestJS Starter

A NestJS 11 starter. It ships auth, persistence with a choice of six ORMs, Redis, BullMQ,
RabbitMQ, Elasticsearch, S3, Cloudinary, Stripe, SendGrid, Prometheus, health checks,
Swagger and structured logging. Everything is wired through ports and adapters.

## Quick start

```bash
cp .env.example .env              # then set JWT_SECRET / JWT_REFRESH_SECRET
docker compose up -d              # postgres, redis, rabbitmq
npm install                       # also runs `prisma generate`
npm run prisma:migrate            # create the users table (Prisma default ORM)
npm run start:dev
```

- API: `http://localhost:3000/api/v1/...`
- Swagger: `http://localhost:3000/docs` (not served when `NODE_ENV=production`)
- Health: `/health` (readiness) and `/health/live` (liveness)
- Metrics: `/metrics` (Prometheus)

Optional services: `docker compose --profile mongo --profile search --profile storage up -d`.

## Architecture

```
src/
  core/            framework-agnostic contracts
    interfaces/    ports: CacheService, EmailService, MessageBroker, PaymentService, ...
    tokens.ts      DI tokens for every port
    decorators/    @Public, @Roles, @CurrentUser
    filters/       global exception filter (uniform error JSON)
  config/          env validation, Swagger, and one client module per external system
    database/      one root module per ORM + DatabaseModule.forRoot(orm)
  infrastructure/  adapters implementing the ports (Redis cache, RabbitMQ, S3, Stripe, ...)
  queues/          BullMQ queues: producers + processors
  watchers/        long-running RabbitMQ consumers
  auth/ user/ payment/ files/ health/   feature modules
```

Rules:

1. Features inject **tokens** (`@Inject(CACHE_SERVICE)`), never concrete adapters. To swap a
   vendor, write a new adapter and change one provider.
2. Each adapter module in `infrastructure/` is `@Global` and opt-in. To remove an
   integration, delete its line in `infrastructure.module.ts` together with the features that
   use it.
3. Repositories live behind the `UserRepository` port and have one implementation per ORM
   in `user/persistence/<orm>/`.

## Choosing an ORM

Set `DB_ORM` to `prisma` (default), `drizzle`, `typeorm`, `sequelize`, `mikro-orm`, or
`mongoose`. Only the selected ORM connects. All SQL ORMs map to the **same** `users` table, so
you can switch between them on an existing database.

| ORM       | Schema source                                       | Migrations                                                |
|-----------|-----------------------------------------------------|-----------------------------------------------------------|
| Prisma    | `prisma/schema.prisma`                              | `npm run prisma:migrate`                                  |
| Drizzle   | `src/config/database/drizzle/schema.ts`             | `npm run drizzle:generate && npm run drizzle:migrate`     |
| TypeORM   | `*.typeorm-entity.ts`                               | `npm run typeorm:migration:generate` / `:run`             |
| Sequelize | `*.sequelize-model.ts`                              | `DB_SYNCHRONIZE=true` (dev) or add `sequelize-cli`        |
| MikroORM  | `*.mikro-entity.ts`                                 | `DB_SYNCHRONIZE=true` (dev) or add `@mikro-orm/cli`       |
| Mongoose  | `*.schema.ts`                                       | none needed (`MONGO_URI` required)                        |

To add an entity, add the domain type and repository port in `<feature>/domain/`. Then add
an adapter per ORM you support and register them in a `<feature>-persistence.module.ts` the
same way `user-persistence.module.ts` does.

## Auth

- `POST /api/v1/auth/register` and `/login` return an access token (15m by default) and a
  refresh token (7d by default).
- `POST /auth/refresh` rotates the refresh token. Each token is single-use and tracked in
  Redis, so a replayed token is rejected.
- `POST /auth/logout` revokes the given refresh token.
- Every route requires a Bearer token by default. Use `@Public()` to opt out and
  `@Roles(Role.ADMIN)` to restrict a route.
- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to seed the first admin on boot.

## Background work

- **BullMQ** (`queues/`): Redis-backed jobs with retries and backoff. Example: the welcome
  email is enqueued on register and sent by `MailProcessor`.
- **RabbitMQ** (`watchers/`): cross-service messaging. Example: `RabbitMQPdfWatcher` consumes
  `pdf_generation_queue`. It reconnects automatically, and failed messages are nacked without
  requeue (attach a dead-letter exchange through queue policy).

## Graceful degradation in development

- No `SENDGRID_API_KEY`: emails are logged to the console.
- No `STRIPE_SECRET_KEY`: payment endpoints return 503.
- RabbitMQ down: the app still boots and the broker reconnects in the background.

## Scripts

`lint`, `format`, `test`, `test:cov`, `build`, `start:prod`, and the ORM scripts above.
`docker build .` produces a production image (non-root, with a healthcheck).
