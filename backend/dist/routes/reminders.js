import { Router } from 'express';
import { authRequired } from '../middleware/authRequired.js';
export const remindersRouter = (() => {
    const router = Router();
    router.post('/send', authRequired, async (req, res) => {
        // Reminder scaffold: would call WhatsApp/SMS provider later.
        res.status(201).json({ ok: true, reminder: req.body });
    });
    return router;
})();
