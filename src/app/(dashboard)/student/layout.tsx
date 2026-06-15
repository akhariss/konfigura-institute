import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/layout/dashboard-shell';

interface StudentLayoutProps {
  children: ReactNode;
}

export default async function StudentLayout({ children }: StudentLayoutProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('role, full_name, email')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/login');

  return (
    <DashboardShell
      userRole={profile.role}
      userName={profile.full_name}
      userEmail={profile.email}
      breadcrumbs={[{ label: 'My Courses', href: '/student/courses' }]}
    >
      {children}
    </DashboardShell>
  );
}
