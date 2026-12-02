import { ConflictException, NotFoundException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { Role } from "../core/enums/role.enum";
import { PASSWORD_HASHER, USER_REPOSITORY } from "../core/tokens";
import { User } from "./domain/user";
import { UserRepository } from "./domain/user-repository.interface";
import { UserService } from "./user.service";

describe("UserService", () => {
  let service: UserService;
  let repo: jest.Mocked<UserRepository>;

  const user: User = {
    id: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
    name: "Jane",
    email: "jane@example.com",
    passwordHash: "hashed",
    role: Role.USER,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    repo = {
      create: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
    };
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: USER_REPOSITORY, useValue: repo },
        {
          provide: PASSWORD_HASHER,
          useValue: { hash: jest.fn().mockResolvedValue("hashed"), compare: jest.fn() },
        },
      ],
    }).compile();
    service = module.get(UserService);
  });

  it("normalises email and hashes the password on create", async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.create.mockResolvedValue(user);

    await service.create({ name: " Jane ", email: " Jane@Example.com ", password: "secret123" });

    expect(repo.create).toHaveBeenCalledWith({
      name: "Jane",
      email: "jane@example.com",
      passwordHash: "hashed",
      role: Role.USER,
    });
  });

  it("rejects duplicate emails", async () => {
    repo.findByEmail.mockResolvedValue(user);
    await expect(
      service.create({ name: "Jane", email: user.email, password: "secret123" }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it("throws NotFound when deleting a missing user", async () => {
    repo.delete.mockResolvedValue(false);
    await expect(service.delete(user.id)).rejects.toBeInstanceOf(NotFoundException);
  });
});
