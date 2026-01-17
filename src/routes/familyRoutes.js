import express from 'express';
import {
  getMyFamily,
  getMyChildren,
  addChild,
  updateChild,
  deleteChild
} from '../controllers/familyController.js';
import { authenticateFamily } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateFamily);

router.get('/me', getMyFamily);
router.get('/children', getMyChildren);
router.post('/children', addChild);
router.put('/children/:childId', updateChild);
router.delete('/children/:childId', deleteChild);

export default router;
