import { NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validations/auth.schema';
import { AuthService } from '@/services/auth.service';

const authService = new AuthService();

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const validatedData = loginSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        {
          error: 'Validation Error',
          details: validatedData.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = await authService.signIn(validatedData.data);
    return NextResponse.json({ user: data.user, session: data.session });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Authentication failed';
    return NextResponse.json(
      { error: 'Authentication Error', message },
      { status: 401 }
    );
  }
}
