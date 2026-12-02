import { UnauthorizedException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { Role } from "../../core/enums/role.enum";
import { PASSWORD_HASHER } from "../../core/tokens";
import { MailQueueService } from "../../queues/mail/mail-queue.service";
import { UserService } from "../../user/user.service";
import { AuthService } from "./auth.service";
import { TokenService } from "./token.service";

describe("AuthService", () => {
  let service: AuthService;
  const users = { findByEmail: jest.fn(), findById: jest.fn(), create: jest.fn() };
  const hasher = { hash: jest.fn().mockResolvedValue("x"), compare: jest.fn() };
  const tokens = {
    issueTokens: jest.fn().mockResolvedValue({ accessToken: "a", refreshToken: "r" }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: users },
        { provide: TokenService, useValue: tokens },
        { provide: MailQueueService, useValue: { enqueueWelcome: jest.fn().mockResolvedValue(undefined) } },
        { provide: PASSWORD_HASHER, useValue: hasher },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it("rejects unknown emails", async () => {
    users.findByEmail.mockResolvedValue(null);
    await expect(service.login({ email: "x@y.z", password: "pw" })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("rejects wrong passwords", async () => {
    users.findByEmail.mockResolvedValue({ id: "1", passwordHash: "h", role: Role.USER });
    hasher.compare.mockResolvedValue(false);
    await expect(service.login({ email: "x@y.z", password: "pw" })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("issues tokens on valid credentials", async () => {
    users.findByEmail.mockResolvedValue({ id: "1", email: "x@y.z", passwordHash: "h", role: Role.USER });
    hasher.compare.mockResolvedValue(true);
    const result = await service.login({ email: "x@y.z", password: "pw" });
    expect(result.accessToken).toBe("a");
    expect(result.user).not.toHaveProperty("passwordHash");
  });
});
