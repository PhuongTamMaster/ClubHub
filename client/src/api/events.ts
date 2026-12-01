export interface ClubEvent {
  id: number;
  title: string;
  clubName: string;
  description: string | null;
  location: string;
  startAt: string; // ISO 8601, UTC
  endAt: string;
  registrationDeadline: string;
  capacity: number;
  organizerId: number;
  registrationCount: number;
  createdAt: string;
}

/** Body for create/update. Dates are ISO 8601 strings with offset. */
export interface EventInput {
  title: string;
  clubName: string;
  description: string | null;
  location: string;
  startAt: string;
  endAt: string;
  registrationDeadline: string;
  capacity: number | null;
}

/** Error carrying the Vietnamese message returned by the server. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError(0, 'Không kết nối được máy chủ');
  }
  if (res.status === 204) return undefined as T;

  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : 'Đã xảy ra lỗi, vui lòng thử lại';
    throw new ApiError(res.status, message);
  }
  return data as T;
}

export type EventListStatus = 'upcoming' | 'past';

export const listEvents = (status: EventListStatus) =>
  request<ClubEvent[]>(`/events?status=${status}`);

export const getEvent = (id: number) => request<ClubEvent>(`/events/${id}`);

export const createEvent = (input: EventInput) =>
  request<ClubEvent>('/events', { method: 'POST', body: JSON.stringify(input) });

export const updateEvent = (id: number, input: EventInput) =>
  request<ClubEvent>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(input) });

export const deleteEvent = (id: number) =>
  request<void>(`/events/${id}`, { method: 'DELETE' });
