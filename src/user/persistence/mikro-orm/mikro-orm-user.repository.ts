import { Injectable } from "@nestjs/common";
import { EntityManager } from "@mikro-orm/core";
import { Role } from "../../../core/enums/role.enum";
import { CreateUserData, Pagination, User } from "../../domain/user";
import { UserRepository } from "../../domain/user-repository.interface";
import { UserMikroEntity } from "./user.mikro-entity";

const toDomain = (e: UserMikroEntity): User => ({
  id: e.id,
  name: e.name,
  email: e.email,
  passwordHash: e.passwordHash,
  role: e.role as Role,
  createdAt: e.createdAt,
  updatedAt: e.updatedAt,
});

/**
 * Forks the EntityManager per call so the repository also works outside an HTTP
 * request context (queue processors, watchers, cron jobs).
 */
@Injectable()
export class MikroOrmUserRepository implements UserRepository {
  constructor(private readonly em: EntityManager) {}

  async create(data: CreateUserData): Promise<User> {
    const em = this.em.fork();
    const entity = em.create(UserMikroEntity, data);
    await em.persist(entity).flush();
    return toDomain(entity);
  }

  async findById(id: string): Promise<User | null> {
    const entity = await this.em.fork().findOne(UserMikroEntity, { id });
    return entity ? toDomain(entity) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.em.fork().findOne(UserMikroEntity, { email });
    return entity ? toDomain(entity) : null;
  }

  async findAll({ skip, take }: Pagination): Promise<User[]> {
    const entities = await this.em
      .fork()
      .find(UserMikroEntity, {}, { orderBy: { createdAt: "desc" }, offset: skip, limit: take });
    return entities.map(toDomain);
  }

  async delete(id: string): Promise<boolean> {
    return (await this.em.fork().nativeDelete(UserMikroEntity, { id })) > 0;
  }
}
