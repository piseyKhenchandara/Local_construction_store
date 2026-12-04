import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthenticatedUser, isAdmin } from './role';

export const JWT_STRATEGY_NAME = 'jwt';
export const ADMIN_ONLY_MESSAGE = 'Admin access only';

@Injectable()
export class AdminGuard extends AuthGuard(JWT_STRATEGY_NAME) implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await super.canActivate(context);
    const request = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
    if (!isAdmin(request.user)) {
      throw new ForbiddenException(ADMIN_ONLY_MESSAGE);
    }
    return true;
  }
}
