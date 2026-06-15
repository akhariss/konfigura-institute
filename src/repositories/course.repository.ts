import { createClient } from '@/lib/supabase/server';
import type { Course, CourseStatus } from '@/types/database.types';
import type { CreateCourseInput, UpdateCourseInput } from '@/lib/validations/course.schema';

export class CourseRepository {
  async findById(id: string): Promise<Course | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async findAll(): Promise<Course[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  async findByStatus(status: CourseStatus): Promise<Course[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  async create(input: CreateCourseInput & { created_by: string }): Promise<Course> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('courses')
      .insert(input)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(id: string, input: UpdateCourseInput): Promise<Course> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('courses')
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async delete(id: string): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (error) throw error;
  }
}
