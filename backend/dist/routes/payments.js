import { Router } from 'express';
import { authRequired } from '../middleware/authRequired.js';
export const paymentsRouter = (() => {
    const router = Router();
    router.post('/qr/charge', authRequired, async (req, res) => {
        // QR scaffold: in a real implementation you'd create a payment record + return charge details.
        res.status(201).json({ payment: { provider: 'qr', status: 'pending', ...req.body } });
    });
    router.post('/stripe/intent', authRequired, async (req, res) => {
        // Stripe placeholder until STRIPE_SECRET_KEY is configured
        res.status(201).json({ clientSecret: null, note: 'Stripe scaffold' });
    });
    router.post('/webhook/stripe', async (req, res) => {
        // Webhook scaffold - signature verification can be added when keys exist.
        res.json({ received: true });
    });
    return router;
})();
