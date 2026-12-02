import * as Joi from "joi";
import { ORM_PROVIDERS } from "./database/orm";

/** Validated at boot by ConfigModule; the app refuses to start on invalid config. */
export const envValidationSchema = Joi.object({
  // App
  NODE_ENV: Joi.string().valid("development", "production", "test").default("development"),
  PORT: Joi.number().port().default(3000),
  CORS_ORIGIN: Joi.string().default("*"),
  LOG_LEVEL: Joi.string()
    .valid("fatal", "error", "warn", "info", "debug", "trace")
    .default("info"),
  SWAGGER_ENABLED: Joi.boolean().default(true),
  THROTTLE_TTL_MS: Joi.number().integer().min(1).default(60_000),
  THROTTLE_LIMIT: Joi.number().integer().min(1).default(100),

  // Database
  DB_ORM: Joi.string()
    .valid(...ORM_PROVIDERS)
    .default("prisma"),
  DATABASE_URL: Joi.string().when("DB_ORM", {
    is: "mongoose",
    then: Joi.optional(),
    otherwise: Joi.required(),
  }),
  MONGO_URI: Joi.string().when("DB_ORM", {
    is: "mongoose",
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  /** Auto-sync schema for TypeORM/Sequelize/MikroORM. Never enable in production. */
  DB_SYNCHRONIZE: Joi.boolean().default(false),

  // Auth
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default("15m"),
  JWT_REFRESH_SECRET: Joi.string().min(16).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default("7d"),
  BCRYPT_ROUNDS: Joi.number().integer().min(4).max(15).default(12),
  ADMIN_EMAIL: Joi.string().email().optional(),
  ADMIN_PASSWORD: Joi.string().min(8).optional(),

  // Redis (cache, refresh tokens, BullMQ)
  REDIS_URL: Joi.string().default("redis://localhost:6379"),

  // RabbitMQ
  RABBITMQ_URL: Joi.string().default("amqp://guest:guest@localhost:5672"),

  // Elasticsearch
  ELASTICSEARCH_NODE: Joi.string().default("http://localhost:9200"),
  ELASTICSEARCH_API_KEY: Joi.string().optional(),

  // S3 / MinIO
  AWS_REGION: Joi.string().default("us-east-1"),
  AWS_ACCESS_KEY_ID: Joi.string().optional(),
  AWS_SECRET_ACCESS_KEY: Joi.string().optional(),
  S3_BUCKET: Joi.string().default("uploads"),
  S3_ENDPOINT: Joi.string().uri().optional(),
  S3_FORCE_PATH_STYLE: Joi.boolean().default(false),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: Joi.string().optional(),
  CLOUDINARY_API_KEY: Joi.string().optional(),
  CLOUDINARY_API_SECRET: Joi.string().optional(),

  // Stripe
  STRIPE_SECRET_KEY: Joi.string().optional(),
  STRIPE_WEBHOOK_SECRET: Joi.string().optional(),

  // Email
  SENDGRID_API_KEY: Joi.string().optional(),
  MAIL_FROM: Joi.string().email().default("noreply@example.com"),

  // Files
  UPLOAD_MAX_FILE_SIZE_MB: Joi.number().min(1).default(5),
  PDF_OUTPUT_DIR: Joi.string().default("./uploads/pdf"),
});
