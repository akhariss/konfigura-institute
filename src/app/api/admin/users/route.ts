import { NextResponse } from 'next/server';
import { UserService } from '@/services/user.service';
import { withAdmin } from '@/lib/auth/guards';
import { updateRoleSchema } from '@/lib/validations/auth.schema';

const userService = new UserService();

export const GET = withAdmin(async (request) => {
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get('page') ?? '1');
  const limit = parseInt(url.searchParams.get('limit') ?? '20');
  const role = url.searchParams.get('role') as 'admin' | 'student' | 'instructor' | undefined;

  const result = await userService.getAllUsers({ page, limit, role });
  return NextResponse.json({ users: result.data, count: result.count });
});

export const PUT = withAdmin(async (request) => {
  try {
    const body: unknown = await request.json();
    const validated = updateRoleSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    const user = await userService.updateUserRole(validated.data.userId, validated.data.role);
    return NextResponse.json({ user });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update role';
    return NextResponse.json({ error: 'Update Error', message }, { status: 400 });
  }
});
