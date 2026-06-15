import { NextResponse } from 'next/server';
import { AnalyticsService } from '@/services/analytics.service';
import { withAdmin } from '@/lib/auth/guards';

const analyticsService = new AnalyticsService();

export const GET = withAdmin(async (request) => {
  const url = new URL(request.url);
  const type = url.searchParams.get('type');

  if (type === 'enrollments') {
    const stats = await analyticsService.getEnrollmentStats();
    return NextResponse.json({ stats });
  }

  if (type === 'course-completion') {
    const stats = await analyticsService.getCourseCompletionStats();
    return NextResponse.json({ stats });
  }

  const stats = await analyticsService.getDashboardStats();
  return NextResponse.json({ stats });
});
