import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';

/**
 * Registers the JWT strategy so `AdminGuard` works in any service that
 * protects routes. Importing this module keeps the wiring in one place
 * instead of repeating the providers array in every service.
 */
@Module({
  imports: [PassportModule],
  providers: [JwtStrategy],
  exports: [JwtStrategy],
})
export class SharedAuthModule {}
