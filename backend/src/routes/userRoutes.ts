import { Router } from 'express';
import {
  getUserProfile,
  updateUserProfile,
  updateUserSettings,
  changePassword,
  globalSearch,
  getUserActivity,
} from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/profile', getUserProfile);
router.get('/profile/:id', getUserProfile);
router.put('/profile', updateUserProfile);
router.put('/settings', updateUserSettings);
router.post('/change-password', changePassword);
router.get('/search', globalSearch);
router.get('/activity', getUserActivity);

export default router;

