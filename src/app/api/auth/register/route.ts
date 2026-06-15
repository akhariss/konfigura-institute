import { NextResponse } from 'next/server';
import { registerSchema } from '@/lib/validations/auth.schema';
import { AuthService } from '@/services/auth.service';

const authService = new AuthService();

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const validated = registerSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation Error', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = await authService.signUp(validated.data);
    return NextResponse.json({ user: data.user, message: 'Registration successful. Please check your email to verify.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    return NextResponse.json({ error: 'Registration Error', message }, { status: 400 });
  }
}
