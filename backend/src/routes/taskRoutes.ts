import { Router } from 'express';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  addTaskComment,
} from '../controllers/taskController.js';
import { requireAuth, requireProjectMember } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/project/:projectId', requireProjectMember, getTasks);
router.post('/project/:projectId', requireProjectMember, createTask);
router.patch('/:taskId', updateTask);
router.delete('/:taskId', deleteTask);
router.post('/:taskId/comments', addTaskComment);

export default router;
