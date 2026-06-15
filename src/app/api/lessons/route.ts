import { NextResponse } from 'next/server';
import { LessonService } from '@/services/lesson.service';
import { withAuth, withRole } from '@/lib/auth/guards';
import { createLessonSchema } from '@/lib/validations/lesson.schema';

const lessonService = new LessonService();

export const GET = withAuth(async (request) => {
  const url = new URL(request.url);
  const moduleId = url.searchParams.get('moduleId');
  if (!moduleId) {
    return NextResponse.json({ error: 'moduleId is required' }, { status: 400 });
  }
  const lessons = await lessonService.getLessonsByModule(moduleId);
  return NextResponse.json({ lessons });
});

export const POST = withRole('admin', 'instructor')(async (request) => {
  try {
    const body: unknown = await request.json();
    const validated = createLessonSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    const lesson = await lessonService.createLesson(validated.data);
    return NextResponse.json({ lesson }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create lesson';
    return NextResponse.json({ error: 'Create Error', message }, { status: 400 });
  }
});
