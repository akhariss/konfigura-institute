import { NextResponse } from 'next/server';
import { EnrollmentService } from '@/services/enrollment.service';
import { withAuth } from '@/lib/auth/guards';
import { createEnrollmentSchema } from '@/lib/validations/enrollment.schema';

const enrollmentService = new EnrollmentService();

export const GET = withAuth(async (request, context) => {
  const enrollments = await enrollmentService.getEnrollmentsByUser(context.userId);
  return NextResponse.json({ enrollments });
});

export const POST = withAuth(async (request, context) => {
  try {
    const body: unknown = await request.json();
    const validated = createEnrollmentSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    // Ensure users can only enroll themselves
    if (validated.data.user_id !== context.userId) {
      return NextResponse.json({ error: 'Forbidden', message: 'Can only enroll yourself' }, { status: 403 });
    }
    const enrollment = await enrollmentService.enroll(validated.data);
    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to enroll';
    return NextResponse.json({ error: 'Create Error', message }, { status: 400 });
  }
});
