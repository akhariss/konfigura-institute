'use client';

import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Sidebar } from '@/components/layout/sidebar';
import { TopNav } from '@/components/layout/top-nav';
import { createClient } from '@/lib/supabase/client';
import type { BreadcrumbItem } from '@/components/layout/breadcrumbs';
import type { UserRole } from '@/types/database.types';

interface DashboardShellProps {
  children: React.ReactNode;
  userRole: UserRole;
  userName: string;
  userEmail: string;
  breadcrumbs: BreadcrumbItem[];
}

export function DashboardShell({ children, userRole, userName, userEmail, breadcrumbs }: DashboardShellProps) {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <AppShell
      sidebar={
        <Sidebar
          userRole={userRole}
          userName={userName}
          userEmail={userEmail}
          onLogout={handleLogout}
        />
      }
      topNav={<TopNav breadcrumbs={breadcrumbs} />}
    >
      {children}
    </AppShell>
  );
}
