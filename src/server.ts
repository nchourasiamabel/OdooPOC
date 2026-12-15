import express from 'express';
import { port } from './config.ts';
import { createContact, readContact, type ContactInput } from './contacts.js';
import {
  createLead,
  findLeadByEmail,
  isPipelineStageName,
  leadUrl,
  moveLeadByEmail,
  pipelineStageNames,
  type LeadInput,
} from './leads.ts';
import { odooCall } from './odooClient.ts';

const app = express();
app.use(express.json());

app.post('/api/contacts', async (req, res) => {
  try {
    const body = req.body as Partial<ContactInput>;

    if (!body.name?.trim() || !body.email?.trim()) {
      return res.status(400).json({
        error: 'Request body requires name and email',
      });
    }

    const payload: ContactInput = {
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone?.trim() || undefined,
      isCompany: body.isCompany ?? true,
    };

    const id = await createContact(payload);
    const contact = await readContact(id);

    return res.status(201).json({
      success: true,
      odooContactId: id,
      contact,
      url: `https://mabel-technologies.odoo.com/odoo/contacts/${id}`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to create Odoo contact',
    });
  }
});

app.post('/api/leads', async (req, res) => {
  try {
    const body = req.body as Partial<LeadInput>;

    if (!body.name?.trim() || !body.email?.trim()) {
      return res.status(400).json({
        error: 'Request body requires name and email',
      });
    }

    const lead = await createLead({
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone?.trim() || undefined,
    });

    return res.status(201).json({
      success: true,
      odooLeadId: lead.id,
      lead,
      url: leadUrl(lead.id),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create Odoo lead';
    console.error(error);
    const status = message.startsWith('Lead already exists') ? 409 : 500;
    return res.status(status).json({ error: message });
  }
});

app.post('/api/leads/move', async (req, res) => {
  try {
    const body = req.body as { email?: string; stage?: string };
    const email = body.email?.trim();
    const stage = body.stage?.trim();

    if (!email || !stage) {
      return res.status(400).json({
        error: 'Request body requires email and stage',
        stages: pipelineStageNames,
      });
    }

    if (!isPipelineStageName(stage)) {
      return res.status(400).json({
        error: `Unknown stage: ${stage}`,
        stages: pipelineStageNames,
      });
    }

    const lead = await moveLeadByEmail(email, stage);

    return res.status(200).json({
      success: true,
      odooLeadId: lead.id,
      lead,
      url: leadUrl(lead.id),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to move Odoo lead';
    console.error(error);
    const status = message.startsWith('No lead found') ? 404 : 500;
    return res.status(status).json({ error: message });
  }
});

app.post('/api/tickets', async (req, res) => {
  try {
    const body = req.body as {
      subject?: string;
      description?: string;
      email?: string;
      team_id?: number | string;
    };

    const subject = body.subject?.trim();
    const email = body.email?.trim();
    const teamId = body.team_id !== undefined ? Number(body.team_id) : undefined;

    if (!subject || !teamId) {
      return res.status(400).json({
        error: 'Request body requires subject and team_id',
      });
    }

    const lead = email ? await findLeadByEmail(email) : undefined;
    const ticketPayload: Record<string, unknown> = {
      name: subject,
      description: body.description?.trim() || '',
      team_id: teamId,
    };

    if (lead && lead.partner_id) {
      ticketPayload.partner_id = lead.partner_id[0];
    }

    const created = await odooCall<number | number[]>('helpdesk.ticket', 'create', {
      vals_list: [ticketPayload],
    });
    const id = Array.isArray(created) ? created[0] : created;

    return res.status(201).json({
      success: true,
      odooTicketId: id,
      ticket: {
        id,
        name: subject,
        email,
        team_id: teamId,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to create Odoo ticket',
    });
  }
});

app.listen(port, () => {
  console.log(`Odoo contact API listening on http://localhost:${port}`);
});
