import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Role } from "../../../core/enums/role.enum";
import { CreateUserData, Pagination, User } from "../../domain/user";
import { UserRepository } from "../../domain/user-repository.interface";
import { UserTypeormEntity } from "./user.typeorm-entity";

const toDomain = (row: UserTypeormEntity): User => ({ ...row, role: row.role as Role });

@Injectable()
export class TypeormUserRepository implements UserRepository {
  constructor(
    @InjectRepository(UserTypeormEntity) private readonly repo: Repository<UserTypeormEntity>,
  ) {}

  async create(data: CreateUserData): Promise<User> {
    return toDomain(await this.repo.save(this.repo.create(data)));
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.repo.findOne({ where: { email } });
    return row ? toDomain(row) : null;
  }

  async findAll({ skip, take }: Pagination): Promise<User[]> {
    const rows = await this.repo.find({ order: { createdAt: "DESC" }, skip, take });
    return rows.map(toDomain);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repo.delete({ id });
    return (result.affected ?? 0) > 0;
  }
}
