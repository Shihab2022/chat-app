import { Router } from 'express';
import { UserRoutes } from '../modules/user/user.route';
import { MessageRoutes } from '../modules/message/message.routes';
import { CallRoutes } from '../modules/call/call.routes';
import { AiRoutes } from '../modules/ai/ai.routes';

const router = Router();

const moduleRoutes = [
  {
    path: '/user',
    endPoint: UserRoutes,
  },
  {
    path: '/message',
    endPoint: MessageRoutes,
  },
  {
    path: '/call',
    endPoint: CallRoutes,
  },
  {
    path: '/ai',
    endPoint: AiRoutes,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.endPoint));
export const rootRouter = router;
