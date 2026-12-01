import { z } from 'zod';

const required = (label: string) => `${label} là bắt buộc`;

/** Non-empty trimmed text; missing, wrong type and blank all give "<label> là bắt buộc". */
const requiredText = (label: string, max: number) =>
  z
    .string({ error: required(label) })
    .trim()
    .min(1, required(label))
    .max(max, `${label} tối đa ${max} ký tự`);

/** ISO 8601 date-time with offset (e.g. 2026-12-01T18:00:00+07:00), converted to a Date (UTC). */
const dateTime = (label: string) =>
  z
    .string({ error: required(label) })
    .min(1, required(label))
    .pipe(z.iso.datetime({ offset: true, error: `${label} không hợp lệ` }))
    .transform((value) => new Date(value));

export const eventInputSchema = z
  .object(
    {
      title: requiredText('Tên sự kiện', 200),
      clubName: requiredText('Tên CLB', 100),
      description: z
        .string({ error: 'Mô tả không hợp lệ' })
        .trim()
        .max(2000, 'Mô tả tối đa 2000 ký tự')
        .nullish()
        .transform((value) => (value ? value : null)),
      location: requiredText('Địa điểm', 200),
      startAt: dateTime('Thời gian bắt đầu'),
      endAt: dateTime('Thời gian kết thúc'),
      registrationDeadline: dateTime('Hạn đăng ký'),
      capacity: z
        .number({
          error: (issue) =>
            issue.input === undefined || issue.input === null
              ? required('Số chỗ')
              : 'Số chỗ phải là một số',
        })
        .int('Số chỗ phải là số nguyên')
        .min(1, 'Số chỗ phải từ 1 đến 500')
        .max(500, 'Số chỗ phải từ 1 đến 500'),
    },
    { error: 'Dữ liệu gửi lên không hợp lệ' },
  )
  // Unknown keys (e.g. organizerId sent by the client) are stripped by z.object.
  .superRefine((data, ctx) => {
    if (data.endAt <= data.startAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['endAt'],
        message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
      });
    }
    if (data.registrationDeadline > data.startAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['registrationDeadline'],
        message: 'Hạn đăng ký phải trước hoặc bằng thời gian bắt đầu',
      });
    }
  });

/** Create only: the event must start after the current time of the server machine. */
export const eventCreateSchema = eventInputSchema.superRefine((data, ctx) => {
  if (data.startAt <= new Date()) {
    ctx.addIssue({
      code: 'custom',
      path: ['startAt'],
      message: 'Thời gian bắt đầu phải sau thời điểm hiện tại',
    });
  }
});

export type EventInput = z.infer<typeof eventInputSchema>;

/** Query for GET /api/events: upcoming (not ended yet, default) or past (already ended). */
export const eventListQuerySchema = z.object({
  status: z
    .enum(['upcoming', 'past'], { error: 'Trạng thái sự kiện không hợp lệ' })
    .default('upcoming'),
});

export type EventListStatus = z.infer<typeof eventListQuerySchema>['status'];
