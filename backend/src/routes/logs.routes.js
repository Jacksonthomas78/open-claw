import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDb } from '../services/db.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const db = getDb();
  const logs = req.user.role === 'admin'
    ? db.data.logs
    : db.data.logs.filter((l) => l.userId === req.user.id);
  res.json({ logs: logs.slice(0, 200) });
});

export default router;
