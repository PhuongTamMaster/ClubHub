import { useState, type FormEvent } from 'react';
import type { ClubEvent, EventInput } from '../api/events';
import { isoToVnInput, vnInputToIso } from '../lib/datetime';

interface FormState {
  title: string;
  clubName: string;
  description: string;
  location: string;
  startAt: string; // datetime-local value, Vietnam time
  endAt: string;
  registrationDeadline: string;
  capacity: string;
}

function toFormState(event?: ClubEvent): FormState {
  return {
    title: event?.title ?? '',
    clubName: event?.clubName ?? '',
    description: event?.description ?? '',
    location: event?.location ?? '',
    startAt: event ? isoToVnInput(event.startAt) : '',
    endAt: event ? isoToVnInput(event.endAt) : '',
    registrationDeadline: event ? isoToVnInput(event.registrationDeadline) : '',
    capacity: event ? String(event.capacity) : '',
  };
}

function toInput(state: FormState): EventInput {
  return {
    title: state.title,
    clubName: state.clubName,
    description: state.description.trim() ? state.description : null,
    location: state.location,
    startAt: vnInputToIso(state.startAt),
    endAt: vnInputToIso(state.endAt),
    registrationDeadline: vnInputToIso(state.registrationDeadline),
    capacity: state.capacity.trim() === '' ? null : Number(state.capacity),
  };
}

interface EventFormProps {
  /** Event being edited; omit to create a new one. */
  event?: ClubEvent;
  /** Saves the event; throws with a user-facing message on failure (shown in a popup). */
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel: () => void;
}

export function EventForm({ event, onSubmit, onCancel }: EventFormProps) {
  const [form, setForm] = useState<FormState>(() => toFormState(event));
  const [saving, setSaving] = useState(false);

  const set = (field: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    let failure: string | null = null;
    try {
      await onSubmit(toInput(form));
    } catch (err) {
      failure = err instanceof Error ? err.message : 'Đã xảy ra lỗi, vui lòng thử lại';
    }
    setSaving(false);
    // Popup after re-enabling the form; the form keeps the entered data so the user can fix it.
    if (failure) window.alert(`Lưu không thành công: ${failure}`);
  }

  return (
    // noValidate: validation messages come from the server so they match US-02 exactly.
    <form className="card event-form" onSubmit={handleSubmit} noValidate>
      <h2>{event ? 'Sửa sự kiện' : 'Tạo sự kiện'}</h2>

      <label>
        Tên sự kiện
        <input value={form.title} onChange={set('title')} maxLength={200} />
      </label>
      <label>
        Tên CLB
        <input value={form.clubName} onChange={set('clubName')} maxLength={100} />
      </label>
      <label>
        Địa điểm
        <input value={form.location} onChange={set('location')} maxLength={200} />
      </label>
      <div className="row">
        <label>
          Bắt đầu
          <input type="datetime-local" value={form.startAt} onChange={set('startAt')} />
        </label>
        <label>
          Kết thúc
          <input type="datetime-local" value={form.endAt} onChange={set('endAt')} />
        </label>
      </div>
      <div className="row">
        <label>
          Hạn đăng ký
          <input
            type="datetime-local"
            value={form.registrationDeadline}
            onChange={set('registrationDeadline')}
          />
        </label>
        <label>
          Số chỗ (1–500)
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={500}
            value={form.capacity}
            onChange={set('capacity')}
          />
        </label>
      </div>
      <label>
        Mô tả (không bắt buộc)
        <textarea rows={3} value={form.description} onChange={set('description')} maxLength={2000} />
      </label>
      <p className="hint">Thời gian theo giờ Việt Nam (GMT+7).</p>

      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Đang lưu…' : 'Lưu'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Hủy
        </button>
      </div>
    </form>
  );
}
