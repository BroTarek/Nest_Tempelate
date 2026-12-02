import { CreateUserData, Pagination, User } from "./user";

/** Port implemented once per ORM in user/persistence/<orm>. */
export interface UserRepository {
  create(data: CreateUserData): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(pagination: Pagination): Promise<User[]>;
  /** Returns false when no row matched. */
  delete(id: string): Promise<boolean>;
}
