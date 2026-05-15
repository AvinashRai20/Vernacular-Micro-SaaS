import 'dotenv/config';
function requireEnv(name) {
    const val = process.env[name];
    if (!val)
        throw new Error(`Missing env: ${name}`);
    return val;
}
export const env = {
    port: Number(process.env.PORT || 4000),
    jwtSecret: requireEnv('JWT_SECRET'),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    mongoUrl: process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/vernacular_micro_saas'
};
