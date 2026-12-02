import { Inject, Injectable } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";
import { Role } from "../../../core/enums/role.enum";
import { DRIZZLE } from "../../../config/database/drizzle/drizzle-database.module";
import { DrizzleDatabase, users } from "../../../config/database/drizzle/schema";
import { CreateUserData, Pagination, User } from "../../domain/user";
import { UserRepository } from "../../domain/user-repository.interface";

type Row = typeof users.$inferSelect;
const toDomain = (row: Row): User => ({ ...row, role: row.role as Role });

@Injectable()
export class DrizzleUserRepository implements UserRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async create(data: CreateUserData): Promise<User> {
    const [row] = await this.db.insert(users).values(data).returning();
    return toDomain(row);
  }

  async findById(id: string): Promise<User | null> {
    const [row] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const [row] = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return row ? toDomain(row) : null;
  }

  async findAll({ skip, take }: Pagination): Promise<User[]> {
    const rows = await this.db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(take)
      .offset(skip);
    return rows.map(toDomain);
  }

  async delete(id: string): Promise<boolean> {
    const rows = await this.db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
    return rows.length > 0;
  }
}
