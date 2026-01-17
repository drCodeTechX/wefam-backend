import express from 'express';
import { getAllCourses, createCourse, updateCourse, deleteCourse } from '../controllers/courseController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAllCourses);
router.post('/', authenticateAdmin, createCourse);
router.put('/:id', authenticateAdmin, updateCourse);
router.delete('/:id', authenticateAdmin, deleteCourse);

export default router;
