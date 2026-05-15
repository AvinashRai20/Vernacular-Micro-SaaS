import { Router } from 'express';
import { authRequired } from '../middleware/authRequired.js';
export const adminRouter = (() => {
    const router = Router();
    router.get('/plans', authRequired, async (_req, res) => {
        res.json({ plans: [] });
    });
    router.post('/plans', authRequired, async (req, res) => {
        res.status(201).json({ plan: req.body });
    });
    return router;
})();
