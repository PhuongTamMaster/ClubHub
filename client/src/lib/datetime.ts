// All times are stored in UTC; users see and enter Vietnam time (Asia/Ho_Chi_Minh).
const TIME_ZONE = 'Asia/Ho_Chi_Minh';
// Vietnam has no daylight saving time, so the offset is always +07:00.
const VN_OFFSET = '+07:00';

const displayFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE,
  dateStyle: 'short',
  timeStyle: 'short',
});

/** "01/12/2026, 18:00" style string in Vietnam time. */
export function formatVnDateTime(iso: string): string {
  return displayFormat.format(new Date(iso));
}

const partsFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** UTC ISO string -> value for <input type="datetime-local"> in Vietnam time ("YYYY-MM-DDTHH:mm"). */
export function isoToVnInput(iso: string): string {
  const parts = Object.fromEntries(
    partsFormat.formatToParts(new Date(iso)).map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** <input type="datetime-local"> value (Vietnam time) -> ISO string with offset; "" stays "". */
export function vnInputToIso(value: string): string {
  return value ? `${value}:00${VN_OFFSET}` : '';
}
