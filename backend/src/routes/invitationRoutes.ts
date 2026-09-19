import { Router } from 'express';
import {
  getMyInvitations,
  respondToInvitation,
} from '../controllers/invitationController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getMyInvitations);
router.post('/:id/respond', respondToInvitation);

export default router;
