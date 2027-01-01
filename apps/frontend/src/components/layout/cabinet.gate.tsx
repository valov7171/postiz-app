'use client';

import { FC, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '@gitroom/frontend/components/layout/user.context';

// Cabinet gate (UI/roles only): a signed-in user who has not picked a workspace
// yet (accountType is empty) is sent to the chooser at /cabinet. Super admins are
// never forced (they manage the platform), and utility routes stay reachable so
// nobody is trapped. No mechanism is touched — this only redirects the browser.
const ALLOW_PREFIXES = [
  '/cabinet',
  '/settings',
  '/billing',
  '/admin',
  '/integrations',
  '/oauth',
  '/auth',
  '/plugs',
  '/third-party',
];

export const CabinetGate: FC = () => {
  const user = useUser();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    const accountType = (user as any)?.accountType as string | null | undefined;
    if (accountType) return; // already chose a cabinet
    if ((user as any)?.isSuperAdmin || (user as any)?.admin) return; // never trap admins
    if (!pathname) return;
    if (ALLOW_PREFIXES.some((p) => pathname.startsWith(p))) return;
    router.replace('/cabinet');
  }, [user, pathname, router]);

  return null;
};
