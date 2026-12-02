import { DynamicModule, Module, ModuleMetadata, Type } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MongooseModule } from "@nestjs/mongoose";
import { SequelizeModule } from "@nestjs/sequelize";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { USER_REPOSITORY } from "../../core/tokens";
import { OrmProvider } from "../../config/database/orm";
import { UserRepository } from "../domain/user-repository.interface";
import { PrismaUserRepository } from "./prisma/prisma-user.repository";
import { DrizzleUserRepository } from "./drizzle/drizzle-user.repository";
import { TypeormUserRepository } from "./typeorm/typeorm-user.repository";
import { UserTypeormEntity } from "./typeorm/user.typeorm-entity";
import { MongooseUserRepository } from "./mongoose/mongoose-user.repository";
import { UserDocument, UserSchema } from "./mongoose/user.schema";
import { SequelizeUserRepository } from "./sequelize/sequelize-user.repository";
import { UserSequelizeModel } from "./sequelize/user.sequelize-model";
import { MikroOrmUserRepository } from "./mikro-orm/mikro-orm-user.repository";
import { UserMikroEntity } from "./mikro-orm/user.mikro-entity";

interface Adapter {
  repository: Type<UserRepository>;
  imports?: ModuleMetadata["imports"];
}

const ADAPTERS: Record<OrmProvider, () => Adapter> = {
  prisma: () => ({ repository: PrismaUserRepository }),
  drizzle: () => ({ repository: DrizzleUserRepository }),
  typeorm: () => ({
    repository: TypeormUserRepository,
    imports: [TypeOrmModule.forFeature([UserTypeormEntity])],
  }),
  mongoose: () => ({
    repository: MongooseUserRepository,
    imports: [MongooseModule.forFeature([{ name: UserDocument.name, schema: UserSchema }])],
  }),
  sequelize: () => ({
    repository: SequelizeUserRepository,
    imports: [SequelizeModule.forFeature([UserSequelizeModel])],
  }),
  "mikro-orm": () => ({
    repository: MikroOrmUserRepository,
    imports: [MikroOrmModule.forFeature([UserMikroEntity])],
  }),
};

/** Binds USER_REPOSITORY to the adapter matching the active ORM (Strategy pattern). */
@Module({})
export class UserPersistenceModule {
  static forOrm(orm: OrmProvider): DynamicModule {
    const { repository, imports = [] } = ADAPTERS[orm]();
    return {
      module: UserPersistenceModule,
      imports,
      providers: [{ provide: USER_REPOSITORY, useClass: repository }],
      exports: [USER_REPOSITORY],
    };
  }
}
