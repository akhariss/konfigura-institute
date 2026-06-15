import { createClient } from '@/lib/supabase/server';
import { UsersTable } from './users-table';

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data: users, count } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <p className="text-muted-foreground">Manage users and their roles</p>
      </div>
      <UsersTable users={users ?? []} totalCount={count ?? 0} />
    </div>
  );
}
