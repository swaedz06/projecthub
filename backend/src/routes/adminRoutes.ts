import { Router } from 'express';
import {
  getDashboardKPIs,
  getAllProjects,
  reviewProject,
  getStudentsDirectory,
  getTeams,
  getAnalytics,
  getCollegeActivity,
  moderateShowcase,
} from '../controllers/adminController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Enforce authentication AND strict Admin Allowlist verification
router.use(requireAuth);
router.use(requireAdmin);

router.get('/dashboard', getDashboardKPIs);
router.get('/projects', getAllProjects);
router.post('/projects/:id/review', reviewProject);
router.get('/students', getStudentsDirectory);
router.get('/teams', getTeams);
router.get('/analytics', getAnalytics);
router.get('/activity', getCollegeActivity);
router.patch('/showcase/:id', moderateShowcase);

export default router;
