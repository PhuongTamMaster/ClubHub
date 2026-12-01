import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import type { AuthUser } from '../lib/auth.js';
import { HttpError } from '../lib/http-error.js';
import type { EventInput, EventListStatus } from '../schemas/event-schema.js';

const NOT_FOUND = 'Không tìm thấy sự kiện';

/** Only the ORGANIZER who created the event may edit or delete it (US-02). */
function assertCanManage(actor: AuthUser, organizerId: number, action: 'sửa' | 'xóa'): void {
  if (actor.role !== 'ORGANIZER' || actor.id !== organizerId) {
    throw new HttpError(403, `Bạn không có quyền ${action} sự kiện này`);
  }
}

const eventWithCount = {
  _count: { select: { registrations: true } },
} satisfies Prisma.EventInclude;

type EventRow = Prisma.EventGetPayload<{ include: typeof eventWithCount }>;

export interface EventDto {
  id: number;
  title: string;
  clubName: string;
  description: string | null;
  location: string;
  startAt: string;
  endAt: string;
  registrationDeadline: string;
  capacity: number;
  organizerId: number;
  registrationCount: number;
  createdAt: string;
}

function toDto(event: EventRow): EventDto {
  return {
    id: event.id,
    title: event.title,
    clubName: event.clubName,
    description: event.description,
    location: event.location,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    registrationDeadline: event.registrationDeadline.toISOString(),
    capacity: event.capacity,
    organizerId: event.organizerId,
    registrationCount: event._count.registrations,
    createdAt: event.createdAt.toISOString(),
  };
}

/**
 * upcoming: events not ended yet (server clock), earliest start first (US-03).
 * past: ended events, most recent start first, so organizers can look back.
 */
export async function listEvents(status: EventListStatus): Promise<EventDto[]> {
  const now = new Date();
  const events = await prisma.event.findMany({
    where: status === 'upcoming' ? { endAt: { gt: now } } : { endAt: { lte: now } },
    include: eventWithCount,
    orderBy:
      status === 'upcoming'
        ? [{ startAt: 'asc' }, { id: 'asc' }]
        : [{ startAt: 'desc' }, { id: 'desc' }],
  });
  return events.map(toDto);
}

export async function getEvent(id: number): Promise<EventDto> {
  const event = await prisma.event.findUnique({ where: { id }, include: eventWithCount });
  if (!event) throw new HttpError(404, NOT_FOUND);
  return toDto(event);
}

export async function createEvent(input: EventInput, organizerId: number): Promise<EventDto> {
  const event = await prisma.event.create({
    data: { ...input, organizerId },
    include: eventWithCount,
  });
  return toDto(event);
}

export async function updateEvent(
  id: number,
  input: EventInput,
  actor: AuthUser,
): Promise<EventDto> {
  // Count registrations and update in one serializable transaction so a registration
  // arriving concurrently cannot slip in between the capacity check and the write.
  const event = await prisma.$transaction(
    async (tx) => {
      const current = await tx.event.findUnique({ where: { id }, include: eventWithCount });
      if (!current) throw new HttpError(404, NOT_FOUND);

      assertCanManage(actor, current.organizerId, 'sửa');

      const registered = current._count.registrations;
      if (input.capacity < registered) {
        throw new HttpError(409, `Số chỗ không được nhỏ hơn số người đã đăng ký (${registered})`);
      }
      return tx.event.update({ where: { id }, data: input, include: eventWithCount });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
  return toDto(event);
}

export async function deleteEvent(id: number, actor: AuthUser): Promise<void> {
  const current = await prisma.event.findUnique({ where: { id }, select: { organizerId: true } });
  if (!current) throw new HttpError(404, NOT_FOUND);

  assertCanManage(actor, current.organizerId, 'xóa');

  // Registrations are removed by onDelete: Cascade.
  // Filtering on organizerId too keeps the ownership check and the delete in one statement.
  const { count } = await prisma.event.deleteMany({ where: { id, organizerId: actor.id } });
  if (count === 0) throw new HttpError(404, NOT_FOUND);
}
