import express from 'express';
import {
  createFamily,
  getAllFamilies,
  getFamilyById,
  updateFamily,
  deleteFamily,
  approveChild,
  getAllChildren,
  getDashboardStats,
  getFamilyRankings,
  getFamilyAttendance,
  getDailyAttendance,
  getMemberAttendanceStats,
  getMetricsOverview
} from '../controllers/adminController.js';

import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateAdmin);

router.post('/families', createFamily);
router.get('/families', getAllFamilies);
router.get('/families/:familyId', getFamilyById);
router.put('/families/:familyId', updateFamily);
router.delete('/families/:familyId', deleteFamily);

router.get('/children', getAllChildren);
router.put('/children/:childId/approve', approveChild);

router.get('/dashboard/stats', getDashboardStats);
router.get('/analytics/rankings', getFamilyRankings);
router.get('/attendance/family', getFamilyAttendance);
router.get('/analytics/daily', getDailyAttendance);
router.get('/analytics/members/:familyId', getMemberAttendanceStats);
router.get('/metrics/overview', getMetricsOverview);

export default router;
