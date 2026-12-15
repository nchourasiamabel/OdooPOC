import 'dotenv/config';

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const odooUrl = requiredEnv('ODOO_URL').replace(/\/$/, '');
export const odooDb = requiredEnv('ODOO_DB');
export const odooApiKey = requiredEnv('ODOO_API_KEY');
export const port = Number(process.env.PORT ?? 3000);
