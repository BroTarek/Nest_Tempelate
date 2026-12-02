import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Role } from "../core/enums/role.enum";
import { PasswordHasher } from "../core/interfaces/password-hasher.interface";
import { PASSWORD_HASHER, USER_REPOSITORY } from "../core/tokens";
import { normalizeEmail } from "../core/utils/normalize-email";
import { Pagination, User } from "./domain/user";
import { UserRepository } from "./domain/user-repository.interface";
import { CreateUserDto } from "./dto/create-user.dto";

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
  ) {}

  async create(dto: CreateUserDto, role: Role = Role.USER): Promise<User> {
    const email = normalizeEmail(dto.email);
    if (await this.users.findByEmail(email)) {
      throw new ConflictException("Email is already registered");
    }
    return this.users.create({
      name: dto.name.trim(),
      email,
      passwordHash: await this.hasher.hash(dto.password),
      role,
    });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findByEmail(normalizeEmail(email));
  }

  async findById(id: string): Promise<User> {
    const user = await this.users.findById(id);
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  findAll(pagination: Pagination): Promise<User[]> {
    return this.users.findAll(pagination);
  }

  async delete(id: string): Promise<void> {
    if (!(await this.users.delete(id))) throw new NotFoundException("User not found");
  }
}
