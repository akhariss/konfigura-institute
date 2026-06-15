import { createClient } from '@/lib/supabase/server';
import type { Module } from '@/types/database.types';
import type { CreateModuleInput, UpdateModuleInput } from '@/lib/validations/module.schema';

export class ModuleRepository {
  async findById(id: string): Promise<Module | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async findByCourseId(courseId: string): Promise<Module[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('course_id', courseId)
      .order('order_index', { ascending: true });
    if (error) throw error;
    return data ?? [];
  }

  async create(input: CreateModuleInput): Promise<Module> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('modules')
      .insert(input)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async update(id: string, input: UpdateModuleInput): Promise<Module> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('modules')
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async delete(id: string): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase.from('modules').delete().eq('id', id);
    if (error) throw error;
  }
}
