import { Users, BookOpen, UserCheck, TrendingUp } from 'lucide-react';
import { StatsCard } from '@/components/shared/stats-card';

interface StatsCardsProps {
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
  completionRate: number;
}

export function StatsCards({ totalUsers, totalCourses, totalEnrollments, completionRate }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatsCard title="Total Users" value={totalUsers} description="Registered users" />
      <StatsCard title="Total Courses" value={totalCourses} description="Available courses" />
      <StatsCard title="Enrollments" value={totalEnrollments} description="Active enrollments" />
      <StatsCard title="Completion Rate" value={`${completionRate}%`} description="Overall completion" />
    </div>
  );
}
