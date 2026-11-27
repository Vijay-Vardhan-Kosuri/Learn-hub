import { Router } from 'express';
import { streamLessonVideo } from '../controllers/video.controller';
import { optionalAuthenticate } from '../middleware/auth';

const router = Router();

router.get('/stream/:lessonId', optionalAuthenticate, streamLessonVideo);

export default router;
