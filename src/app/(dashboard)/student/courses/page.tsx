import { createClient } from '@/lib/supabase/server';
import { StudentCoursesGrid } from './student-courses-grid';

export default async function StudentCoursesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  // Get enrolled courses
  const { data: enrollments } = await supabase
    .from('enrollments')
    .select('*')
    .eq('user_id', user.id);

  const enrolledCourseIds = enrollments?.map((e) => e.course_id) ?? [];

  // Get all published courses
  const { data: courses } = await supabase
    .from('courses')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  // Get progress for enrolled courses
  const { data: allProgress } = enrolledCourseIds.length > 0
    ? await supabase
        .from('progress')
        .select('*')
        .eq('user_id', user.id)
        .in('course_id', enrolledCourseIds)
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Courses</h1>
        <p className="text-muted-foreground">Browse and continue your learning</p>
      </div>
      <StudentCoursesGrid
        courses={courses ?? []}
        enrollments={enrollments ?? []}
        progress={allProgress ?? []}
        userId={user.id}
      />
    </div>
  );
}
