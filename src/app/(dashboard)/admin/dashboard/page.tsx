import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { StatsCards } from './stats-cards';
import { EnrollmentChart } from './enrollment-chart';
import { RecentCourses } from './recent-courses';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [usersRes, coursesRes, enrollmentsRes, progressRes, totalProgressRes] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('courses').select('*', { count: 'exact', head: true }),
    supabase.from('enrollments').select('*', { count: 'exact', head: true }),
    supabase.from('progress').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
    supabase.from('progress').select('*', { count: 'exact', head: true }),
  ]);

  const { data: recentCourses } = await supabase
    .from('courses')
    .select('id, title, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5);

  const { data: enrollmentData } = await supabase
    .from('enrollments')
    .select('enrolled_at')
    .order('enrolled_at', { ascending: true });

  const totalCompleted = progressRes.count ?? 0;
  const totalProgressRecords = totalProgressRes.count ?? 0;
  const completionRate = totalProgressRecords > 0
    ? Math.round((totalCompleted / totalProgressRecords) * 100)
    : 0;

  // Group enrollments by month
  const enrollmentsByMonth: Record<string, number> = {};
  if (enrollmentData) {
    for (const e of enrollmentData) {
      const month = new Date(e.enrolled_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
      enrollmentsByMonth[month] = (enrollmentsByMonth[month] || 0) + 1;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your learning platform</p>
      </div>

      <StatsCards
        totalUsers={usersRes.count ?? 0}
        totalCourses={coursesRes.count ?? 0}
        totalEnrollments={enrollmentsRes.count ?? 0}
        completionRate={completionRate}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <EnrollmentChart data={Object.entries(enrollmentsByMonth).map(([month, count]) => ({ month, count }))} />
        <RecentCourses courses={recentCourses ?? []} />
      </div>
    </div>
  );
}
