import express from 'express';
import { familyLogin, adminLogin, changePassword } from '../controllers/authController.js';
import { authenticateFamily } from '../middleware/auth.js';

const router = express.Router();

router.post('/family/login', familyLogin);
router.post('/admin/login', adminLogin);
router.post('/family/change-password', authenticateFamily, changePassword);

export default router;
