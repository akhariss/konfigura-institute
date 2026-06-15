import { NextResponse } from 'next/server';
import { forgotPasswordSchema } from '@/lib/validations/auth.schema';
import { AuthService } from '@/services/auth.service';

const authService = new AuthService();

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const validated = forgotPasswordSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation Error', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await authService.forgotPassword(validated.data.email);
    return NextResponse.json({ message: 'Password reset link sent to your email.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to send reset email';
    return NextResponse.json({ error: 'Error', message }, { status: 400 });
  }
}
