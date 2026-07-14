import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as chatController from '../controllers/chat.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', chatController.listChats);
router.post('/', chatController.createChat);
router.patch('/:id', chatController.updateChat);
router.delete('/:id', chatController.deleteChat);
router.get('/:id/messages', chatController.listMessages);
router.get('/:id/export', chatController.exportChat);
router.patch('/:id/messages/:messageId', chatController.updateMessage);
router.delete('/:id/messages/:messageId', chatController.deleteMessage);

export default router;
