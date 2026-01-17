import express from 'express';
import {
  submitAttendance,
  getMyAttendance,
  getAttendanceByDate
} from '../controllers/attendanceController.js';
import { authenticateFamily } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateFamily);

router.post('/', submitAttendance);
router.get('/', getMyAttendance);
router.get('/date/:date', getAttendanceByDate);

export default router;
