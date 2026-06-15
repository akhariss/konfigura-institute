import { NextResponse } from 'next/server';
import { ModuleService } from '@/services/module.service';
import { withAuth, withRole } from '@/lib/auth/guards';
import { createModuleSchema } from '@/lib/validations/module.schema';

const moduleService = new ModuleService();

export const GET = withAuth(async (request) => {
  const url = new URL(request.url);
  const courseId = url.searchParams.get('courseId');
  if (!courseId) {
    return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
  }
  const modules = await moduleService.getModulesByCourse(courseId);
  return NextResponse.json({ modules });
});

export const POST = withRole('admin', 'instructor')(async (request) => {
  try {
    const body: unknown = await request.json();
    const validated = createModuleSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    const module = await moduleService.createModule(validated.data);
    return NextResponse.json({ module }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create module';
    return NextResponse.json({ error: 'Create Error', message }, { status: 400 });
  }
});
