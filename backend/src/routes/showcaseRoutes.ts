import { Router } from 'express';
import { getShowcase, submitToShowcase } from '../controllers/showcaseController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Publicly viewable showcase
router.get('/', getShowcase);

// Leader submission requires auth
router.post('/', requireAuth, submitToShowcase);

export default router;
