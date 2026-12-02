import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Role } from "../../../core/enums/role.enum";
import { CreateUserData, Pagination, User } from "../../domain/user";
import { UserRepository } from "../../domain/user-repository.interface";
import { UserSequelizeModel } from "./user.sequelize-model";

type Row = Pick<UserSequelizeModel, keyof User>;
const toDomain = (row: Row): User => ({
  id: row.id,
  name: row.name,
  email: row.email,
  passwordHash: row.passwordHash,
  role: row.role as Role,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

@Injectable()
export class SequelizeUserRepository implements UserRepository {
  constructor(@InjectModel(UserSequelizeModel) private readonly model: typeof UserSequelizeModel) {}

  async create(data: CreateUserData): Promise<User> {
    const row = await this.model.create({ ...data });
    return toDomain(row.get({ plain: true }));
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.model.findByPk(id, { raw: true });
    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.model.findOne({ where: { email }, raw: true });
    return row ? toDomain(row) : null;
  }

  async findAll({ skip, take }: Pagination): Promise<User[]> {
    const rows = await this.model.findAll({
      order: [["createdAt", "DESC"]],
      offset: skip,
      limit: take,
      raw: true,
    });
    return rows.map(toDomain);
  }

  async delete(id: string): Promise<boolean> {
    return (await this.model.destroy({ where: { id } })) > 0;
  }
}
