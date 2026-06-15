import { NextResponse } from 'next/server';
import { ProgressService } from '@/services/progress.service';
import { withAuth } from '@/lib/auth/guards';
import { upsertProgressSchema } from '@/lib/validations/progress.schema';

const progressService = new ProgressService();

export const GET = withAuth(async (request, context) => {
  const url = new URL(request.url);
  const courseId = url.searchParams.get('courseId');
  if (!courseId) {
    return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
  }
  const progress = await progressService.getUserCourseProgress(context.userId, courseId);
  return NextResponse.json({ progress });
});

export const POST = withAuth(async (request, context) => {
  try {
    const body: unknown = await request.json();
    const validated = upsertProgressSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    // Ensure users can only update their own progress
    if (validated.data.user_id !== context.userId) {
      return NextResponse.json({ error: 'Forbidden', message: 'Can only update your own progress' }, { status: 403 });
    }
    const progress = await progressService.updateProgress(validated.data);
    return NextResponse.json({ progress });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update progress';
    return NextResponse.json({ error: 'Update Error', message }, { status: 400 });
  }
});
