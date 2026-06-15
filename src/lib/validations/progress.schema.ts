import { z } from 'zod';

export const progressStatusSchema = z.enum(['not_started', 'in_progress', 'completed']);

export const upsertProgressSchema = z.object({
  user_id: z.string().uuid(),
  lesson_id: z.string().uuid(),
  module_id: z.string().uuid(),
  course_id: z.string().uuid(),
  status: progressStatusSchema,
});

export type UpsertProgressInput = z.infer<typeof upsertProgressSchema>;
