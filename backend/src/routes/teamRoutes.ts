import { Router } from 'express';
import {
  getTeam,
  inviteMember,
  removeMember,
} from '../controllers/teamController.js';
import { requireAuth, requireProjectMember, requireProjectLeader } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/project/:projectId', requireProjectMember, getTeam);
router.post('/project/:projectId/invite', requireProjectLeader, inviteMember);
router.delete('/project/:projectId/members/:memberId', requireProjectLeader, removeMember);

export default router;
