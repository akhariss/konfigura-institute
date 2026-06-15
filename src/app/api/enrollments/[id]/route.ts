import { NextResponse } from 'next/server';
import { EnrollmentService } from '@/services/enrollment.service';
import { createClient } from '@/lib/supabase/server';
import { updateEnrollmentSchema } from '@/lib/validations/enrollment.schema';

const enrollmentService = new EnrollmentService();

async function getAuthContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
  return { userId: user.id, role: profile?.role };
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  try {
    const body: unknown = await request.json();
    const validated = updateEnrollmentSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    const enrollment = await enrollmentService.updateEnrollmentStatus(id, validated.data.status);
    return NextResponse.json({ enrollment });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update enrollment';
    return NextResponse.json({ error: 'Update Error', message }, { status: 400 });
  }
}
