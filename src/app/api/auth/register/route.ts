import { NextResponse } from 'next/server';
import { registerSchema } from '@/lib/validations/auth.schema';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const validated = registerSchema.safeParse(body);

    if (!validated.success) {
      const errors = validated.error.flatten().fieldErrors;
      const messages = Object.values(errors).flat().filter(Boolean).join('. ');
      return NextResponse.json(
        { error: 'Validation Error', message: messages || 'Invalid input', details: errors },
        { status: 400 }
      );
    }

    const url = process.env['NEXT_PUBLIC_SUPABASE_URL']!;
    const serviceKey = process.env['SUPABASE_SERVICE_ROLE_KEY']!;

    const admin = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 1. Check if user already exists in auth (from previous failed attempts)
    const { data: existingUsers } = await admin.auth.admin.listUsers();
    const existingAuthUser = existingUsers?.users?.find(
      (u) => u.email === validated.data.email
    );

    let authUserId: string;

    if (existingAuthUser) {
      // User exists in auth — delete and recreate cleanly
      console.log(`[register] Existing auth user found (${existingAuthUser.id}), deleting first...`);
      await admin.auth.admin.deleteUser(existingAuthUser.id);
    }

    // 2. Also clean up any orphan in public.users
    await admin.from('users').delete().eq('email', validated.data.email);

    // 3. Create fresh auth user
    const { data: authData, error: signUpError } = await admin.auth.admin.createUser({
      email: validated.data.email,
      password: validated.data.password,
      email_confirm: true,
      user_metadata: {
        full_name: validated.data.full_name,
        role: 'student',
      },
    });

    if (signUpError) {
      console.error('[register] createUser error:', signUpError.message);
      throw signUpError;
    }
    if (!authData.user) throw new Error('Failed to create user');
    authUserId = authData.user.id;

    // 4. Insert profile into public.users
    const { error: profileError } = await admin.from('users').insert({
      id: authUserId,
      email: validated.data.email,
      full_name: validated.data.full_name,
      role: 'student',
    });

    if (profileError) {
      console.error('[register] profile insert error:', profileError.message);
      await admin.auth.admin.deleteUser(authUserId);
      throw new Error(`Profile error: ${profileError.message}`);
    }

    return NextResponse.json({
      user: authData.user,
      message: 'Registration successful.',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    console.error('[register] Error:', message);
    return NextResponse.json({ error: 'Registration Error', message }, { status: 400 });
  }
}
