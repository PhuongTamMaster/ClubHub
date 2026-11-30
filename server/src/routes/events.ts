import { Router } from 'express';
import { HttpError } from '../lib/http-error.js';
import {
  eventCreateSchema,
  eventInputSchema,
  type EventInput,
} from '../schemas/event-schema.js';
import { getDevOrganizerId } from '../services/dev-user.js';
import * as eventService from '../services/event-service.js';

export const eventsRouter = Router();

function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0) throw new HttpError(404, 'Không tìm thấy sự kiện');
  return id;
}

function parseBody(
  body: unknown,
  schema: typeof eventInputSchema | typeof eventCreateSchema,
): EventInput {
  const result = schema.safeParse(body);
  if (!result.success) {
    // Report the first problem so the user sees one clear Vietnamese message.
    throw new HttpError(400, result.error.issues[0]?.message ?? 'Dữ liệu gửi lên không hợp lệ');
  }
  return result.data;
}

// TODO(US-01): every route below must require a logged-in user (401 otherwise).

eventsRouter.get('/', async (_req, res) => {
  res.json(await eventService.listEvents());
});

eventsRouter.get('/:id', async (req, res) => {
  res.json(await eventService.getEvent(parseId(req.params.id)));
});

eventsRouter.post('/', async (req, res) => {
  // Start must be in the future on create only; editing an ongoing event stays allowed.
  const input = parseBody(req.body, eventCreateSchema);
  // TODO(US-01): require role ORGANIZER (403) and use the logged-in user's id here.
  const organizerId = await getDevOrganizerId();
  res.status(201).json(await eventService.createEvent(input, organizerId));
});

eventsRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseBody(req.body, eventInputSchema);
  // TODO(US-01): pass the logged-in user so the service can enforce "creator only" (403).
  res.json(await eventService.updateEvent(id, input));
});

eventsRouter.delete('/:id', async (req, res) => {
  // TODO(US-01): pass the logged-in user so the service can enforce "creator only" (403).
  await eventService.deleteEvent(parseId(req.params.id));
  res.status(204).end();
});
