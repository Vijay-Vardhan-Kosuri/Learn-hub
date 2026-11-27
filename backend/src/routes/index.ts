import { Router } from 'express';
import authRoutes from './auth.routes';
import publicRoutes from './public.routes';
import studentRoutes from './student.routes';
import instructorRoutes from './instructor.routes';
import adminRoutes from './admin.routes';
import notificationRoutes from './notification.routes';
import videoRoutes from './video.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'learnhub-api', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/public', publicRoutes);
router.use('/student', studentRoutes);
router.use('/instructor', instructorRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
router.use('/videos', videoRoutes);

export default router;
