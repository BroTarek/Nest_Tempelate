import { DynamicModule, Global, Module, Type } from "@nestjs/common";
import { OrmProvider } from "./orm";
import { PrismaDatabaseModule } from "./prisma/prisma-database.module";
import { DrizzleDatabaseModule } from "./drizzle/drizzle-database.module";
import { TypeOrmDatabaseModule } from "./typeorm/typeorm-database.module";
import { MongooseDatabaseModule } from "./mongoose/mongoose-database.module";
import { SequelizeDatabaseModule } from "./sequelize/sequelize-database.module";
import { MikroOrmDatabaseModule } from "./mikro-orm/mikro-orm-database.module";

const ORM_MODULES: Record<OrmProvider, Type> = {
  prisma: PrismaDatabaseModule,
  drizzle: DrizzleDatabaseModule,
  typeorm: TypeOrmDatabaseModule,
  mongoose: MongooseDatabaseModule,
  sequelize: SequelizeDatabaseModule,
  "mikro-orm": MikroOrmDatabaseModule,
};

/**
 * Connects exactly one ORM, chosen by DB_ORM. Every ORM module exposes
 * DATABASE_HEALTH so health checks stay ORM-agnostic.
 */
@Global()
@Module({})
export class DatabaseModule {
  static forRoot(orm: OrmProvider): DynamicModule {
    const ormModule = ORM_MODULES[orm];
    return {
      module: DatabaseModule,
      imports: [ormModule],
      exports: [ormModule],
    };
  }
}
