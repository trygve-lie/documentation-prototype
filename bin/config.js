const NODE_ENV = process.env.NODE_ENV ?? 'development';

try { process.loadEnvFile(`.env.${NODE_ENV}`); } catch {}
try { process.loadEnvFile('.env'); } catch {}

export const PORT = Number(process.env.PORT ?? 3000);
