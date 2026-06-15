import { z } from 'zod';

export const enrollmentStatusSchema = z.enum(['active', 'completed', 'dropped']);

export const createEnrollmentSchema = z.object({
  user_id: z.string().uuid(),
  course_id: z.string().uuid(),
});

export const updateEnrollmentSchema = z.object({
  status: enrollmentStatusSchema,
});

export type CreateEnrollmentInput = z.infer<typeof createEnrollmentSchema>;
export type UpdateEnrollmentInput = z.infer<typeof updateEnrollmentSchema>;
