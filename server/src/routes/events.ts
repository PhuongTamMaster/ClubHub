import { Router } from 'express';
import { getAuthUser, requireAuth, requireOrganizer } from '../lib/auth.js';
import { HttpError } from '../lib/http-error.js';
import {
  eventCreateSchema,
  eventInputSchema,
  eventListQuerySchema,
  type EventInput,
} from '../schemas/event-schema.js';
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

// Every route below requires a logged-in user (401 otherwise).
eventsRouter.use(requireAuth);

eventsRouter.get('/', async (req, res) => {
  const query = eventListQuerySchema.safeParse(req.query);
  if (!query.success) {
    throw new HttpError(400, query.error.issues[0]?.message ?? 'Dữ liệu gửi lên không hợp lệ');
  }
  res.json(await eventService.listEvents(query.data.status));
});

eventsRouter.get('/:id', async (req, res) => {
  res.json(await eventService.getEvent(parseId(req.params.id)));
});

eventsRouter.post('/', requireOrganizer, async (req, res) => {
  // Start must be in the future on create only; editing an ongoing event stays allowed.
  const input = parseBody(req.body, eventCreateSchema);
  res.status(201).json(await eventService.createEvent(input, getAuthUser(res).id));
});

eventsRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const input = parseBody(req.body, eventInputSchema);
  res.json(await eventService.updateEvent(id, input, getAuthUser(res)));
});

eventsRouter.delete('/:id', async (req, res) => {
  await eventService.deleteEvent(parseId(req.params.id), getAuthUser(res));
  res.status(204).end();
});
