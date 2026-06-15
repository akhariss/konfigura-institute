import { NextResponse } from 'next/server';
import { CourseService } from '@/services/course.service';
import { withAuth, withRole } from '@/lib/auth/guards';
import { createCourseSchema } from '@/lib/validations/course.schema';

const courseService = new CourseService();

export const GET = withAuth(async (request) => {
  const url = new URL(request.url);
  const status = url.searchParams.get('status');

  if (status) {
    const courses = await courseService.getCoursesByStatus(
      status as 'draft' | 'published' | 'archived'
    );
    return NextResponse.json({ courses });
  }

  const courses = await courseService.getAllCourses();
  return NextResponse.json({ courses });
});

export const POST = withRole('admin', 'instructor')(async (request, context) => {
  try {
    const body: unknown = await request.json();
    const validated = createCourseSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation Error', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const course = await courseService.createCourse({
      ...validated.data,
      created_by: context.userId,
    });
    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create course';
    return NextResponse.json({ error: 'Create Error', message }, { status: 400 });
  }
});
