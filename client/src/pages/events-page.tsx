import { useEffect, useState } from 'react';
import type { CurrentUser } from '../api/auth';
import {
  createEvent,
  deleteEvent,
  listEvents,
  updateEvent,
  type ClubEvent,
  type EventInput,
} from '../api/events';
import { EventForm } from '../components/EventForm';
import { formatVnDateTime } from '../lib/datetime';

type Mode = { kind: 'list' } | { kind: 'create' } | { kind: 'edit'; event: ClubEvent };

interface Props {
  currentUser: CurrentUser;
}

// Only ORGANIZER users see the create button, and edit/delete only on events they created.
// The server enforces the same rules (403); hiding buttons here is just for usability.
export function EventsPage({ currentUser }: Props) {
  const isOrganizer = currentUser.role === 'ORGANIZER';
  const canManage = (event: ClubEvent) => isOrganizer && event.organizerId === currentUser.id;

  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>({ kind: 'list' });

  const showLoadError = (err: unknown) =>
    setError(err instanceof Error ? err.message : 'Không tải được danh sách sự kiện');

  // Initial load; ignores the result if the page unmounts first.
  useEffect(() => {
    let cancelled = false;
    listEvents()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) showLoadError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function reload() {
    try {
      setEvents(await listEvents());
      setError(null);
    } catch (err) {
      showLoadError(err);
    }
  }

  // On failure these throw, and EventForm shows the error popup.
  async function handleCreate(input: EventInput) {
    const created = await createEvent(input);
    window.alert(`Lưu thành công: đã tạo sự kiện "${created.title}"`);
    setMode({ kind: 'list' });
    await reload();
  }

  async function handleUpdate(id: number, input: EventInput) {
    const updated = await updateEvent(id, input);
    window.alert(`Lưu thành công: đã cập nhật sự kiện "${updated.title}"`);
    setMode({ kind: 'list' });
    await reload();
  }

  async function handleDelete(event: ClubEvent) {
    const warning =
      event.registrationCount > 0
        ? `\n${event.registrationCount} lượt đăng ký của sự kiện này cũng sẽ bị xóa.`
        : '';
    if (!window.confirm(`Xóa sự kiện "${event.title}"?${warning}`)) return;
    try {
      await deleteEvent(event.id);
      setNotice('Đã xóa sự kiện');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không xóa được sự kiện');
    }
    await reload();
  }

  if (mode.kind !== 'list') {
    return (
      <EventForm
        key={mode.kind === 'edit' ? mode.event.id : 'new'}
        event={mode.kind === 'edit' ? mode.event : undefined}
        onSubmit={(input) =>
          mode.kind === 'edit' ? handleUpdate(mode.event.id, input) : handleCreate(input)
        }
        onCancel={() => setMode({ kind: 'list' })}
      />
    );
  }

  return (
    <section>
      <div className="page-header">
        <h2>Sự kiện</h2>
        {isOrganizer && (
          <button
            className="primary"
            onClick={() => {
              setNotice(null);
              setMode({ kind: 'create' });
            }}
          >
            + Tạo sự kiện
          </button>
        )}
      </div>

      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Đang tải…</p>
      ) : events.length === 0 ? (
        <p className="empty">Chưa có sự kiện nào.</p>
      ) : (
        <ul className="event-list">
          {events.map((event) => (
            <li key={event.id} className="card">
              <div className="event-club">{event.clubName}</div>
              <h3>{event.title}</h3>
              <dl>
                <dt>Thời gian</dt>
                <dd>
                  {formatVnDateTime(event.startAt)} – {formatVnDateTime(event.endAt)}
                </dd>
                <dt>Địa điểm</dt>
                <dd>{event.location}</dd>
                <dt>Hạn đăng ký</dt>
                <dd>{formatVnDateTime(event.registrationDeadline)}</dd>
                <dt>Đăng ký</dt>
                <dd>
                  {event.registrationCount}/{event.capacity}
                </dd>
              </dl>
              {event.description && <p className="description">{event.description}</p>}
              {canManage(event) && (
                <div className="actions">
                  <button
                    onClick={() => {
                      setNotice(null);
                      setMode({ kind: 'edit', event });
                    }}
                  >
                    Sửa
                  </button>
                  <button className="danger" onClick={() => void handleDelete(event)}>
                    Xóa
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
