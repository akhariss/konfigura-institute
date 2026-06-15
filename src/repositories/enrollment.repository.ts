import { createClient } from '@/lib/supabase/server';
import type { Enrollment, EnrollmentStatus } from '@/types/database.types';
import type { CreateEnrollmentInput } from '@/lib/validations/enrollment.schema';

export class EnrollmentRepository {
  async findById(id: string): Promise<Enrollment | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  }

  async findByUserId(userId: string): Promise<Enrollment[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('user_id', userId)
      .order('enrolled_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  async findByCourseId(courseId: string): Promise<Enrollment[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('course_id', courseId)
      .order('enrolled_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  async create(input: CreateEnrollmentInput): Promise<Enrollment> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('enrollments')
      .insert({ ...input, enrolled_at: new Date().toISOString(), status: 'active' })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async updateStatus(id: string, status: EnrollmentStatus): Promise<Enrollment> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('enrollments')
      .update({
        status,
        completed_at: status === 'completed' ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}
