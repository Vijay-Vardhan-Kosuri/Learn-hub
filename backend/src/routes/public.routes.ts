import { Router } from 'express';
import {
  getCategories,
  getLandingSummary,
  getPublicCourseDetail,
  getPublicCourses,
  getPublicInstructors,
  verifyCertificate,
} from '../controllers/public.controller';
import { optionalAuthenticate } from '../middleware/auth';

const router = Router();

router.get('/summary', getLandingSummary);
router.get('/categories', getCategories);
router.get('/instructors', getPublicInstructors);
router.get('/courses', getPublicCourses);
router.get('/courses/:courseId', optionalAuthenticate, getPublicCourseDetail);
router.get('/certificates/verify/:code', verifyCertificate);

export default router;
