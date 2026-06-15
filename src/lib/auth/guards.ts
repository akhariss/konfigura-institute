import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { UserRole } from '@/types/database.types';

export interface AuthContext {
  userId: string;
  role: UserRole;
}

type HandlerWithAuth<T = Response> = (
  request: Request,
  context: AuthContext
) => Promise<T>;

/**
 * Requires authentication. Returns 401 if not authenticated.
 */
export function withAuth(
  handler: HandlerWithAuth
): (request: Request) => Promise<Response> {
  return async (request: Request) => {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Authentication required' },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'User profile not found' },
        { status: 401 }
      );
    }

    return handler(request, { userId: user.id, role: profile.role });
  };
}

/**
 * Requires admin role. Returns 403 if not admin.
 */
export function withAdmin(
  handler: HandlerWithAuth
): (request: Request) => Promise<Response> {
  return withAuth(async (request, context) => {
    if (context.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden', message: 'Admin access required' },
        { status: 403 }
      );
    }
    return handler(request, context);
  });
}

/**
 * Requires specific role(s). Returns 403 if not matching.
 */
export function withRole(...roles: UserRole[]) {
  return (
    handler: HandlerWithAuth
  ): ((request: Request) => Promise<Response>) => {
    return withAuth(async (request, context) => {
      if (!roles.includes(context.role)) {
        return NextResponse.json(
          {
            error: 'Forbidden',
            message: `Required role: ${roles.join(' or ')}`,
          },
          { status: 403 }
        );
      }
      return handler(request, context);
    });
  };
}
