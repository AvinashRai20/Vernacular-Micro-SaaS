import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createApiRouter } from './routes/api.js';
import { errorHandler } from './middleware/errorHandler.js';
import { connectMongo } from './db/mongo.js';
const app = express();
await connectMongo();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.get('/health', (_req, res) => {
    res.json({ ok: true });
});
app.use('/api', createApiRouter());
app.use(errorHandler);
const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`[backend] listening on :${port}`);
});
