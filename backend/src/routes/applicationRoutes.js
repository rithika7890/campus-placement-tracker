import { Router } from 'express';
import {
  getApplications,
  getStats,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../controllers/applicationController.js';
import validateApplication from '../middleware/validateApplication.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.get('/stats', getStats); // keep above any "/:id" route
router.route('/').get(getApplications).post(validateApplication, createApplication);
router
  .route('/:id')
  .put(validateObjectId, validateApplication, updateApplication)
  .delete(validateObjectId, deleteApplication);

export default router;
