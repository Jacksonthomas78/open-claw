import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as keysController from '../controllers/keys.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/providers', keysController.listProviders);
router.get('/', keysController.listKeys);
router.post('/', keysController.createKey);
router.patch('/:id', keysController.updateKey);
router.delete('/:id', keysController.deleteKey);
router.post('/:id/test', keysController.testKey);

export default router;
