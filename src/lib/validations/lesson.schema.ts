import { z } from 'zod';

export const lessonStatusSchema = z.enum(['draft', 'published']);
export const contentTypeSchema = z.enum(['text', 'video', 'quiz', 'assignment']);

export const createLessonSchema = z.object({
  module_id: z.string().uuid(),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  content: z.string().min(1, 'Content is required'),
  content_type: contentTypeSchema,
  order_index: z.number().int().min(0),
  duration_minutes: z.number().int().min(0).nullable().optional(),
  status: lessonStatusSchema.default('draft'),
});

export const updateLessonSchema = createLessonSchema.partial();

export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;
