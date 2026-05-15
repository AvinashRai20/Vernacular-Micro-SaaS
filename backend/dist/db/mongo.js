import mongoose from 'mongoose';
import { env } from '../config/env.js';
let connected = false;
export async function connectMongo() {
    if (connected)
        return;
    await mongoose.connect(env.mongoUrl);
    connected = true;
    // eslint-disable-next-line no-console
    console.log('[backend] connected to mongo');
}
