import { Router } from 'express';
import { authRequired } from '../middleware/authRequired.js';
export const billingRouter = (() => {
    const router = Router();
    router.post('/customers', authRequired, async (req, res) => {
        res.status(201).json({ customer: req.body });
    });
    router.post('/invoices', authRequired, async (req, res) => {
        res.status(201).json({ invoice: req.body });
    });
    router.get('/invoices', authRequired, async (_req, res) => {
        res.json({ invoices: [] });
    });
    router.get('/invoices/:id', authRequired, async (req, res) => {
        res.json({ invoice: { id: req.params.id } });
    });
    return router;
})();
