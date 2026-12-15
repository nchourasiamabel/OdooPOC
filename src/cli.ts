import { createContact, readContact, uniqueCompanyPayload } from './contacts.ts';

async function main() {
  const payload = uniqueCompanyPayload();
  const id = await createContact(payload);
  const contact = await readContact(id);

  console.log('Created Odoo contact:');
  console.log(JSON.stringify(contact, null, 2));
  console.log(`https://mabel-technologies.odoo.com/odoo/contacts/${id}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
