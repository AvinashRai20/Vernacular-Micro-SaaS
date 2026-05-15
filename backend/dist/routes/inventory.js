import { Router } from 'express';
import { authRequired } from '../middleware/authRequired.js';
export const inventoryRouter = (() => {
    const router = Router();
    router.post('/items', authRequired, async (req, res) => {
        res.status(201).json({ item: req.body });
    });
    router.get('/items', authRequired, async (_req, res) => {
        res.json({ items: [] });
    });
    router.put('/items/:id', authRequired, async (req, res) => {
        res.json({ item: { id: req.params.id, ...req.body } });
    });
    return router;
})();
