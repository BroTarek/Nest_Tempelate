import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Role } from "../core/enums/role.enum";
import { UserService } from "./user.service";

/** Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if it does not exist yet. */
@Injectable()
export class AdminSeeder implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(
    private readonly users: UserService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const email = this.config.get<string>("ADMIN_EMAIL");
    const password = this.config.get<string>("ADMIN_PASSWORD");
    if (!email || !password) return;

    try {
      if (await this.users.findByEmail(email)) return;
      await this.users.create({ name: "Administrator", email, password }, Role.ADMIN);
      this.logger.log(`Seeded admin user ${email}`);
    } catch (err) {
      this.logger.error(`Admin seeding failed: ${(err as Error).message}`);
    }
  }
}
