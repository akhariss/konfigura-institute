import { z } from 'zod';

export const moduleStatusSchema = z.enum(['draft', 'published']);

export const createModuleSchema = z.object({
  course_id: z.string().uuid(),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  order_index: z.number().int().min(0),
  status: moduleStatusSchema.default('draft'),
});

export const updateModuleSchema = createModuleSchema.partial();

export type CreateModuleInput = z.infer<typeof createModuleSchema>;
export type UpdateModuleInput = z.infer<typeof updateModuleSchema>;
