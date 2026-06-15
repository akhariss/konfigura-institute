import { NextResponse } from 'next/server';
import { ModuleService } from '@/services/module.service';
import { createClient } from '@/lib/supabase/server';
import { updateModuleSchema } from '@/lib/validations/module.schema';

const moduleService = new ModuleService();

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
  const module = await moduleService.getModuleById(id);
  if (!module) return NextResponse.json({ error: 'Module not found' }, { status: 404 });
  return NextResponse.json({ module });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'admin' && auth.role !== 'instructor') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  try {
    const body: unknown = await request.json();
    const validated = updateModuleSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: 'Validation Error', details: validated.error.flatten().fieldErrors }, { status: 400 });
    }
    const module = await moduleService.updateModule(id, validated.data);
    return NextResponse.json({ module });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update module';
    return NextResponse.json({ error: 'Update Error', message }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (auth.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  try {
    await moduleService.deleteModule(id);
    return NextResponse.json({ message: 'Module deleted' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete module';
    return NextResponse.json({ error: 'Delete Error', message }, { status: 400 });
  }
}
