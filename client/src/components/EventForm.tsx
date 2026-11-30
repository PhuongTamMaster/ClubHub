import { useId, useState, type FormEvent } from 'react';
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

type TimeField = 'startAt' | 'endAt' | 'registrationDeadline';
type TimeErrors = Partial<Record<TimeField, string>>;

const parseVn = (value: string): Date | null => (value ? new Date(vnInputToIso(value)) : null);

/**
 * Instant feedback mirroring the server rules (same messages); the server still re-checks on save.
 * "Now" is the browser clock here; the server's clock is authoritative.
 */
function validateTimes(state: FormState, isCreate: boolean): TimeErrors {
  const start = parseVn(state.startAt);
  const end = parseVn(state.endAt);
  const deadline = parseVn(state.registrationDeadline);
  const errors: TimeErrors = {};
  if (isCreate && start && start.getTime() <= Date.now()) {
    errors.startAt = 'Thời gian bắt đầu phải sau thời điểm hiện tại';
  }
  if (start && end && end <= start) {
    errors.endAt = 'Thời gian kết thúc phải sau thời gian bắt đầu';
  }
  if (start && deadline && deadline > start) {
    errors.registrationDeadline = 'Hạn đăng ký phải trước hoặc bằng thời gian bắt đầu';
  }
  return errors;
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
  const [timeErrors, setTimeErrors] = useState<TimeErrors>({});
  const isCreate = !event;
  const hasTimeErrors = Object.keys(timeErrors).length > 0;

  const set = (field: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Time fields are validated as soon as they change.
  const setTime = (field: TimeField) => (e: { target: { value: string } }) => {
    const next = { ...form, [field]: e.target.value };
    setForm(next);
    setTimeErrors(validateTimes(next, isCreate));
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // Re-check: "now" may have passed the chosen start time since it was entered.
    const errors = validateTimes(form, isCreate);
    setTimeErrors(errors);
    if (Object.keys(errors).length > 0) return;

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
    // noValidate: messages come from our own checks / the server so they match US-02 exactly.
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
        <TimeInput
          label="Bắt đầu"
          value={form.startAt}
          onChange={setTime('startAt')}
          error={timeErrors.startAt}
        />
        <TimeInput
          label="Kết thúc"
          value={form.endAt}
          onChange={setTime('endAt')}
          error={timeErrors.endAt}
        />
      </div>
      <div className="row">
        <TimeInput
          label="Hạn đăng ký"
          value={form.registrationDeadline}
          onChange={setTime('registrationDeadline')}
          error={timeErrors.registrationDeadline}
        />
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
        <button type="submit" className="primary" disabled={saving || hasTimeErrors}>
          {saving ? 'Đang lưu…' : 'Lưu'}
        </button>
        <button type="button" onClick={onCancel} disabled={saving}>
          Hủy
        </button>
      </div>
    </form>
  );
}

interface TimeInputProps {
  label: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  error?: string;
}

/** datetime-local input (Vietnam time) with its validation message shown right below. */
function TimeInput({ label, value, onChange, error }: TimeInputProps) {
  const errorId = useId();
  return (
    <label>
      {label}
      <input
        type="datetime-local"
        value={value}
        onChange={onChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
