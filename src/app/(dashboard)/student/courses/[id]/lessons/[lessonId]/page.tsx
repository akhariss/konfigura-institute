import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MarkCompleteButton } from './mark-complete-button';

export default async function LessonViewerPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  const { id: courseId, lessonId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: lesson } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .single();
  if (!lesson) notFound();

  const { data: module } = await supabase
    .from('modules')
    .select('*')
    .eq('id', lesson.module_id)
    .single();

  const { data: progressRecord } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single();

  const isCompleted = progressRecord?.status === 'completed';

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href={`/student/courses/${courseId}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              {module && (
                <p className="text-sm text-muted-foreground mb-1">{module.title}</p>
              )}
              <CardTitle className="text-2xl">{lesson.title}</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{lesson.content_type}</Badge>
              {isCompleted && (
                <Badge className="bg-green-600">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Completed
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <div className="whitespace-pre-wrap text-foreground leading-relaxed">
              {lesson.content}
            </div>
          </div>
        </CardContent>
      </Card>

      <MarkCompleteButton
        userId={user.id}
        lessonId={lesson.id}
        moduleId={lesson.module_id}
        courseId={courseId}
        isCompleted={isCompleted}
      />
    </div>
  );
}
