import { Router } from 'express';
import {
  getDocuments,
  uploadDocument,
  downloadDocument,
  deleteDocument,
} from '../controllers/documentController.js';
import { requireAuth, requireProjectMember } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.use(requireAuth);

router.get('/project/:projectId', requireProjectMember, getDocuments);
router.post('/project/:projectId', requireProjectMember, upload.single('file'), uploadDocument);
router.get('/:docId/download', downloadDocument);
router.delete('/:docId', deleteDocument);

export default router;
