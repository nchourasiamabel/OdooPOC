import { findContactByEmail } from './contacts.ts';
import { odooCall } from './odooClient.ts';

export const pipelineStageNames = [
  'New_Lead_Awareness_Stage',
  'Qualifying_Leads_Active_Evaluation',
  'Qualified_Leads_Consideration_Stage',
  'Potential_Subscriber_Moment_of_Purchase',
  'Subscribed_User_Purchase_Stage',
  'Trigger_Retention_Stage',
  'Trigger_Churn_Stage',
  'Loyalty_Loop',

  // 'Lead',
  // 'OnBoarded',
  // 'PotencialCustomer',
  // 'Subscribed',
  // 'LoyalCustomer',
  // 'ChurnedCustomer'
] as const;

export type PipelineStageName = (typeof pipelineStageNames)[number];

export type LeadInput = {
  name: string;
  email: string;
  phone?: string;
};

export type LeadRecord = {
  id: number;
  name: string;
  email_from: string;
  phone: string | false;
  partner_id: [number, string] | false;
  stage_id: [number, string];
  type: string;
};

let stageIdByName: Map<string, number> | undefined;

async function getStageId(stageName: PipelineStageName): Promise<number> {
  if (!stageIdByName) {
    const stages = await odooCall<Array<{ id: number; name: string }>>('crm.stage', 'search_read', {
      domain: [],
      fields: ['id', 'name'],
    });
    stageIdByName = new Map(stages.map((stage) => [stage.name, stage.id]));
  }

  const stageId = stageIdByName.get(stageName);
  if (!stageId) {
    throw new Error(`Unknown CRM stage: ${stageName}`);
  }

  return stageId;
}

export function isPipelineStageName(value: string): value is PipelineStageName {
  return (pipelineStageNames as readonly string[]).includes(value);
}

export async function findLeadByEmail(email: string): Promise<LeadRecord | undefined> {
  const records = await odooCall<LeadRecord[]>('crm.lead', 'search_read', {
    domain: [['email_from', '=', email]],
    fields: ['id', 'name', 'email_from', 'phone', 'partner_id', 'stage_id', 'type'],
    limit: 1,
    order: 'id desc',
  });

  return records[0];
}

export async function readLead(id: number): Promise<LeadRecord> {
  const records = await odooCall<LeadRecord[]>('crm.lead', 'read', {
    ids: [id],
    fields: ['id', 'name', 'email_from', 'phone', 'partner_id', 'stage_id', 'type'],
  });

  const lead = records[0];
  if (!lead) {
    throw new Error(`Lead ${id} could not be read back`);
  }

  return lead;
}

/**
 * Creates a CRM opportunity in the Lead lane.
 * Attaches an existing Contact with the same email when one exists.
 */
export async function createLead(input: LeadInput): Promise<LeadRecord> {
  const existing = await findLeadByEmail(input.email);
  if (existing) {
    throw new Error(`Lead already exists for ${input.email} (id ${existing.id})`);
  }

  const contact = await findContactByEmail(input.email);
  const stageId = await getStageId('New_Lead_Awareness_Stage');
  // const stageId = await getStageId('Lead');
  const vals: Record<string, unknown> = {
    name: input.name,
    email_from: input.email,
    phone: input.phone || false,
    type: 'opportunity',
    stage_id: stageId,
  };

  if (contact) {
    vals.partner_id = contact.id;
  }

  const created = await odooCall<number | number[]>('crm.lead', 'create', {
    vals_list: [vals],
  });
  const id = Array.isArray(created) ? created[0] : created;

  return readLead(id);
}

export async function moveLeadByEmail(
  email: string,
  stageName: PipelineStageName,
): Promise<LeadRecord> {
  const lead = await findLeadByEmail(email);
  if (!lead) {
    throw new Error(`No lead found for ${email}`);
  }

  const stageId = await getStageId(stageName);
  await odooCall('crm.lead', 'write', {
    ids: [lead.id],
    vals: { stage_id: stageId },
  });

  return readLead(lead.id);
}

export function leadUrl(id: number): string {
  return `https://mabel-technologies.odoo.com/odoo/crm/${id}`;
}
