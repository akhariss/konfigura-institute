import { NextResponse } from 'next/server';
import { LessonService } from '@/services/lesson.service';
import { createClient } from '@/lib/supabase/server';
import { updateLessonSchema } from '@/lib/validations/lesson.schema';

const lessonService = new LessonService();

async function getAuthContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
  return { userId: user.id, role: profile?.role };
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const lesson = await lessonService.getLessonById(id);
  if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
  return NextResponse.json({ lesson });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'admin' && auth.role !== 'instructor') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  try {
    const body: unknown = await request.json();
    const validated = updateLessonSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    const lesson = await lessonService.updateLesson(id, validated.data);
    return NextResponse.json({ lesson });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update lesson';
    return NextResponse.json({ error: 'Update Error', message }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  try {
    await lessonService.deleteLesson(id);
    return NextResponse.json({ message: 'Lesson deleted' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete lesson';
    return NextResponse.json({ error: 'Delete Error', message }, { status: 400 });
  }
}
