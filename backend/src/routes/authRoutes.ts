import { Router } from 'express';
import {
  register,
  login,
  googleAuth,
  adminLogin,
  getMe,
  getGoogleAuthUrl,
  googleOAuthCallback,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.get('/google/url', getGoogleAuthUrl);
router.get('/google/callback', googleOAuthCallback);
router.post('/admin-login', adminLogin);
router.get('/me', requireAuth, getMe);

export default router;

