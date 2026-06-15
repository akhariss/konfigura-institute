import { createClient } from '@/lib/supabase/server';
import type { Progress } from '@/types/database.types';
import type { UpsertProgressInput } from '@/lib/validations/progress.schema';

export class ProgressRepository {
  async findByUserAndLesson(userId: string, lessonId: string): Promise<Progress | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', userId)
      .eq('lesson_id', lessonId)
      .single();
    if (error) return null;
    return data;
  }

  async findByUserAndCourse(userId: string, courseId: string): Promise<Progress[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', userId)
      .eq('course_id', courseId);
    if (error) throw error;
    return data ?? [];
  }

  async upsert(input: UpsertProgressInput): Promise<Progress> {
    const supabase = await createClient();
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('progress')
      .upsert({
        ...input,
        last_accessed_at: now,
        started_at: input.status !== 'not_started' ? now : null,
        completed_at: input.status === 'completed' ? now : null,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async findByCourseId(courseId: string): Promise<Progress[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('progress')
      .select('*')
      .eq('course_id', courseId);
    if (error) throw error;
    return data ?? [];
  }
}
