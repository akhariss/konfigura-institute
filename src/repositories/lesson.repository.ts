import { createClient } from '@/lib/supabase/server';
import type { Lesson } from '@/types/database.types';
import type { CreateLessonInput, UpdateLessonInput } from '@/lib/validations/lesson.schema';

export class LessonRepository {
  async findById(id: string): Promise<Lesson | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async findByModuleId(moduleId: string): Promise<Lesson[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('module_id', moduleId)
      .order('order_index', { ascending: true });
    if (error) throw error;
    return data ?? [];
  }

  async create(input: CreateLessonInput): Promise<Lesson> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('lessons')
      .insert(input)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(id: string, input: UpdateLessonInput): Promise<Lesson> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('lessons')
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async delete(id: string): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase.from('lessons').delete().eq('id', id);
    if (error) throw error;
  }
}
