import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/layout/dashboard-shell';

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('users')
    .select('role, full_name, email')
    .eq('id', user.id)
    .single();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'instructor')) {
    redirect('/student/courses');
  }

  return (
    <DashboardShell
      userRole={profile.role}
      userName={profile.full_name}
      userEmail={profile.email}
      breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }]}
    >
      {children}
    </DashboardShell>
  );
}
