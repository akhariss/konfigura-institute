import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/utils/format';

interface Course {
  id: string;
  title: string;
  status: string;
  created_at: string;
}

interface RecentCoursesProps {
  courses: Course[];
}

export function RecentCourses({ courses }: RecentCoursesProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Courses</CardTitle>
        <Link href="/admin/courses" className="text-sm text-primary hover:underline">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {courses.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No courses yet</p>
        ) : (
          <div className="space-y-3">
            {courses.map((course) => (
              <div key={course.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{course.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(course.created_at)}</p>
                </div>
                <Badge variant={course.status === 'published' ? 'default' : 'secondary'}>
                  {course.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
