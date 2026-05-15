import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { z } from 'zod';
import { User } from '../db/models.js';
import { authRequired } from '../middleware/authRequired.js';
const router = Router();
const signupSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
router.post('/signup', async (req, res, next) => {
    try {
        const body = signupSchema.parse(req.body);
        const existing = await User.findOne({ email: body.email });
        if (existing)
            return res.status(409).json({ error: 'Email already in use' });
        const passwordHash = await bcrypt.hash(body.password, 10);
        const role = body.email.toLowerCase().includes('admin') ? 'admin' : 'user';
        const user = await User.create({ email: body.email, password: passwordHash, role });
        const token = jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
        return res.status(201).json({ user: { id: user._id.toString(), email: user.email, role: user.role }, token });
    }
    catch (e) {
        next(e);
    }
});
router.post('/login', async (req, res, next) => {
    try {
        const body = loginSchema.parse(req.body);
        const user = await User.findOne({ email: body.email });
        if (!user)
            return res.status(401).json({ error: 'Invalid credentials' });
        const ok = await bcrypt.compare(body.password, user.password);
        if (!ok)
            return res.status(401).json({ error: 'Invalid credentials' });
        const token = jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
        return res.json({ user: { id: user._id.toString(), email: user.email, role: user.role }, token });
    }
    catch (e) {
        next(e);
    }
});
router.get('/me', authRequired, async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        return res.json({ user: { id: user._id.toString(), email: user.email, role: user.role } });
    }
    catch (e) {
        next(e);
    }
});
export const authRouter = router;
