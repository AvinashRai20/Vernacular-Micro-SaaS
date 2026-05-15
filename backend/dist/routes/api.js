import { Router } from 'express';
import { authRouter } from './auth.js';
import { adminRouter } from './admin.js';
import { billingRouter } from './billing.js';
import { inventoryRouter } from './inventory.js';
import { reportsRouter } from './reports.js';
import { paymentsRouter } from './payments.js';
import { remindersRouter } from './reminders.js';
export function createApiRouter() {
    const router = Router();
    router.use('/auth', authRouter);
    router.use('/admin', adminRouter);
    router.use('/billing', billingRouter);
    router.use('/inventory', inventoryRouter);
    router.use('/reports', reportsRouter);
    router.use('/payments', paymentsRouter);
    router.use('/reminders', remindersRouter);
    return router;
}
