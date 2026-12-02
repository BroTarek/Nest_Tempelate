import { Inject, Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { PasswordHasher } from "../../core/interfaces/password-hasher.interface";
import { PASSWORD_HASHER } from "../../core/tokens";
import { MailQueueService } from "../../queues/mail/mail-queue.service";
import { User } from "../../user/domain/user";
import { UserResponseDto } from "../../user/dto/user-response.dto";
import { UserService } from "../../user/user.service";
import { AuthResponseDto } from "../dto/auth-response.dto";
import { LoginDto } from "../dto/login.dto";
import { RegisterDto } from "../dto/register.dto";
import { TokenService } from "./token.service";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly users: UserService,
    private readonly tokens: TokenService,
    private readonly mailQueue: MailQueueService,
    @Inject(PASSWORD_HASHER) private readonly hasher: PasswordHasher,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const user = await this.users.create(dto);
    // Fire-and-forget: a mail/queue outage must not fail registration.
    this.mailQueue
      .enqueueWelcome(user)
      .catch((err) => this.logger.warn(`Could not enqueue welcome email: ${err.message}`));
    return this.buildResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.users.findByEmail(dto.email);
    if (!user) {
      // Spend comparable time to avoid leaking which emails exist.
      await this.hasher.hash(dto.password);
      throw new UnauthorizedException("Invalid email or password");
    }
    if (!(await this.hasher.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    return this.buildResponse(user);
  }

  async refresh(refreshToken: string): Promise<AuthResponseDto> {
    const userId = await this.tokens.consumeRefreshToken(refreshToken);
    const user = await this.users.findById(userId).catch(() => {
      throw new UnauthorizedException("User no longer exists");
    });
    return this.buildResponse(user);
  }

  logout(refreshToken: string): Promise<void> {
    return this.tokens.revokeRefreshToken(refreshToken);
  }

  private async buildResponse(user: User): Promise<AuthResponseDto> {
    const tokens = await this.tokens.issueTokens(user);
    return { ...tokens, user: UserResponseDto.from(user) };
  }
}
