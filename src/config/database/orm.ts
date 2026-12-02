export const ORM_PROVIDERS = [
  "prisma",
  "drizzle",
  "typeorm",
  "mongoose",
  "sequelize",
  "mikro-orm",
] as const;

export type OrmProvider = (typeof ORM_PROVIDERS)[number];

/** Reads DB_ORM (default "prisma"). Called at module-definition time. */
export function resolveOrm(): OrmProvider {
  const value = (process.env.DB_ORM ?? "prisma") as OrmProvider;
  if (!ORM_PROVIDERS.includes(value)) {
    throw new Error(`Unsupported DB_ORM "${value}". Use one of: ${ORM_PROVIDERS.join(", ")}`);
  }
  return value;
}
