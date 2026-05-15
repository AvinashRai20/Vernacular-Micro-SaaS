import { Router } from 'express';
import { authRequired } from '../middleware/authRequired.js';
export const reportsRouter = (() => {
    const router = Router();
    router.get('/daily', authRequired, async (req, res) => {
        res.json({ date: req.query.date || null, summary: {} });
    });
    router.get('/profit-loss', authRequired, async (req, res) => {
        res.json({ from: req.query.from || null, to: req.query.to || null, profitLoss: {} });
    });
    return router;
})();
