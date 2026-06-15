import type { ReactNode } from 'react';
import { GraduationCap } from 'lucide-react';
import { APP_NAME } from '@/utils/constants';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40">
      <div className="mb-8 flex items-center gap-2">
        <GraduationCap className="h-8 w-8 text-primary" />
        <h1 className="text-2xl font-bold">{APP_NAME}</h1>
      </div>
      <div className="w-full max-w-md px-4">{children}</div>
    </div>
  );
}
