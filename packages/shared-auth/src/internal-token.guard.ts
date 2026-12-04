import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { requireEnv } from './env';
import { INTERNAL_TOKEN_ENV, INTERNAL_TOKEN_HEADER, isInternalTokenValid } from './internal-token';

export const INTERNAL_ONLY_MESSAGE = 'Internal endpoint';

/**
 * Guards endpoints that only other services may call (for example cost prices
 * that customers must never see). The shared token lives in the environment,
 * never in code.
 */
@Injectable()
export class InternalTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    const provided = request.headers[INTERNAL_TOKEN_HEADER];
    if (!provided) {
      throw new UnauthorizedException(INTERNAL_ONLY_MESSAGE);
    }
    if (!isInternalTokenValid(provided, requireEnv(INTERNAL_TOKEN_ENV))) {
      throw new ForbiddenException(INTERNAL_ONLY_MESSAGE);
    }
    return true;
  }
}
