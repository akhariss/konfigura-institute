'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/shared/progress-bar';
import { EmptyState } from '@/components/shared/empty-state';
import type { Course, Enrollment, Progress } from '@/types/database.types';

interface StudentCoursesGridProps {
  courses: Course[];
  enrollments: Enrollment[];
  progress: Progress[];
  userId: string;
}

export function StudentCoursesGrid({ courses, enrollments, progress, userId }: StudentCoursesGridProps) {
  const router = useRouter();
  const enrolledCourseIds = new Set(enrollments.map((e) => e.course_id));

  const handleEnroll = async (courseId: string) => {
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, course_id: courseId }),
      });
      if (!res.ok) throw new Error('Failed to enroll');
      router.refresh();
    } catch (err) {
      console.error('Failed to enroll:', err);
    }
  };

  const getCourseProgress = (courseId: string): number => {
    const courseProgress = progress.filter((p) => p.course_id === courseId);
    if (courseProgress.length === 0) return 0;
    const completed = courseProgress.filter((p) => p.status === 'completed').length;
    return Math.round((completed / courseProgress.length) * 100);
  };

  if (courses.length === 0) {
    return <EmptyState title="No courses available" description="There are no published courses yet." />;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => {
        const isEnrolled = enrolledCourseIds.has(course.id);
        const progressValue = isEnrolled ? getCourseProgress(course.id) : 0;

        return (
          <Card key={course.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                {isEnrolled && (
                  <Badge variant="secondary">Enrolled</Badge>
                )}
              </div>
              <CardTitle className="mt-3">{course.title}</CardTitle>
              <CardDescription className="line-clamp-2">{course.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              {isEnrolled && (
                <ProgressBar value={progressValue} label={`${progressValue}% complete`} />
              )}
            </CardContent>
            <CardFooter>
              {isEnrolled ? (
                <Link href={`/student/courses/${course.id}`} className="w-full">
                  <Button className="w-full">Continue Learning</Button>
                </Link>
              ) : (
                <Button className="w-full" onClick={() => handleEnroll(course.id)}>
                  Enroll Now
                </Button>
              )}
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
