import { createClient } from '@/lib/supabase/server';

export interface DashboardStats {
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
  completionRate: number;
}

export interface EnrollmentStat {
  month: string;
  count: number;
}

export interface CourseCompletionStat {
  courseId: string;
  courseTitle: string;
  enrollmentCount: number;
  completionCount: number;
  completionRate: number;
}

export class AnalyticsService {
  async getDashboardStats(): Promise<DashboardStats> {
    const supabase = await createClient();

    const [usersRes, coursesRes, enrollmentsRes, progressRes] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('courses').select('*', { count: 'exact', head: true }),
      supabase.from('enrollments').select('*', { count: 'exact', head: true }),
      supabase.from('progress').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
    ]);

    const totalProgress = await supabase.from('progress').select('*', { count: 'exact', head: true });

    const totalCompleted = progressRes.count ?? 0;
    const totalProgressRecords = totalProgress.count ?? 0;
    const completionRate = totalProgressRecords > 0
      ? Math.round((totalCompleted / totalProgressRecords) * 100)
      : 0;

    return {
      totalUsers: usersRes.count ?? 0,
      totalCourses: coursesRes.count ?? 0,
      totalEnrollments: enrollmentsRes.count ?? 0,
      completionRate,
    };
  }

  async getEnrollmentStats(): Promise<EnrollmentStat[]> {
    const supabase = await createClient();
    const { data } = await supabase
      .from('enrollments')
      .select('enrolled_at')
      .order('enrolled_at', { ascending: true });

    if (!data) return [];

    // Group by month
    const grouped: Record<string, number> = {};
    for (const enrollment of data) {
      const month = new Date(enrollment.enrolled_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
      });
      grouped[month] = (grouped[month] || 0) + 1;
    }

    return Object.entries(grouped).map(([month, count]) => ({ month, count }));
  }

  async getCourseCompletionStats(): Promise<CourseCompletionStat[]> {
    const supabase = await createClient();
    const { data: courses } = await supabase.from('courses').select('id, title');
    if (!courses) return [];

    const stats: CourseCompletionStat[] = [];
    for (const course of courses) {
      const { count: enrollmentCount } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', course.id);

      const { count: completionCount } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', course.id)
        .eq('status', 'completed');

      const rate = (enrollmentCount ?? 0) > 0
        ? Math.round(((completionCount ?? 0) / (enrollmentCount ?? 1)) * 100)
        : 0;

      stats.push({
        courseId: course.id,
        courseTitle: course.title,
        enrollmentCount: enrollmentCount ?? 0,
        completionCount: completionCount ?? 0,
        completionRate: rate,
      });
    }

    return stats;
  }
}
