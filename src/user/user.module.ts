import { Module } from "@nestjs/common";
import { resolveOrm } from "../config/database/orm";
import { AdminSeeder } from "./admin.seeder";
import { UserPersistenceModule } from "./persistence/user-persistence.module";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";

@Module({
  imports: [UserPersistenceModule.forOrm(resolveOrm())],
  controllers: [UserController],
  providers: [UserService, AdminSeeder],
  exports: [UserService],
})
export class UserModule {}
