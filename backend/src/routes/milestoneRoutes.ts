import { Router } from 'express';
import {
  getMilestones,
  createMilestone,
  updateMilestone,
  deleteMilestone,
} from '../controllers/milestoneController.js';
import { requireAuth, requireProjectMember } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/project/:projectId', requireProjectMember, getMilestones);
router.post('/project/:projectId', requireProjectMember, createMilestone);
router.patch('/:milestoneId', updateMilestone);
router.delete('/:milestoneId', deleteMilestone);

export default router;
