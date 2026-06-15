import { Breadcrumbs } from './breadcrumbs';
import type { BreadcrumbItem } from './breadcrumbs';

interface TopNavProps {
  breadcrumbs: BreadcrumbItem[];
}

export function TopNav({ breadcrumbs }: TopNavProps) {
  return (
    <header className="flex h-16 items-center border-b px-6 bg-background">
      <Breadcrumbs items={breadcrumbs} />
    </header>
  );
}
