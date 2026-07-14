import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as memoryController from '../controllers/memory.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', memoryController.listMemories);
router.post('/', memoryController.createMemory);
router.patch('/:id', memoryController.updateMemory);
router.delete('/:id', memoryController.deleteMemory);

export default router;
