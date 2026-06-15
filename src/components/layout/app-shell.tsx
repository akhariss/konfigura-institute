import type { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
  sidebar: ReactNode;
  topNav: ReactNode;
}

export function AppShell({ children, sidebar, topNav }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {sidebar}
      <div className="flex flex-1 flex-col overflow-hidden">
        {topNav}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
