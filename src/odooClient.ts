import { odooApiKey, odooDb, odooUrl } from './config.ts';

type OdooErrorBody = {
  message?: string;
  name?: string;
};

/**
 * Calls an Odoo 19 JSON-2 method: POST /json/2/{model}/{method}
 * @see https://www.odoo.com/documentation/19.0/developer/reference/external_api.html
 */
export async function odooCall<T>(
  model: string,
  method: string,
  params: Record<string, unknown> = {},
): Promise<T> {
  const response = await fetch(`${odooUrl}/json/2/${model}/${method}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      Authorization: `bearer ${odooApiKey}`,
      'X-Odoo-Database': odooDb,
      'User-Agent': 'odoo-poc-node',
    },
    body: JSON.stringify(params),
  });

  const body = (await response.json()) as T & OdooErrorBody;
  if (!response.ok) {
    throw new Error(body.message ?? `${response.status} ${JSON.stringify(body)}`);
  }

  return body;
}
