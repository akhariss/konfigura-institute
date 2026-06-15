import { NextResponse } from 'next/server';
import { CourseService } from '@/services/course.service';
import { createClient } from '@/lib/supabase/server';
import { updateCourseSchema } from '@/lib/validations/course.schema';

const courseService = new CourseService();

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
  const course = await courseService.getCourseById(id);
  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 });
  return NextResponse.json({ course });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'admin' && auth.role !== 'instructor') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;
  try {
    const body: unknown = await request.json();
    const validated = updateCourseSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    const course = await courseService.updateCourse(id, validated.data);
    return NextResponse.json({ course });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update course';
    return NextResponse.json({ error: 'Update Error', message }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  try {
    await courseService.deleteCourse(id);
    return NextResponse.json({ message: 'Course deleted' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete course';
    return NextResponse.json({ error: 'Delete Error', message }, { status: 400 });
  }
}
