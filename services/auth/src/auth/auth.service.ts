import { Injectable, Logger, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ADMIN_ROLE, requireEnv } from '@lc/shared-auth';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword, verifyPassword } from './password';

export const INVALID_CREDENTIALS_MESSAGE = 'Invalid credentials';
const ADMIN_USERNAME_ENV = 'ADMIN_USERNAME';
const ADMIN_PASSWORD_ENV = 'ADMIN_PASSWORD';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /**
   * Seeds the bootstrap admin from the environment on every start. The upsert
   * is idempotent, so restarts never duplicate the account and rotating the
   * environment password updates the stored hash.
   */
  async onModuleInit(): Promise<void> {
    const username = requireEnv(ADMIN_USERNAME_ENV);
    const password = requireEnv(ADMIN_PASSWORD_ENV);

    await this.prisma.user.upsert({
      where: { username },
      update: { passwordHash: hashPassword(password), role: ADMIN_ROLE },
      create: { username, passwordHash: hashPassword(password), role: ADMIN_ROLE },
    });

    this.logger.log(`Admin account "${username}" is ready`);
  }

  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { username } });

    // Same error for unknown user and wrong password so the endpoint cannot be
    // used to enumerate accounts.
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const accessToken = this.jwt.sign({ sub: user.id, role: user.role });
    return { accessToken };
  }
}
