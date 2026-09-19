import { Router } from 'express';
import {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  completeProject,
} from '../controllers/projectController.js';
import { requireAuth, requireProjectMember, requireProjectLeader } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getProjects);
router.post('/', createProject);
router.get('/:id', requireProjectMember, getProjectById);
router.put('/:id', requireProjectLeader, updateProject);
router.post('/:id/complete', requireProjectLeader, completeProject);

export default router;
