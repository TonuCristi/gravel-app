import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import { SafeUser } from '../../modules/users/types/safe-user.js';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): SafeUser => {
    const request = ctx.switchToHttp().getRequest();

    return request.user;
  },
);
