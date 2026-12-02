import { Injectable } from "@nestjs/common";
import type { User as PrismaUser } from "@prisma/client";
import { Role } from "../../../core/enums/role.enum";
import { PrismaService } from "../../../config/database/prisma/prisma.service";
import { CreateUserData, Pagination, User } from "../../domain/user";
import { UserRepository } from "../../domain/user-repository.interface";

const toDomain = (row: PrismaUser): User => ({ ...row, role: row.role as Role });

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<User> {
    return toDomain(await this.prisma.user.create({ data }));
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? toDomain(row) : null;
  }

  async findAll({ skip, take }: Pagination): Promise<User[]> {
    const rows = await this.prisma.user.findMany({ skip, take, orderBy: { createdAt: "desc" } });
    return rows.map(toDomain);
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.prisma.user.deleteMany({ where: { id } });
    return count > 0;
  }
}
