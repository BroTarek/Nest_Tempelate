import { randomUUID } from "crypto";
import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Role } from "../../core/enums/role.enum";
import { CacheService } from "../../core/interfaces/cache.interface";
import { CACHE_SERVICE } from "../../core/tokens";

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: Role;
}

interface RefreshTokenPayload {
  sub: string;
  jti: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * Short-lived access tokens + rotating refresh tokens.
 * Each refresh token's jti is stored in Redis; using it deletes it (one-time use),
 * so a stolen-and-replayed refresh token is rejected.
 */
@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    @Inject(CACHE_SERVICE) private readonly cache: CacheService,
  ) {}

  async issueTokens(user: { id: string; email: string; role: Role }): Promise<TokenPair> {
    const payload: AccessTokenPayload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwt.signAsync(payload);

    const jti = randomUUID();
    const refreshToken = await this.jwt.signAsync({ sub: user.id, jti } satisfies RefreshTokenPayload, {
      secret: this.config.getOrThrow("JWT_REFRESH_SECRET"),
      expiresIn: this.config.get("JWT_REFRESH_EXPIRES_IN"),
    });

    const { exp } = this.jwt.decode(refreshToken) as { exp: number };
    const ttl = Math.max(exp - Math.floor(Date.now() / 1000), 1);
    await this.cache.set(this.refreshKey(user.id, jti), true, ttl);

    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    return this.jwt.verifyAsync<AccessTokenPayload>(token);
  }

  /** Validates and revokes a refresh token. Returns the user id it belonged to. */
  async consumeRefreshToken(token: string): Promise<string> {
    const payload = await this.verifyRefreshToken(token);
    const revoked = !(await this.cache.delete(this.refreshKey(payload.sub, payload.jti)));
    if (revoked) throw new UnauthorizedException("Refresh token has been revoked");
    return payload.sub;
  }

  async revokeRefreshToken(token: string): Promise<void> {
    const payload = await this.verifyRefreshToken(token).catch(() => null);
    if (payload) await this.cache.delete(this.refreshKey(payload.sub, payload.jti));
  }

  private async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    try {
      return await this.jwt.verifyAsync<RefreshTokenPayload>(token, {
        secret: this.config.getOrThrow("JWT_REFRESH_SECRET"),
      });
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  private refreshKey(userId: string, jti: string): string {
    return `auth:refresh:${userId}:${jti}`;
  }
}
