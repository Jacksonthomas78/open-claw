import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as agentController from '../controllers/agent.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/config', agentController.getConfig);
router.put('/config', agentController.updateConfig);
router.get('/models', agentController.listModels);
router.get('/tools', agentController.listTools);

export default router;
