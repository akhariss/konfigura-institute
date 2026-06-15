import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Circle, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ProgressBar } from '@/components/shared/progress-bar';
import { formatDuration } from '@/utils/format';

export default async function StudentCourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: course } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .single();
  if (!course) notFound();

  const { data: modules } = await supabase
    .from('modules')
    .select('*')
    .eq('course_id', id)
    .eq('status', 'published')
    .order('order_index', { ascending: true });

  // Get lessons for all modules
  const moduleIds = modules?.map((m) => m.id) ?? [];
  const { data: lessons } = moduleIds.length > 0
    ? await supabase
        .from('lessons')
        .select('*')
        .in('module_id', moduleIds)
        .eq('status', 'published')
        .order('order_index', { ascending: true })
    : { data: [] };

  // Get user progress
  const { data: progress } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('course_id', id);

  const progressMap = new Map(progress?.map((p) => [p.lesson_id, p.status]) ?? []);
  const totalLessons = lessons?.length ?? 0;
  const completedLessons = progress?.filter((p) => p.status === 'completed').length ?? 0;
  const completionPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/student/courses">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
          <p className="text-muted-foreground">{course.description}</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <ProgressBar value={completionPercentage} className="flex-1" />
            <span className="text-sm font-medium">{completedLessons}/{totalLessons} lessons</span>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {modules?.map((module) => {
          const moduleLessons = lessons?.filter((l) => l.module_id === module.id) ?? [];
          return (
            <Card key={module.id}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {module.order_index + 1}
                  </span>
                  {module.title}
                </CardTitle>
                {module.description && (
                  <p className="text-sm text-muted-foreground">{module.description}</p>
                )}
              </CardHeader>
              <CardContent>
                {moduleLessons.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No lessons in this module yet.</p>
                ) : (
                  <div className="space-y-2">
                    {moduleLessons.map((lesson) => {
                      const status = progressMap.get(lesson.id) ?? 'not_started';
                      return (
                        <Link
                          key={lesson.id}
                          href={`/student/courses/${id}/lessons/${lesson.id}`}
                          className="flex items-center justify-between rounded-md border p-3 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            {status === 'completed' ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            ) : status === 'in_progress' ? (
                              <Circle className="h-5 w-5 text-primary" />
                            ) : (
                              <Circle className="h-5 w-5 text-muted-foreground" />
                            )}
                            <div>
                              <p className="font-medium">{lesson.title}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Badge variant="outline" className="text-xs">{lesson.content_type}</Badge>
                                {lesson.duration_minutes && (
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatDuration(lesson.duration_minutes)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
