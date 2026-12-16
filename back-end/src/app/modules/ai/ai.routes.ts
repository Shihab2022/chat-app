import { Router } from 'express';
import auth from '../../middlewares/protectRoute';
import { userRole } from '../../../constant';
import { AiController } from './ai.controller';

const router = Router();

router.post('/translate', auth(userRole?.USER), AiController.translateMessage);
router.post('/summarize', auth(userRole?.USER), AiController.summarizeConversation);
router.post('/rewrite', auth(userRole?.USER), AiController.rewriteDraft);
router.get(
  '/translation-preference',
  auth(userRole?.USER),
  AiController.getTranslationPreference,
);
router.put(
  '/translation-preference',
  auth(userRole?.USER),
  AiController.updateTranslationPreference,
);

export const AiRoutes = router;
