import { createClient } from '@/lib/supabase/server';
import type { Progress } from '@/types/database.types';

export interface CourseReport {
  courseId: string;
  courseTitle: string;
  moduleCount: number;
  lessonCount: number;
  enrollmentCount: number;
  activeEnrollments: number;
  completedEnrollments: number;
  averageCompletionRate: number;
}

export interface UserProgressReport {
  userId: string;
  userName: string;
  userEmail: string;
  enrolledCourses: number;
  completedCourses: number;
  totalLessonsCompleted: number;
  overallProgress: number;
}

export class ReportingService {
  async getCourseReport(courseId: string): Promise<CourseReport | null> {
    const supabase = await createClient();

    const { data: course } = await supabase
      .from('courses')
      .select('id, title')
      .eq('id', courseId)
      .single();

    if (!course) return null;

    const { data: modules } = await supabase
      .from('modules')
      .select('id')
      .eq('course_id', courseId);

    const moduleIds = modules?.map((m) => m.id) ?? [];

    let lessonCount = 0;
    if (moduleIds.length > 0) {
      const { count } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true })
        .in('module_id', moduleIds);
      lessonCount = count ?? 0;
    }

    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('status')
      .eq('course_id', courseId);

    const enrollmentCount = enrollments?.length ?? 0;
    const activeEnrollments = enrollments?.filter((e) => e.status === 'active').length ?? 0;
    const completedEnrollments = enrollments?.filter((e) => e.status === 'completed').length ?? 0;

    const { data: progress } = await supabase
      .from('progress')
      .select('status')
      .eq('course_id', courseId);

    const totalProgress = progress?.length ?? 0;
    const completedProgress = progress?.filter((p) => p.status === 'completed').length ?? 0;
    const averageCompletionRate = totalProgress > 0
      ? Math.round((completedProgress / totalProgress) * 100)
      : 0;

    return {
      courseId: course.id,
      courseTitle: course.title,
      moduleCount: moduleIds.length,
      lessonCount,
      enrollmentCount,
      activeEnrollments,
      completedEnrollments,
      averageCompletionRate,
    };
  }

  async getUserProgressReport(userId: string): Promise<UserProgressReport | null> {
    const supabase = await createClient();

    const { data: user } = await supabase
      .from('users')
      .select('id, full_name, email')
      .eq('id', userId)
      .single();

    if (!user) return null;

    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('status')
      .eq('user_id', userId);

    const enrolledCourses = enrollments?.length ?? 0;
    const completedCourses = enrollments?.filter((e) => e.status === 'completed').length ?? 0;

    const { data: progress } = await supabase
      .from('progress')
      .select('status')
      .eq('user_id', userId);

    const totalLessonsCompleted = progress?.filter((p) => p.status === 'completed').length ?? 0;
    const totalProgress = progress?.length ?? 0;
    const overallProgress = totalProgress > 0
      ? Math.round((totalLessonsCompleted / totalProgress) * 100)
      : 0;

    return {
      userId: user.id,
      userName: user.full_name,
      userEmail: user.email,
      enrolledCourses,
      completedCourses,
      totalLessonsCompleted,
      overallProgress,
    };
  }
}
