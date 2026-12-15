import { odooCall } from './odooClient.ts';

export type ContactInput = {
  name: string;
  email: string;
  phone?: string;
  isCompany?: boolean;
};

export type CreatedContact = {
  id: number;
  name: string;
  email: string;
  phone: string | false;
  is_company: boolean;
};

/**
 * Creates a Contact (res.partner) in Odoo.
 * is_company is readonly on create in this Odoo version, so company flag is written after insert.
 */
export async function createContact(input: ContactInput): Promise<number> {
  const created = await odooCall<number | number[]>('res.partner', 'create', {
    vals_list: [
      {
        name: input.name,
        email: input.email,
        phone: input.phone || false,
      },
    ],
  });

  const id = Array.isArray(created) ? created[0] : created;
  if (input.isCompany ?? true) {
    await odooCall('res.partner', 'write', {
      ids: [id],
      vals: { is_company: true },
    });
  }

  return id;
}

export async function findContactByEmail(email: string): Promise<CreatedContact | undefined> {
  const records = await odooCall<CreatedContact[]>('res.partner', 'search_read', {
    domain: [['email', '=', email]],
    fields: ['id', 'name', 'email', 'phone', 'is_company'],
    limit: 1,
  });

  return records[0];
}

export async function readContact(id: number): Promise<CreatedContact> {
  const records = await odooCall<CreatedContact[]>('res.partner', 'read', {
    ids: [id],
    fields: ['id', 'name', 'email', 'phone', 'is_company'],
  });

  const contact = records[0];
  if (!contact) {
    throw new Error(`Contact ${id} was created but could not be read back`);
  }

  return contact;
}

export function uniqueCompanyPayload(): ContactInput {
  const stamp = Date.now();
  return {
    name: `POC Company ${stamp}`,
    email: `poc.company.${stamp}@mabel.technologies.com`,
    phone: '+1234567890',
    isCompany: true,
  };
}
